import mongoose, { Document, Schema, Types } from 'mongoose';
import { DAYS_OF_WEEK, DayOfWeek } from './WorkoutPlan';

export interface IRoutineExerciseItem {
  exerciseId: Types.ObjectId;
  order: number;
  targetSets: number;
  targetReps: number;
  targetSeconds: number;
  restSeconds: number;
}

export interface IWorkoutRoutine extends Document {
  _id: Types.ObjectId;
  planId: Types.ObjectId;
  dayOfWeek: DayOfWeek;
  title: string;
  titleSo: string | null;
  estimatedMinutes: number;
  estimatedCalories: number;
  exercises: IRoutineExerciseItem[];
  createdAt: Date;
  updatedAt: Date;
}

const routineExerciseItemSchema = new Schema<IRoutineExerciseItem>(
  {
    exerciseId: {
      type: Schema.Types.ObjectId,
      ref: 'Exercise',
      required: true,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    targetSets: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    targetReps: {
      type: Number,
      default: 10,
      min: 0,
    },
    targetSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    restSeconds: {
      type: Number,
      required: true,
      default: 60,
      min: 0,
    },
  },
  { _id: false, strict: true },
);

const workoutRoutineSchema = new Schema<IWorkoutRoutine>(
  {
    planId: {
      type: Schema.Types.ObjectId,
      ref: 'WorkoutPlan',
      required: true,
    },
    dayOfWeek: {
      type: String,
      required: true,
      enum: DAYS_OF_WEEK,
    },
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
    estimatedMinutes: {
      type: Number,
      default: 45,
      min: 5,
    },
    estimatedCalories: {
      type: Number,
      default: 300,
      min: 0,
    },
    exercises: {
      type: [routineExerciseItemSchema],
      required: true,
      default: [],
    },
  },
  {
    collection: 'workout_routines',
    timestamps: true,
    strict: true,
  },
);

workoutRoutineSchema.index({ planId: 1, dayOfWeek: 1 });

export const WorkoutRoutine = mongoose.model<IWorkoutRoutine>(
  'WorkoutRoutine',
  workoutRoutineSchema,
);
