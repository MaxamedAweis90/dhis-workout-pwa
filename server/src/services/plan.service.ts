import { Types } from 'mongoose';
import {
  DAYS_OF_WEEK,
  DayOfWeek,
  IRoutineExerciseItem,
  User,
  WorkoutPlan,
  WorkoutRoutine,
} from '../models';
import { AppError } from '../middlewares/error.middleware';
import { getDayOfWeek } from './date.util';

const SCHEDULE_POPULATE = DAYS_OF_WEEK.map((day) => ({
  path: `weeklySchedule.${day}`,
  populate: { path: 'exercises.exerciseId' },
}));

export const listPreplannedTemplates = async (gender?: 'man' | 'woman') => {
  const filter: Record<string, unknown> = { isPreplanned: true };
  if (gender) {
    filter.targetGender = { $in: ['all', gender] };
  }

  return WorkoutPlan.find(filter)
    .sort({ daysPerWeek: -1, title: 1 })
    .populate(SCHEDULE_POPULATE);
};

export const listUserPlans = async (userId: Types.ObjectId, gender?: 'man' | 'woman') => {
  const [templates, customPlans] = await Promise.all([
    listPreplannedTemplates(gender),
    WorkoutPlan.find({ isPreplanned: false, createdBy: userId })
      .sort({ createdAt: -1 })
      .populate(SCHEDULE_POPULATE),
  ]);

  return { templates, customPlans };
};

export const getActivePlanForUser = async (userId: Types.ObjectId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (!user.activePlanId) {
    return null;
  }

  return WorkoutPlan.findById(user.activePlanId).populate(SCHEDULE_POPULATE);
};

export interface RoutineInputItem {
  dayOfWeek: DayOfWeek;
  title: string;
  titleSo?: string | null;
  estimatedMinutes?: number;
  estimatedCalories?: number;
  exercises: Array<{
    exerciseId: string;
    order: number;
    targetSets: number;
    targetReps?: number;
    targetSeconds?: number;
    restSeconds?: number;
  }>;
}

export interface CreateCustomPlanInput {
  title: string;
  titleSo?: string | null;
  description?: string;
  targetGender?: 'all' | 'man' | 'woman';
  daysPerWeek: number;
  setAsActive?: boolean;
  routines?: RoutineInputItem[];
}

const mapRoutineExercises = (
  exercises: RoutineInputItem['exercises'],
): IRoutineExerciseItem[] =>
  exercises.map((item) => {
    if (!Types.ObjectId.isValid(item.exerciseId)) {
      throw new AppError(400, `Invalid exerciseId: ${item.exerciseId}`);
    }
    return {
      exerciseId: new Types.ObjectId(item.exerciseId),
      order: item.order,
      targetSets: item.targetSets,
      targetReps: item.targetReps ?? 10,
      targetSeconds: item.targetSeconds ?? 0,
      restSeconds: item.restSeconds ?? 60,
    };
  });

export const createCustomPlan = async (
  userId: Types.ObjectId,
  input: CreateCustomPlanInput,
) => {
  const schedule: Record<DayOfWeek, Types.ObjectId | null> = {
    Mon: null,
    Tue: null,
    Wed: null,
    Thu: null,
    Fri: null,
    Sat: null,
    Sun: null,
  };

  const plan = await WorkoutPlan.create({
    title: input.title.trim(),
    titleSo: input.titleSo?.trim() || null,
    description: input.description ?? '',
    targetGender: input.targetGender ?? 'all',
    isPreplanned: false,
    daysPerWeek: input.daysPerWeek,
    weeklySchedule: schedule,
    createdBy: userId,
  });

  if (input.routines && input.routines.length > 0) {
    for (const routineInput of input.routines) {
      const routine = await WorkoutRoutine.create({
        planId: plan._id,
        dayOfWeek: routineInput.dayOfWeek,
        title: routineInput.title.trim(),
        titleSo: routineInput.titleSo?.trim() || null,
        estimatedMinutes: routineInput.estimatedMinutes ?? 45,
        estimatedCalories: routineInput.estimatedCalories ?? 300,
        exercises: mapRoutineExercises(routineInput.exercises),
      });
      schedule[routineInput.dayOfWeek] = routine._id;
    }

    plan.weeklySchedule = schedule;
    await plan.save();
  }

  if (input.setAsActive !== false) {
    await User.findByIdAndUpdate(userId, {
      $set: { activePlanId: plan._id, planMode: 'custom' },
    });
  }

  return WorkoutPlan.findById(plan._id).populate(SCHEDULE_POPULATE);
};

