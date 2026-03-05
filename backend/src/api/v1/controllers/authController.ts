import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '@patient-tracker/db';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/response.js';
import type { RegisterBody, LoginBody } from '../validators/auth.js';
import { env } from '../../../configs/env.js';

const SALT_ROUNDS = 10;

function omitPassword<T extends { passwordHash?: string | null }>(obj: T): Omit<T, 'passwordHash'> {
  const { passwordHash, ...rest } = obj;
  void passwordHash;
  return rest;
}

export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as RegisterBody;
  const correlationId = req.correlationId!;

  const existing = await prisma.clinician.findUnique({
    where: { email: body.email },
  });
  if (existing) {
    sendError(res, {
      errorCode: 'CONFLICT',
      message: 'A clinician with this email already exists',
      correlationId,
      status: 409,
    });
    return;
  }

  const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);
  const clinician = await prisma.clinician.create({
    data: {
      name: body.name,
      email: body.email,
      passwordHash,
    },
  });

  const token = jwt.sign(
    { clinicianId: clinician.id },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  sendSuccess(
    res,
    {
      clinician: omitPassword(clinician),
      token,
    },
    { message: 'Registered successfully', correlationId, status: 201 }
  );
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as LoginBody;
  const correlationId = req.correlationId!;

  const clinician = await prisma.clinician.findUnique({
    where: { email: body.email },
  });
  if (!clinician?.passwordHash) {
    sendError(res, {
      errorCode: 'UNAUTHORIZED',
      message: 'Invalid email or password',
      correlationId,
      status: 401,
    });
    return;
  }

  const valid = await bcrypt.compare(body.password, clinician.passwordHash);
  if (!valid) {
    sendError(res, {
      errorCode: 'UNAUTHORIZED',
      message: 'Invalid email or password',
      correlationId,
      status: 401,
    });
    return;
  }

  const token = jwt.sign(
    { clinicianId: clinician.id },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  sendSuccess(res, {
    clinician: omitPassword(clinician),
    token,
  }, { message: 'Logged in successfully', correlationId });
});

export const me = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const clinicianId = req.clinicianId!;
  const clinician = await prisma.clinician.findUnique({
    where: { id: clinicianId },
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true },
  });
  if (!clinician) {
    sendError(res, {
      errorCode: 'NOT_FOUND',
      message: 'Clinician not found',
      correlationId: req.correlationId!,
      status: 404,
    });
    return;
  }
  sendSuccess(res, clinician, { message: 'OK', correlationId: req.correlationId! });
});
