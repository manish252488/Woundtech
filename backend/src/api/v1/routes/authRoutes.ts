import { Router } from 'express';
import { validateBody } from '../../../utils/validation.js';
import { registerSchema, loginSchema } from '../validators/auth.js';
import { register, login, me } from '../controllers/authController.js';
import { requireAuth } from '../../../middlewares/auth.js';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', requireAuth, me);

export const authRoutes = router;
