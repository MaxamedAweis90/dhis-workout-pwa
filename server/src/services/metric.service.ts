import { Types } from 'mongoose';
import { DailyMetric, WorkoutLog } from '../models';
import { buildDateKeyRange, formatDateKey } from './date.util';

export interface UpsertDailyMetricInput {
  scaleWeightKg?: number | null;
  caloriesBurned?: number;
  notes?: string;
}

export const upsertDailyMetric = async (
  userId: Types.ObjectId,
  dateKey: string,
  input: UpsertDailyMetricInput,
) => {
  const setFields: Record<string, unknown> = {};
  const setOnInsertFields: Record<string, unknown> = {};

  if (input.scaleWeightKg !== undefined) {
    setFields.scaleWeightKg = input.scaleWeightKg;
  } else {
    setOnInsertFields.scaleWeightKg = null;
  }

  if (input.caloriesBurned !== undefined) {
    setFields.caloriesBurned = Math.round(input.caloriesBurned);
  } else {
    setOnInsertFields.caloriesBurned = 0;
  }

  if (input.notes !== undefined) {
    setFields.notes = input.notes.trim();
  } else {
    setOnInsertFields.notes = '';
  }

  const updateDoc: Record<string, unknown> = {};
  if (Object.keys(setFields).length > 0) {
    updateDoc.$set = setFields;
  }
  if (Object.keys(setOnInsertFields).length > 0) {
    updateDoc.$setOnInsert = setOnInsertFields;
  }

  const metric = await DailyMetric.findOneAndUpdate(
    { userId, dateKey },
    updateDoc,
    { upsert: true, new: true, runValidators: true },
  );

  return metric;
};

export type ProgressRange = 'daily' | 'monthly';

export const getProgressMetrics = async (
  userId: Types.ObjectId,
  range: ProgressRange,
) => {
  const windowDays = range === 'monthly' ? 30 : 7;
  const dateKeys = buildDateKeyRange(windowDays);
  const startDateKey = dateKeys[0];
  const endDateKey = dateKeys[dateKeys.length - 1];

  const windowStartDate = new Date(`${startDateKey}T00:00:00.000Z`);
  const windowEndDate = new Date(`${endDateKey}T23:59:59.999Z`);

  const [metrics, completedLogs, latestWeightDoc] = await Promise.all([
    DailyMetric.find({
      userId,
      dateKey: { $gte: startDateKey, $lte: endDateKey },
    }).sort({ dateKey: 1 }),
    WorkoutLog.find({
      userId,
      status: 'completed',
      workoutDate: { $gte: windowStartDate, $lte: windowEndDate },
    }).sort({ workoutDate: 1 }),
    DailyMetric.findOne({
      userId,
      scaleWeightKg: { $ne: null },
    }).sort({ dateKey: -1 }),
  ]);

  const metricMap = new Map(metrics.map((m) => [m.dateKey, m]));
  const logStatsMap = new Map<string, { workoutsCount: number; volumeKg: number }>();

  for (const log of completedLogs) {
    const key = formatDateKey(log.workoutDate);
    const existing = logStatsMap.get(key) ?? { workoutsCount: 0, volumeKg: 0 };
    existing.workoutsCount += 1;
    existing.volumeKg = Math.round((existing.volumeKg + log.totalVolumeKg) * 100) / 100;
    logStatsMap.set(key, existing);
  }

  let totalCaloriesBurned = 0;
  let totalVolumeKg = 0;
  let workoutsCompleted = 0;
  const recordedWeights: number[] = [];

  const series = dateKeys.map((dateKey) => {
    const metric = metricMap.get(dateKey);
    const logStats = logStatsMap.get(dateKey);

    const caloriesBurned = metric?.caloriesBurned ?? 0;
    const scaleWeightKg = metric?.scaleWeightKg ?? null;
    const workoutsCount = logStats?.workoutsCount ?? 0;
    const volumeKg = logStats?.volumeKg ?? 0;

    totalCaloriesBurned += caloriesBurned;
    totalVolumeKg = Math.round((totalVolumeKg + volumeKg) * 100) / 100;
    workoutsCompleted += workoutsCount;
    if (scaleWeightKg !== null) {
      recordedWeights.push(scaleWeightKg);
    }

    return {
      dateKey,
      scaleWeightKg,
      caloriesBurned,
      workoutsCount,
      volumeKg,
    };
  });

  const latestWeightKg =
    recordedWeights.length > 0
      ? recordedWeights[recordedWeights.length - 1]
      : (latestWeightDoc?.scaleWeightKg ?? null);

  const previousWeightKg =
    recordedWeights.length > 1 ? recordedWeights[0] : null;

  const weightDeltaKg =
    latestWeightKg !== null && previousWeightKg !== null
      ? Math.round((latestWeightKg - previousWeightKg) * 100) / 100
      : 0;

  return {
    range,
    startDateKey,
    endDateKey,
    summary: {
      totalCaloriesBurned,
      averageDailyCalories: Math.round(totalCaloriesBurned / windowDays),
      latestWeightKg,
      previousWeightKg,
      weightDeltaKg,
      workoutsCompleted,
      totalVolumeKg,
    },
    series,
  };
};
