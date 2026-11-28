import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { userRoutes } from './user.routes';
import { exerciseRoutes } from './exercise.routes';
import { planRoutes } from './plan.routes';
import { routineRoutes } from './routine.routes';
import { workoutLogRoutes } from './workoutLog.routes';
import { metricRoutes } from './metric.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'dhis-api' });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/exercises', exerciseRoutes);
apiRouter.use('/plans', planRoutes);
apiRouter.use('/routines', routineRoutes);
apiRouter.use('/logs', workoutLogRoutes);
apiRouter.use('/metrics', metricRoutes);
