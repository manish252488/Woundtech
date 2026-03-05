import { Router } from 'express';
import { validateBody } from '../../../utils/validation.js';
import { createClinicianSchema } from '../validators/clinicians.js';
import { createClinician, getClinicians } from '../controllers/cliniciansController.js';

const router = Router();

router.post('/', validateBody(createClinicianSchema), createClinician);
router.get('/', getClinicians);

export const cliniciansRoutes = router;
