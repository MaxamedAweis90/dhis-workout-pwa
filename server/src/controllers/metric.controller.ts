import { NextFunction, Request, Response } from 'express';
import {
  getProgressMetrics,
  ProgressRange,
  upsertDailyMetric,
} from '../services/metric.service';
import { AppError } from '../middlewares/error.middleware';

export const putDailyMetric = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const metric = await upsertDailyMetric(req.user._id, req.params.dateKey, req.body);
    res.status(200).json({
      success: true,
      data: { metric },
    });
  } catch (error) {
    next(error);
  }
};

export const getProgress = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const range = ((req.query.range as string) || 'daily') as ProgressRange;
    const progress = await getProgressMetrics(req.user._id, range);
    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};
