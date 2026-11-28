import { NextFunction, Request, Response } from 'express';
import {
  completeWorkoutSession,
  getWorkoutLogById,
  listWorkoutLogs,
  startWorkoutSession,
} from '../services/workoutLog.service';
import { AppError } from '../middlewares/error.middleware';

export const startLog = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const log = await startWorkoutSession(req.user._id, req.body);
    res.status(201).json({
      success: true,
      data: { log },
    });
  } catch (error) {
    next(error);
  }
};

export const completeLog = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const result = await completeWorkoutSession(req.user._id, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getLogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const result = await listWorkoutLogs(req.user._id, page, limit);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getLog = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const log = await getWorkoutLogById(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      data: { log },
    });
  } catch (error) {
    next(error);
  }
};
