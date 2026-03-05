import { Router } from 'express';
import { validateBody } from '../../../utils/validation.js';
import { createPatientSchema } from '../validators/patients.js';
import { createPatient, getPatients } from '../controllers/patientsController.js';

const router = Router();

router.post('/', validateBody(createPatientSchema), createPatient);
router.get('/', getPatients);

export const patientsRoutes = router;
