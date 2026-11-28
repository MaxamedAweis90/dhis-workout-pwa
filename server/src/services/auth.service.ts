import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import {
  DailyMetric,
  IUser,
  LanguageCode,
  PlanMode,
  User,
  UserGender,
  WorkoutPlan,
} from '../models';
import { AppError } from '../middlewares/error.middleware';
import { signAuthToken } from '../middlewares/auth.middleware';
import { formatDateKey } from './date.util';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  gender: UserGender;
  language?: LanguageCode;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface OnboardingInput {
  name?: string;
  language: LanguageCode;
  gender: UserGender;
  planMode: PlanMode;
  activePlanId?: string;
  initialWeightKg?: number;
}

export const sanitizeUser = (user: IUser) => ({
  id: user._id.toString(),
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
  language: user.language,
  gender: user.gender,
  planMode: user.planMode,
  activePlanId: user.activePlanId ? user.activePlanId.toString() : null,
  onboardingCompleted: user.onboardingCompleted,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = async (input: RegisterInput) => {
  const normalizedEmail = input.email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await User.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    gender: input.gender,
    language: input.language ?? 'en',
    planMode: 'preplanned',
    activePlanId: null,
    onboardingCompleted: false,
  });

  const token = signAuthToken(user);
  return { token, user: sanitizeUser(user) };
};

export const loginUser = async (input: LoginInput) => {
  const normalizedEmail = input.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = signAuthToken(user);
  return { token, user: sanitizeUser(user) };
};

export const getCurrentUser = async (userId: Types.ObjectId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'User not found');
  }
  return sanitizeUser(user);
};

export const completeUserOnboarding = async (
  userId: Types.ObjectId,
  input: OnboardingInput,
) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  let resolvedPlanId: Types.ObjectId | null = null;

  if (input.activePlanId) {
    if (!Types.ObjectId.isValid(input.activePlanId)) {
      throw new AppError(400, 'Invalid activePlanId');
    }
    const plan = await WorkoutPlan.findById(input.activePlanId);
    if (!plan) {
      throw new AppError(404, 'Selected workout plan not found');
    }
    resolvedPlanId = plan._id;
  } else if (input.planMode === 'preplanned') {
    const preferredPlan =
      (await WorkoutPlan.findOne({
        isPreplanned: true,
        targetGender: { $in: [input.gender, 'all'] },
      }).sort({ daysPerWeek: -1, createdAt: 1 })) ??
      (await WorkoutPlan.findOne({ isPreplanned: true }).sort({ createdAt: 1 }));

    resolvedPlanId = preferredPlan ? preferredPlan._id : null;
  } else {
    const customPlan = await WorkoutPlan.create({
      title: `${(input.name ?? user.name).trim()}'s Custom Split`,
      titleSo: `Qorshaha Gaarka ah ee ${(input.name ?? user.name).trim()}`,
      description: 'Custom weekly workout plan',
      targetGender: input.gender,
      isPreplanned: false,
      daysPerWeek: 1,
      weeklySchedule: {
        Mon: null,
        Tue: null,
        Wed: null,
        Thu: null,
        Fri: null,
        Sat: null,
        Sun: null,
      },
      createdBy: user._id,
    });
    resolvedPlanId = customPlan._id;
  }

  if (input.name) {
    user.name = input.name.trim();
  }
  user.language = input.language;
  user.gender = input.gender;
  user.planMode = input.planMode;
  user.activePlanId = resolvedPlanId;
  user.onboardingCompleted = true;

  await user.save();

  if (typeof input.initialWeightKg === 'number') {
    const todayKey = formatDateKey();
    await DailyMetric.findOneAndUpdate(
      { userId: user._id, dateKey: todayKey },
      {
        $set: { scaleWeightKg: input.initialWeightKg },
        $setOnInsert: { caloriesBurned: 0, notes: '' },
      },
      { upsert: true, new: true, runValidators: true },
    );
  }

  return sanitizeUser(user);
};
