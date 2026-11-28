import { Router } from 'express';
import { z } from 'zod';
import { getProgress, putDailyMetric } from '../controllers/metric.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const dateKeyParamsSchema = z.object({
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'dateKey must be YYYY-MM-DD'),
});

const upsertMetricBodySchema = z
  .object({
    scaleWeightKg: z.number().min(20).max(400).nullable().optional(),
    caloriesBurned: z.number().min(0).optional(),
    notes: z.string().max(250).optional(),
  })
  .refine(
    (data) =>
      data.scaleWeightKg !== undefined ||
      data.caloriesBurned !== undefined ||
      data.notes !== undefined,
    { message: 'Provide at least one metric field to update' },
  );

const progressQuerySchema = z.object({
  range: z.enum(['daily', 'monthly']).default('daily'),
});

export const metricRoutes = Router();

metricRoutes.use(requireAuth);
metricRoutes.get('/progress', validate({ query: progressQuerySchema }), getProgress);
metricRoutes.put(
  '/:dateKey',
  validate({ params: dateKeyParamsSchema, body: upsertMetricBodySchema }),
  putDailyMetric,
);
