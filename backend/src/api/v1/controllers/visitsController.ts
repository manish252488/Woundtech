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

export const createVisit = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const body = req.body as CreateVisitBody;
  const correlationId = req.correlationId!;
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
