import { Router } from 'express';
import { z } from 'zod';
import {
  getExercise,
  getExercises,
  postCustomExercise,
} from '../controllers/exercise.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { EQUIPMENT_TYPES, MUSCLE_GROUPS } from '../models';

const queryExercisesSchema = z.object({
  q: z.string().optional(),
  search: z.string().optional(),
  muscleGroup: z.enum(MUSCLE_GROUPS).optional(),
  equipment: z.enum(EQUIPMENT_TYPES).optional(),
  sync: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const createExerciseSchema = z.object({
  name: z.string().trim().min(2).max(120),
  nameSo: z.string().trim().max(120).nullable().optional(),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  equipment: z.enum(EQUIPMENT_TYPES),
  mediaUrl: z.string().url().nullable().optional(),
  instructions: z.string().max(1500).optional(),
});

export const exerciseRoutes = Router();

exerciseRoutes.use(requireAuth);
exerciseRoutes.get('/', validate({ query: queryExercisesSchema }), getExercises);
exerciseRoutes.get('/:id', getExercise);
exerciseRoutes.post('/', validate({ body: createExerciseSchema }), postCustomExercise);
