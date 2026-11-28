import { Router } from 'express';
import { z } from 'zod';
import { getRoutine, getTodayRoutine } from '../controllers/plan.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { DAYS_OF_WEEK } from '../models';

const todayQuerySchema = z.object({
  day: z.enum(DAYS_OF_WEEK).optional(),
});

export const routineRoutes = Router();

routineRoutes.use(requireAuth);
routineRoutes.get('/today', validate({ query: todayQuerySchema }), getTodayRoutine);
routineRoutes.get('/:id', getRoutine);
