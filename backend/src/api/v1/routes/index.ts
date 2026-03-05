import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { cliniciansRoutes } from './cliniciansRoutes.js';
import { patientsRoutes } from './patientsRoutes.js';
import { visitsRoutes } from './visitsRoutes.js';

const v1Router = Router();

v1Router.use('/auth', authRoutes);
v1Router.use('/clinicians', cliniciansRoutes);
v1Router.use('/patients', patientsRoutes);
v1Router.use('/visits', visitsRoutes);

export { v1Router };
