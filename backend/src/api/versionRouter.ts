import { Router } from 'express';
import { v1Router } from './v1/routes/index.js';
import { v2Router } from './v2/routes/index.js';

const versionRouter = Router();

versionRouter.use('/v1', v1Router);
versionRouter.use('/v2', v2Router);

export { versionRouter };
