import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDailyMetric extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  dateKey: string;
  scaleWeightKg: number | null;
  caloriesBurned: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const dailyMetricSchema = new Schema<IDailyMetric>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dateKey: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    scaleWeightKg: {
      type: Number,
      min: 20,
      max: 400,
      default: null,
    },
    caloriesBurned: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      maxlength: 250,
      default: '',
    },
  },
  {
    collection: 'daily_metrics',
    timestamps: true,
    strict: true,
  },
);

dailyMetricSchema.index({ userId: 1, dateKey: 1 }, { unique: true });

export const DailyMetric = mongoose.model<IDailyMetric>('DailyMetric', dailyMetricSchema);
