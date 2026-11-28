import mongoose, { Document, Schema, Types } from 'mongoose';

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export type TargetGender = 'all' | 'man' | 'woman';

export type WeeklySchedule = Record<DayOfWeek, Types.ObjectId | null>;

export interface IWorkoutPlan extends Document {
  _id: Types.ObjectId;
  title: string;
  titleSo: string | null;
  description: string;
  targetGender: TargetGender;
  isPreplanned: boolean;
  daysPerWeek: number;
  weeklySchedule: WeeklySchedule;
  createdBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const weeklyScheduleSchema = new Schema<WeeklySchedule>(
  {
    Mon: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Tue: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Wed: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Thu: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Fri: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Sat: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
    Sun: { type: Schema.Types.ObjectId, ref: 'WorkoutRoutine', default: null },
  },
  { _id: false, strict: true },
);

const workoutPlanSchema = new Schema<IWorkoutPlan>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    titleSo: {
      type: String,
      default: null,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    targetGender: {
      type: String,
      enum: ['all', 'man', 'woman'],
      default: 'all',
    },
    isPreplanned: {
      type: Boolean,
      required: true,
      default: false,
    },
    daysPerWeek: {
      type: Number,
      required: true,
      min: 1,
      max: 7,
    },
    weeklySchedule: {
      type: weeklyScheduleSchema,
      required: true,
      default: () => ({
        Mon: null,
        Tue: null,
        Wed: null,
        Thu: null,
        Fri: null,
        Sat: null,
        Sun: null,
      }),
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    collection: 'workout_plans',
    timestamps: true,
    strict: true,
  },
);

workoutPlanSchema.index({ isPreplanned: 1, targetGender: 1 });
workoutPlanSchema.index({ createdBy: 1 });

export const WorkoutPlan = mongoose.model<IWorkoutPlan>('WorkoutPlan', workoutPlanSchema);
