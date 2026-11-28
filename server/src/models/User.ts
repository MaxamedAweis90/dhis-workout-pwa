import mongoose, { Document, Schema, Types } from 'mongoose';

export type LanguageCode = 'en' | 'so';
export type UserGender = 'man' | 'woman';
export type PlanMode = 'preplanned' | 'custom';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl: string | null;
  language: LanguageCode;
  gender: UserGender;
  planMode: PlanMode;
  activePlanId: Types.ObjectId | null;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    language: {
      type: String,
      enum: ['en', 'so'],
      required: true,
      default: 'en',
    },
    gender: {
      type: String,
      enum: ['man', 'woman'],
      required: true,
    },
    planMode: {
      type: String,
      enum: ['preplanned', 'custom'],
      required: true,
      default: 'preplanned',
    },
    activePlanId: {
      type: Schema.Types.ObjectId,
      ref: 'WorkoutPlan',
      default: null,
    },
    onboardingCompleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    collection: 'users',
    timestamps: true,
    strict: true,
  },
);

export const User = mongoose.model<IUser>('User', userSchema);
