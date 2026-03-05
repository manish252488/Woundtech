import type { Request, Response } from 'express';
import { prisma } from '@patient-tracker/db';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/response.js';
import type { CreatePatientBody } from '../validators/patients.js';

export const createPatient = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as CreatePatientBody;
  const correlationId = req.correlationId!;
  try {
    const patient = await prisma.patient.create({
      data: {
        name: body.name,
        email: body.email ?? undefined,
      },
    });
    sendSuccess(res, patient, {
      message: 'Patient created',
      correlationId,
      status: 201,
    });
  } catch (err) {
    const e = err as { code?: string };
    if (e.code === 'P2002') {
      sendError(res, {
        errorCode: 'CONFLICT',
        message: 'A patient with this email already exists',
        correlationId,
        status: 409,
      });
      return;
    }
    throw err;
  }
});

export const getPatients = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const patients = await prisma.patient.findMany({
    orderBy: { createdAt: 'desc' },
  });
  sendSuccess(res, patients, {
    message: 'OK',
    correlationId: req.correlationId!,
  });
});
