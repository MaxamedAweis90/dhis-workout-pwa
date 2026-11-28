import { Router } from 'express';
import { z } from 'zod';
import { onboarding } from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const onboardingSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  language: z.enum(['en', 'so']),
  gender: z.enum(['man', 'woman']),
  planMode: z.enum(['preplanned', 'custom']),
  activePlanId: z.string().min(1).optional(),
  initialWeightKg: z.number().min(20).max(400).optional(),
});

export const userRoutes = Router();

userRoutes.patch('/onboarding', requireAuth, validate({ body: onboardingSchema }), onboarding);
