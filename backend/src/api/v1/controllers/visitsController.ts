import type { Request, Response } from 'express';
import { prisma } from '@patient-tracker/db';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/response.js';
import type { CreateVisitBody, CompleteVisitBody } from '../validators/visits.js';
import type { GetVisitsQuery } from '../validators/visits.js';

const visitInclude = {
  clinician: true,
  patient: true,
  attachments: true,
};

const SLOT_MS = 30 * 60 * 1000;

function slotStart(d: Date): Date {
  const ms = d.getTime();
  return new Date(Math.floor(ms / SLOT_MS) * SLOT_MS);
}

export const createVisit = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const body = req.body as CreateVisitBody;
  const correlationId = req.correlationId!;

  const requestedAt = new Date(body.visitDate);
  if (Number.isNaN(requestedAt.getTime()) || requestedAt <= new Date()) {
    sendError(res, {
      errorCode: 'VALIDATION_ERROR',
      message: 'Visit date must be in the future',
      correlationId,
      status: 400,
    });
    return;
  }

  const start = slotStart(requestedAt);
  const end = new Date(start.getTime() + SLOT_MS);
  const existing = await prisma.visit.findFirst({
    where: {
      clinicianId,
      visitDate: { gte: start, lt: end },
    },
  });
  if (existing) {
    sendError(res, {
      errorCode: 'CONFLICT',
      message: 'This time slot is already booked. Please choose another date or time.',
      correlationId,
      status: 409,
    });
    return;
  }

  try {
    const visit = await prisma.visit.create({
      data: {
        visitDate: body.visitDate,
        notes: body.notes ?? undefined,
        address: body.address ?? undefined,
        clinicianId,
        patientId: body.patientId,
      },
      include: visitInclude,
    });
    sendSuccess(res, visit, {
      message: 'Visit created',
      correlationId,
      status: 201,
    });
  } catch (err) {
    const e = err as { code?: string };
    if (e.code === 'P2003') {
      sendError(res, {
        errorCode: 'NOT_FOUND',
        message: 'Clinician or patient not found',
        correlationId,
        status: 404,
      });
      return;
    }
    throw err;
  }
});

export const getVisitById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const { id } = req.params as { id: string };
  const visit = await prisma.visit.findFirst({
    where: { id, clinicianId },
    include: visitInclude,
  });
  if (!visit) {
    sendError(res, {
      errorCode: 'NOT_FOUND',
      message: 'Visit not found',
      correlationId: req.correlationId!,
      status: 404,
    });
    return;
  }
  sendSuccess(res, visit, { message: 'OK', correlationId: req.correlationId! });
});

export const getVisits = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const query = req.query as GetVisitsQuery;
  const where: { clinicianId: string; patientId?: string } = { clinicianId };
  if (query.patientId) where.patientId = query.patientId;

  const visits = await prisma.visit.findMany({
    where,
    orderBy: { visitDate: 'desc' },
    include: visitInclude,
  });
  sendSuccess(res, visits, {
    message: 'OK',
    correlationId: req.correlationId!,
  });
});

export const completeVisit = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const { id } = req.params as { id: string };
  const body = req.body as CompleteVisitBody;
  const correlationId = req.correlationId!;
  const visit = await prisma.visit.findFirst({ where: { id, clinicianId } });
  if (!visit) {
    sendError(res, {
      errorCode: 'NOT_FOUND',
      message: 'Visit not found',
      correlationId,
      status: 404,
    });
    return;
  }
  const updated = await prisma.visit.update({
    where: { id },
    data: {
      completedAt: new Date(),
      completionNotes: body.completionNotes ?? undefined,
    },
    include: visitInclude,
  });
  sendSuccess(res, updated, { message: 'Visit completed', correlationId });
});
