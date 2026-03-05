import { Router } from 'express';
import { validateBody, validateQuery } from '../../../utils/validation.js';
import {
  createVisitSchema,
  completeVisitSchema,
  getVisitsQuerySchema,
} from '../validators/visits.js';
import {
  createVisit,
  getVisitById,
  getVisits,
  completeVisit,
} from '../controllers/visitsController.js';
import { upload } from '../../../utils/upload.js';
import { addAttachments } from '../controllers/attachmentsController.js';
import { requireAuth } from '../../../middlewares/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createVisitSchema), createVisit);
router.get('/', validateQuery(getVisitsQuerySchema), getVisits);
router.get('/:id', getVisitById);
router.patch('/:id/complete', validateBody(completeVisitSchema), completeVisit);
router.post('/:id/attachments', upload.array('files', 20), addAttachments);

export const visitsRoutes = router;
