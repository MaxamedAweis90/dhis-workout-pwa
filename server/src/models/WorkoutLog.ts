import mongoose, { Document, Schema, Types } from 'mongoose';

export const SET_TYPES = ['normal', 'warmup', 'dropset', 'failure'] as const;
export type SetType = (typeof SET_TYPES)[number];

export const WORKOUT_STATUSES = ['in_progress', 'completed'] as const;
export type WorkoutStatus = (typeof WORKOUT_STATUSES)[number];

export interface ILoggedSet {
  setNumber: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  durationSec: number;
  completed: boolean;
}

export interface ILoggedExercise {
  exerciseId: Types.ObjectId;
  sets: ILoggedSet[];
}

export interface IWorkoutLog extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  routineId: Types.ObjectId | null;
  routineTitleSnapshot: string;
  workoutDate: Date;
  durationSeconds: number;
  caloriesBurned: number;
  totalVolumeKg: number;
  loggedExercises: ILoggedExercise[];
  status: WorkoutStatus;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const loggedSetSchema = new Schema<ILoggedSet>(
  {
    setNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    setType: {
      type: String,
      enum: SET_TYPES,
      default: 'normal',
    },
    weightKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    reps: {
      type: Number,
      default: 0,
      min: 0,
    },
    durationSec: {
      type: Number,
      default: 0,
      min: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false, strict: true },
);

const loggedExerciseSchema = new Schema<ILoggedExercise>(
  {
    exerciseId: {
      type: Schema.Types.ObjectId,
      ref: 'Exercise',
      required: true,
    },
    sets: {
      type: [loggedSetSchema],
      default: [],
    },
  },
  { _id: false, strict: true },
);

const workoutLogSchema = new Schema<IWorkoutLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    routineId: {
      type: Schema.Types.ObjectId,
      ref: 'WorkoutRoutine',
      default: null,
    },
    routineTitleSnapshot: {
      type: String,
      required: true,
      trim: true,
    },
    workoutDate: {
      type: Date,
      required: true,
    },
    durationSeconds: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    caloriesBurned: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalVolumeKg: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    loggedExercises: {
      type: [loggedExerciseSchema],
      required: true,
      default: [],
    },
    status: {
      type: String,
      enum: WORKOUT_STATUSES,
      required: true,
      default: 'in_progress',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'workout_logs',
    timestamps: true,
    strict: true,
  },
);

workoutLogSchema.index({ userId: 1, workoutDate: -1 });

export const WorkoutLog = mongoose.model<IWorkoutLog>('WorkoutLog', workoutLogSchema);
