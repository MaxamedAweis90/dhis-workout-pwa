import mongoose, { Document, Schema, Types } from 'mongoose';

export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENT_TYPES = [
  'Barbell',
  'Dumbbell',
  'Machine',
  'Cable',
  'Bodyweight',
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export interface IExercise extends Document {
  _id: Types.ObjectId;
  externalApiId: string | null;
  name: string;
  nameSo: string | null;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  mediaUrl: string | null;
  instructions: string;
  isCustom: boolean;
  createdBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const exerciseSchema = new Schema<IExercise>(
  {
    externalApiId: {
      type: String,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    nameSo: {
      type: String,
      default: null,
      trim: true,
    },
    muscleGroup: {
      type: String,
      required: true,
      enum: MUSCLE_GROUPS,
    },
    equipment: {
      type: String,
      required: true,
      enum: EQUIPMENT_TYPES,
    },
    mediaUrl: {
      type: String,
      default: null,
    },
    instructions: {
      type: String,
      default: '',
    },
    isCustom: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    collection: 'exercises',
    timestamps: true,
    strict: true,
  },
);

exerciseSchema.index(
  { externalApiId: 1 },
  { unique: true, partialFilterExpression: { externalApiId: { $type: 'string' } } },
);
exerciseSchema.index({ muscleGroup: 1, equipment: 1 });
exerciseSchema.index({ name: 'text', nameSo: 'text' });

export const Exercise = mongoose.model<IExercise>('Exercise', exerciseSchema);
