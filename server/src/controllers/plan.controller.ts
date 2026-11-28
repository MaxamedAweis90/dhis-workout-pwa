import { NextFunction, Request, Response } from 'express';
import {
  createCustomPlan,
  getActivePlanForUser,
  getRoutineById,
  getTodayRoutineForUser,
  listPreplannedTemplates,
  listUserPlans,
  updateCustomPlan,
} from '../services/plan.service';
import { AppError } from '../middlewares/error.middleware';
import { DayOfWeek } from '../models';

export const getTemplates = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const gender = req.query.gender as 'man' | 'woman' | undefined;
    const templates = await listPreplannedTemplates(gender);
    res.status(200).json({
      success: true,
      data: { plans: templates },
    });
  } catch (error) {
    next(error);
  }
};

export const getPlans = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const gender = req.query.gender as 'man' | 'woman' | undefined;
    const type = req.query.type as 'preplanned' | 'custom' | undefined;

    if (type === 'preplanned') {
      const templates = await listPreplannedTemplates(gender);
      res.status(200).json({
        success: true,
        data: { plans: templates },
      });
      return;
    }

    const result = await listUserPlans(req.user._id, gender);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getActivePlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const plan = await getActivePlanForUser(req.user._id);
    res.status(200).json({
      success: true,
      data: { plan },
    });
  } catch (error) {
    next(error);
  }
};

export const postPlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const plan = await createCustomPlan(req.user._id, req.body);
    res.status(201).json({
      success: true,
      data: { plan },
    });
  } catch (error) {
    next(error);
  }
};

export const patchPlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const plan = await updateCustomPlan(req.user._id, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { plan },
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayRoutine = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const overrideDay = req.query.day as DayOfWeek | undefined;
    const result = await getTodayRoutineForUser(req.user._id, overrideDay);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoutine = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const routine = await getRoutineById(req.params.id);
    res.status(200).json({
      success: true,
      data: { routine },
    });
  } catch (error) {
    next(error);
  }
};
