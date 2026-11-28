import { NextFunction, Request, Response } from 'express';
import {
  createCustomExercise,
  getExerciseById,
  listExercises,
} from '../services/exercise.service';
import { AppError } from '../middlewares/error.middleware';
import { EquipmentType, MuscleGroup } from '../models';

export const getExercises = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    const q = (req.query.q ?? req.query.search) as string | undefined;
    const muscleGroup = req.query.muscleGroup as MuscleGroup | undefined;
    const equipment = req.query.equipment as EquipmentType | undefined;
    const sync = req.query.sync === 'true';
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const result = await listExercises(req.user._id, {
      q,
      muscleGroup,
      equipment,
      sync,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getExercise = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const exercise = await getExerciseById(req.params.id, req.user._id);
    res.status(200).json({
      success: true,
      data: { exercise },
    });
  } catch (error) {
    next(error);
  }
};

export const postCustomExercise = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }
    const exercise = await createCustomExercise(req.user._id, req.body);
    res.status(201).json({
      success: true,
      data: { exercise },
    });
  } catch (error) {
    next(error);
  }
};
