import express from 'express';
import cors from 'cors';
import {
  correlationIdMiddleware,
  requestLoggerMiddleware,
  errorHandlerMiddleware,
} from './middlewares/index.js';
import { versionRouter } from './api/versionRouter.js';
import { healthRoutes } from './routes/healthRoutes.js';
import { getUploadRoot } from './utils/upload.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(correlationIdMiddleware);
app.use(requestLoggerMiddleware);

app.use('/uploads', express.static(getUploadRoot()));

app.use('/health', healthRoutes);
app.use('/api', versionRouter);

app.use(errorHandlerMiddleware);

export { app };