export interface UpdateCustomPlanInput {
  title?: string;
  titleSo?: string | null;
  description?: string;
  daysPerWeek?: number;
  setAsActive?: boolean;
  weeklySchedule?: Partial<Record<DayOfWeek, string | null>>;
  routines?: RoutineInputItem[];
}

export const updateCustomPlan = async (
  userId: Types.ObjectId,
  planId: string,
  input: UpdateCustomPlanInput,
) => {
  if (!Types.ObjectId.isValid(planId)) {
    throw new AppError(400, 'Invalid plan id');
  }

  const plan = await WorkoutPlan.findById(planId);
  if (!plan) {
    throw new AppError(404, 'Workout plan not found');
  }

  if (plan.isPreplanned || !plan.createdBy || !plan.createdBy.equals(userId)) {
    throw new AppError(403, 'You can only modify your own custom workout plans');
  }

  if (input.title !== undefined) plan.title = input.title.trim();
  if (input.titleSo !== undefined) plan.titleSo = input.titleSo?.trim() || null;
  if (input.description !== undefined) plan.description = input.description;
  if (input.daysPerWeek !== undefined) plan.daysPerWeek = input.daysPerWeek;

  if (input.weeklySchedule) {
    for (const day of DAYS_OF_WEEK) {
      if (day in input.weeklySchedule) {
        const value = input.weeklySchedule[day];
        if (value === null) {
          plan.weeklySchedule[day] = null;
        } else if (typeof value === 'string') {
          if (!Types.ObjectId.isValid(value)) {
            throw new AppError(400, `Invalid routine id for ${day}`);
          }
          plan.weeklySchedule[day] = new Types.ObjectId(value);
        }
      }
    }
  }

  if (input.routines && input.routines.length > 0) {
    for (const routineInput of input.routines) {
      const existing = await WorkoutRoutine.findOne({
        planId: plan._id,
        dayOfWeek: routineInput.dayOfWeek,
      });

      if (existing) {
        existing.title = routineInput.title.trim();
        existing.titleSo = routineInput.titleSo?.trim() || null;
        existing.estimatedMinutes = routineInput.estimatedMinutes ?? existing.estimatedMinutes;
        existing.estimatedCalories = routineInput.estimatedCalories ?? existing.estimatedCalories;
        existing.exercises = mapRoutineExercises(routineInput.exercises);
        await existing.save();
        plan.weeklySchedule[routineInput.dayOfWeek] = existing._id;
      } else {
        const created = await WorkoutRoutine.create({
          planId: plan._id,
          dayOfWeek: routineInput.dayOfWeek,
          title: routineInput.title.trim(),
          titleSo: routineInput.titleSo?.trim() || null,
          estimatedMinutes: routineInput.estimatedMinutes ?? 45,
          estimatedCalories: routineInput.estimatedCalories ?? 300,
          exercises: mapRoutineExercises(routineInput.exercises),
        });
        plan.weeklySchedule[routineInput.dayOfWeek] = created._id;
      }
    }
  }

  await plan.save();

  if (input.setAsActive) {
    await User.findByIdAndUpdate(userId, { $set: { activePlanId: plan._id } });
  }

  return WorkoutPlan.findById(plan._id).populate(SCHEDULE_POPULATE);
};

export const getTodayRoutineForUser = async (
  userId: Types.ObjectId,
  overrideDay?: DayOfWeek,
) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const dayOfWeek = overrideDay ?? getDayOfWeek();

  if (!user.activePlanId) {
    return {
      dayOfWeek,
      isRestDay: true,
      plan: null,
      routine: null,
    };
  }

  const plan = await WorkoutPlan.findById(user.activePlanId);
  if (!plan) {
    return {
      dayOfWeek,
      isRestDay: true,
      plan: null,
      routine: null,
    };
  }

  const routineId = plan.weeklySchedule[dayOfWeek];
  if (!routineId) {
    return {
      dayOfWeek,
      isRestDay: true,
      plan: {
        _id: plan._id,
        title: plan.title,
        titleSo: plan.titleSo,
        daysPerWeek: plan.daysPerWeek,
      },
      routine: null,
    };
  }

  const routine = await WorkoutRoutine.findById(routineId).populate('exercises.exerciseId');
  return {
    dayOfWeek,
    isRestDay: !routine,
    plan: {
      _id: plan._id,
      title: plan.title,
      titleSo: plan.titleSo,
      daysPerWeek: plan.daysPerWeek,
    },
    routine,
  };
};

export const getRoutineById = async (routineId: string) => {
  if (!Types.ObjectId.isValid(routineId)) {
    throw new AppError(400, 'Invalid routine id');
  }
  const routine = await WorkoutRoutine.findById(routineId).populate('exercises.exerciseId');
  if (!routine) {
    throw new AppError(404, 'Workout routine not found');
  }
  return routine;
};
