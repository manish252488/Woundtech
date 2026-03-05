import type { Request, Response } from 'express';
import path from 'path';
import { prisma } from '@patient-tracker/db';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/response.js';
import { getUploadRoot } from '../../../utils/upload.js';

function getKind(mimeType: string): 'document' | 'image' {
  if (mimeType.startsWith('image/')) return 'image';
  return 'document';
}

export const addAttachments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id: visitId } = req.params as { id: string };
  const correlationId = req.correlationId!;
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) {
    sendError(res, {
      errorCode: 'VALIDATION_ERROR',
      message: 'No files uploaded',
      correlationId,
      status: 400,
    });
    return;
  }

  const clinicianId = req.clinicianId!;
  const visit = await prisma.visit.findFirst({ where: { id: visitId, clinicianId } });
  if (!visit) {
    sendError(res, {
      errorCode: 'NOT_FOUND',
      message: 'Visit not found',
      correlationId,
      status: 404,
    });
    return;
  }

  const root = getUploadRoot();
  const created = await prisma.$transaction(
    files.map((file) => {
      const relativePath = path.relative(root, file.path).split(path.sep).join('/');
      return prisma.visitAttachment.create({
        data: {
          visitId,
          fileName: file.originalname,
          filePath: relativePath,
          mimeType: file.mimetype,
          kind: getKind(file.mimetype),
        },
      });
    })
  );

  sendSuccess(res, created, {
    message: 'Attachments added',
    correlationId,
    status: 201,
  });
});
