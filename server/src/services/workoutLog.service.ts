import { Types } from 'mongoose';
import {
  DailyMetric,
  ILoggedExercise,
  SetType,
  WorkoutLog,
  WorkoutRoutine,
} from '../models';
import { AppError } from '../middlewares/error.middleware';
import { formatDateKey } from './date.util';

export interface StartWorkoutInput {
  routineId?: string | null;
  routineTitleSnapshot?: string;
  workoutDate?: string;
}

export const startWorkoutSession = async (
  userId: Types.ObjectId,
  input: StartWorkoutInput,
) => {
  let routineId: Types.ObjectId | null = null;
  let routineTitleSnapshot = input.routineTitleSnapshot?.trim() || 'Freestyle Workout';
  let initialLoggedExercises: ILoggedExercise[] = [];

  if (input.routineId) {
    if (!Types.ObjectId.isValid(input.routineId)) {
      throw new AppError(400, 'Invalid routineId');
    }

    const routine = await WorkoutRoutine.findById(input.routineId);
    if (!routine) {
      throw new AppError(404, 'Workout routine not found');
    }

    routineId = routine._id;
    routineTitleSnapshot = input.routineTitleSnapshot?.trim() || routine.title;
    initialLoggedExercises = routine.exercises.map((item) => ({
      exerciseId: item.exerciseId,
      sets: Array.from({ length: item.targetSets }, (_, idx) => ({
        setNumber: idx + 1,
        setType: 'normal' as SetType,
        weightKg: 0,
        reps: item.targetReps,
        durationSec: item.targetSeconds,
        completed: false,
      })),
    }));
  }

  const workoutDate = input.workoutDate ? new Date(input.workoutDate) : new Date();

  const log = await WorkoutLog.create({
    userId,
    routineId,
    routineTitleSnapshot,
    workoutDate,
    durationSeconds: 0,
    caloriesBurned: 0,
    totalVolumeKg: 0,
    loggedExercises: initialLoggedExercises,
    status: 'in_progress',
    completedAt: null,
  });

  return log;
};

export interface CompleteWorkoutInput {
  durationSeconds?: number;
  caloriesBurned?: number;
  dateKey?: string;
  loggedExercises: Array<{
    exerciseId: string;
    sets: Array<{
      setNumber: number;
      setType?: SetType;
      weightKg?: number;
      reps?: number;
      durationSec?: number;
      completed: boolean;
    }>;
  }>;
}

export const completeWorkoutSession = async (
  userId: Types.ObjectId,
  logId: string,
  input: CompleteWorkoutInput,
) => {
  if (!Types.ObjectId.isValid(logId)) {
    throw new AppError(400, 'Invalid workout log id');
  }

  const log = await WorkoutLog.findOne({ _id: logId, userId });
  if (!log) {
    throw new AppError(404, 'Workout log not found');
  }

  const wasAlreadyCompleted = log.status === 'completed';
  const previousCalories = log.caloriesBurned;

  let totalVolumeKg = 0;
  let completedSetsCount = 0;

  const normalizedExercises: ILoggedExercise[] = input.loggedExercises.map((ex) => {
    if (!Types.ObjectId.isValid(ex.exerciseId)) {
      throw new AppError(400, `Invalid exerciseId: ${ex.exerciseId}`);
    }

    const sets = ex.sets.map((s) => {
      const weightKg = Math.max(0, s.weightKg ?? 0);
      const reps = Math.max(0, s.reps ?? 0);
      const durationSec = Math.max(0, s.durationSec ?? 0);

      if (s.completed) {
        completedSetsCount += 1;
        totalVolumeKg += weightKg * reps;
      }

      return {
        setNumber: s.setNumber,
        setType: (s.setType ?? 'normal') as SetType,
        weightKg,
        reps,
        durationSec,
        completed: s.completed,
      };
    });

    return {
      exerciseId: new Types.ObjectId(ex.exerciseId),
      sets,
    };
  });

  const elapsedSeconds = Math.max(
    1,
    Math.round((Date.now() - log.workoutDate.getTime()) / 1000),
  );
  const durationSeconds =
    typeof input.durationSeconds === 'number' && input.durationSeconds >= 0
      ? Math.round(input.durationSeconds)
      : elapsedSeconds;

  const estimatedCalories = Math.max(
    10,
    Math.round((durationSeconds / 60) * 6 + completedSetsCount * 5),
  );
  const caloriesBurned =
    typeof input.caloriesBurned === 'number' && input.caloriesBurned >= 0
      ? Math.round(input.caloriesBurned)
      : estimatedCalories;

  const roundedVolume = Math.round(totalVolumeKg * 100) / 100;

  log.loggedExercises = normalizedExercises;
  log.durationSeconds = durationSeconds;
  log.caloriesBurned = caloriesBurned;
  log.totalVolumeKg = roundedVolume;
  log.status = 'completed';
  log.completedAt = new Date();

  await log.save();

  const dateKey = input.dateKey ?? formatDateKey(log.workoutDate);
  const caloriesDelta = wasAlreadyCompleted
    ? caloriesBurned - previousCalories
    : caloriesBurned;

  const dailyMetric = await DailyMetric.findOneAndUpdate(
    { userId, dateKey },
    {
      ...(caloriesDelta !== 0 ? { $inc: { caloriesBurned: caloriesDelta } } : {}),
      $setOnInsert: {
        scaleWeightKg: null,
        notes: '',
        ...(caloriesDelta === 0 ? { caloriesBurned: 0 } : {}),
      },
    },
    { upsert: true, new: true, runValidators: true },
  );

  return { log, dailyMetric };
};

export const listWorkoutLogs = async (
  userId: Types.ObjectId,
  page = 1,
  limit = 20,
) => {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    WorkoutLog.find({ userId })
      .sort({ workoutDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('loggedExercises.exerciseId'),
    WorkoutLog.countDocuments({ userId }),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

export const getWorkoutLogById = async (userId: Types.ObjectId, logId: string) => {
  if (!Types.ObjectId.isValid(logId)) {
    throw new AppError(400, 'Invalid workout log id');
  }
  const log = await WorkoutLog.findOne({ _id: logId, userId }).populate(
    'loggedExercises.exerciseId',
  );
  if (!log) {
    throw new AppError(404, 'Workout log not found');
  }
  return log;
};
