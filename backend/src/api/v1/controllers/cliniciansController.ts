import type { Request, Response } from 'express';
import { prisma } from '@patient-tracker/db';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/response.js';
import type { CreateClinicianBody } from '../validators/clinicians.js';

export const createClinician = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as CreateClinicianBody;
  const correlationId = req.correlationId!;
  try {
    const clinician = await prisma.clinician.create({
      data: { name: body.name, email: body.email },
    });
    sendSuccess(res, clinician, {
      message: 'Clinician created',
      correlationId,
      status: 201,
    });
  } catch (err) {
    const e = err as { code?: string };
    if (e.code === 'P2002') {
      sendError(res, {
        errorCode: 'CONFLICT',
        message: 'A clinician with this email already exists',
        correlationId,
        status: 409,
      });
      return;
    }
    throw err;
  }
});

export const getClinicians = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicians = await prisma.clinician.findMany({
    orderBy: { createdAt: 'desc' },
  });
  sendSuccess(res, clinicians, {
    message: 'OK',
    correlationId: req.correlationId!,
  });
});
