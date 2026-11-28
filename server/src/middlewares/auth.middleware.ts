import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { IUser, User } from '../models';
import { AppError } from './error.middleware';

export interface JwtPayload {
  sub: string;
  email: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export const signAuthToken = (user: Pick<IUser, '_id' | 'email'>): string => {
  const payload: JwtPayload = {
    sub: user._id.toString(),
    email: user.email,
  };
  return jwt.sign(payload, env.JWT_SECRET);
};

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication required');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'Authentication token missing');
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired authentication token');
    }

    if (!decoded.sub) {
      throw new AppError(401, 'Invalid token payload');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new AppError(401, 'Authenticated user no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
