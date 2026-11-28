import { Router } from 'express';
import { z } from 'zod';
import {
  getActivePlan,
  getPlans,
  getTemplates,
  patchPlan,
  postPlan,
} from '../controllers/plan.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { DAYS_OF_WEEK } from '../models';

const routineExerciseSchema = z.object({
  exerciseId: z.string().min(1),
  order: z.number().int().min(1),
  targetSets: z.number().int().min(1).max(20),
  targetReps: z.number().int().min(0).optional(),
  targetSeconds: z.number().int().min(0).optional(),
  restSeconds: z.number().int().min(0).optional(),
});

const routineInputSchema = z.object({
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  title: z.string().trim().min(2).max(120),
  titleSo: z.string().trim().max(120).nullable().optional(),
  estimatedMinutes: z.number().int().min(5).optional(),
  estimatedCalories: z.number().int().min(0).optional(),
  exercises: z.array(routineExerciseSchema).default([]),
});

const createPlanSchema = z.object({
  title: z.string().trim().min(2).max(120),
  titleSo: z.string().trim().max(120).nullable().optional(),
  description: z.string().max(500).optional(),
  targetGender: z.enum(['all', 'man', 'woman']).optional(),
  daysPerWeek: z.number().int().min(1).max(7),
  setAsActive: z.boolean().optional(),
  routines: z.array(routineInputSchema).optional(),
});

const updatePlanSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  titleSo: z.string().trim().max(120).nullable().optional(),
  description: z.string().max(500).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  setAsActive: z.boolean().optional(),
  weeklySchedule: z
    .object({
      Mon: z.string().nullable().optional(),
      Tue: z.string().nullable().optional(),
      Wed: z.string().nullable().optional(),
      Thu: z.string().nullable().optional(),
      Fri: z.string().nullable().optional(),
      Sat: z.string().nullable().optional(),
      Sun: z.string().nullable().optional(),
    })
    .optional(),
  routines: z.array(routineInputSchema).optional(),
});

const planQuerySchema = z.object({
  gender: z.enum(['man', 'woman']).optional(),
  type: z.enum(['preplanned', 'custom']).optional(),
});

export const planRoutes = Router();

planRoutes.use(requireAuth);
planRoutes.get('/templates', validate({ query: planQuerySchema }), getTemplates);
planRoutes.get('/active', getActivePlan);
planRoutes.get('/', validate({ query: planQuerySchema }), getPlans);
planRoutes.post('/', validate({ body: createPlanSchema }), postPlan);
planRoutes.patch('/:id', validate({ body: updatePlanSchema }), patchPlan);
planRoutes.put('/:id', validate({ body: updatePlanSchema }), patchPlan);
