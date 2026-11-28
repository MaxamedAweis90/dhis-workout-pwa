import { Router } from 'express';
import { z } from 'zod';
import { login, me, register } from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
  gender: z.enum(['man', 'woman']),
  language: z.enum(['en', 'so']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const authRoutes = Router();

authRoutes.post('/register', validate({ body: registerSchema }), register);
authRoutes.post('/login', validate({ body: loginSchema }), login);
authRoutes.get('/me', requireAuth, me);
