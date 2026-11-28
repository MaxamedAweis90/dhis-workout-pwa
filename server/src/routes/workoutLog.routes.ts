import { Router } from 'express';
import { z } from 'zod';
import {
  completeLog,
  getLog,
  getLogs,
  startLog,
} from '../controllers/workoutLog.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { SET_TYPES } from '../models';

const startLogSchema = z.object({
  routineId: z.string().nullable().optional(),
  routineTitleSnapshot: z.string().trim().min(1).max(150).optional(),
  workoutDate: z.string().datetime().optional(),
});

const loggedSetSchema = z.object({
  setNumber: z.number().int().min(1),
  setType: z.enum(SET_TYPES).optional(),
  weightKg: z.number().min(0).optional(),
  reps: z.number().int().min(0).optional(),
  durationSec: z.number().int().min(0).optional(),
  completed: z.boolean(),
});

const completeLogSchema = z.object({
  durationSeconds: z.number().min(0).optional(),
  caloriesBurned: z.number().min(0).optional(),
  dateKey: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateKey must be YYYY-MM-DD')
    .optional(),
  loggedExercises: z.array(
    z.object({
      exerciseId: z.string().min(1),
      sets: z.array(loggedSetSchema),
    }),
  ),
});

const listLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const workoutLogRoutes = Router();

workoutLogRoutes.use(requireAuth);
workoutLogRoutes.post('/start', validate({ body: startLogSchema }), startLog);
workoutLogRoutes.patch('/:id/complete', validate({ body: completeLogSchema }), completeLog);
workoutLogRoutes.get('/', validate({ query: listLogsQuerySchema }), getLogs);
workoutLogRoutes.get('/:id', getLog);
