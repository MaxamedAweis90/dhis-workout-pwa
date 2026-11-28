import { Types } from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import {
  DAYS_OF_WEEK,
  DayOfWeek,
  Exercise,
  TargetGender,
  WorkoutPlan,
  WorkoutRoutine,
} from '../models';
import { ensureFallbackExercises } from '../services/exercise.service';

interface RoutineTemplateSeed {
  dayOfWeek: DayOfWeek;
  title: string;
  titleSo: string;
  estimatedMinutes: number;
  estimatedCalories: number;
  exercises: Array<{
    externalApiId: string;
    targetSets: number;
    targetReps: number;
    targetSeconds?: number;
    restSeconds: number;
  }>;
}

interface PlanTemplateSeed {
  title: string;
  titleSo: string;
  description: string;
  targetGender: TargetGender;
  daysPerWeek: number;
  routines: RoutineTemplateSeed[];
}

const PREPLANNED_TEMPLATES: PlanTemplateSeed[] = [
  {
    title: '5-Day Strength Split',
    titleSo: 'Qorshaha Xoogga 5-Maalmood',
    description:
      'Structured 5-day gym strength split targeting Push, Pull, Legs, Upper Hypertrophy, and Lower Power.',
    targetGender: 'man',
    daysPerWeek: 5,
    routines: [
      {
        dayOfWeek: 'Mon',
        title: 'Push — Chest & Shoulders',
        titleSo: 'Riixidda — Laab & Garbo',
        estimatedMinutes: 55,
        estimatedCalories: 380,
        exercises: [
          { externalApiId: 'dhis-ex-barbell-bench-press', targetSets: 4, targetReps: 8, restSeconds: 90 },
          { externalApiId: 'dhis-ex-incline-db-press', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-overhead-press', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-lateral-raise', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-cable-tricep-pushdown', targetSets: 3, targetReps: 12, restSeconds: 60 },
        ],
      },
      {
        dayOfWeek: 'Tue',
        title: 'Pull — Back & Biceps',
        titleSo: 'Jiididda — Dhabar & Gacmo',
        estimatedMinutes: 50,
        estimatedCalories: 360,
        exercises: [
          { externalApiId: 'dhis-ex-barbell-row', targetSets: 4, targetReps: 8, restSeconds: 90 },
          { externalApiId: 'dhis-ex-lat-pulldown', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-pull-up', targetSets: 3, targetReps: 8, restSeconds: 90 },
          { externalApiId: 'dhis-ex-dumbbell-curl', targetSets: 3, targetReps: 12, restSeconds: 60 },
        ],
      },
      {
        dayOfWeek: 'Wed',
        title: 'Legs & Core Strength',
        titleSo: 'Lugaha & Adkeynta Caloosha',
        estimatedMinutes: 55,
        estimatedCalories: 420,
        exercises: [
          { externalApiId: 'dhis-ex-barbell-squat', targetSets: 4, targetReps: 8, restSeconds: 120 },
          { externalApiId: 'dhis-ex-leg-press', targetSets: 3, targetReps: 12, restSeconds: 90 },
          { externalApiId: 'dhis-ex-bodyweight-lunge', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 60, restSeconds: 45 },
        ],
      },
      {
        dayOfWeek: 'Thu',
        title: 'Upper Body Hypertrophy',
        titleSo: 'Kobcinta Jirka Sare',
        estimatedMinutes: 50,
        estimatedCalories: 350,
        exercises: [
          { externalApiId: 'dhis-ex-incline-db-press', targetSets: 4, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-lat-pulldown', targetSets: 4, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-lateral-raise', targetSets: 3, targetReps: 15, restSeconds: 45 },
          { externalApiId: 'dhis-ex-dumbbell-curl', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-cable-tricep-pushdown', targetSets: 3, targetReps: 12, restSeconds: 60 },
        ],
      },
      {
        dayOfWeek: 'Fri',
        title: 'Lower Power & Conditioning',
        titleSo: 'Xoogga Lugaha & Cardio',
        estimatedMinutes: 45,
        estimatedCalories: 400,
        exercises: [
          { externalApiId: 'dhis-ex-barbell-squat', targetSets: 4, targetReps: 6, restSeconds: 120 },
          { externalApiId: 'dhis-ex-bodyweight-lunge', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-mountain-climbers', targetSets: 3, targetReps: 20, targetSeconds: 40, restSeconds: 45 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 60, restSeconds: 45 },
        ],
      },
    ],
  },
  {
    title: '3-Day Full Body',
    titleSo: 'Tababarka Jirka Dhan 3-Maalmood',
    description:
      'Balanced 3-day full-body foundation ideal for building consistent strength on Mon, Wed, and Fri.',
    targetGender: 'all',
    daysPerWeek: 3,
    routines: [
      {
        dayOfWeek: 'Mon',
        title: 'Full Body A',
        titleSo: 'Jirka Dhan A',
        estimatedMinutes: 45,
        estimatedCalories: 330,
        exercises: [
          { externalApiId: 'dhis-ex-barbell-squat', targetSets: 3, targetReps: 10, restSeconds: 90 },
          { externalApiId: 'dhis-ex-barbell-bench-press', targetSets: 3, targetReps: 10, restSeconds: 90 },
          { externalApiId: 'dhis-ex-barbell-row', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 45, restSeconds: 45 },
        ],
      },
      {
        dayOfWeek: 'Wed',
        title: 'Full Body B',
        titleSo: 'Jirka Dhan B',
        estimatedMinutes: 45,
        estimatedCalories: 320,
        exercises: [
          { externalApiId: 'dhis-ex-leg-press', targetSets: 3, targetReps: 12, restSeconds: 75 },
          { externalApiId: 'dhis-ex-overhead-press', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-lat-pulldown', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-dumbbell-curl', targetSets: 3, targetReps: 12, restSeconds: 60 },
        ],
      },
      {
        dayOfWeek: 'Fri',
        title: 'Full Body C',
        titleSo: 'Jirka Dhan C',
        estimatedMinutes: 45,
        estimatedCalories: 340,
        exercises: [
          { externalApiId: 'dhis-ex-bodyweight-lunge', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-incline-db-press', targetSets: 3, targetReps: 10, restSeconds: 75 },
          { externalApiId: 'dhis-ex-pull-up', targetSets: 3, targetReps: 8, restSeconds: 90 },
          { externalApiId: 'dhis-ex-cable-tricep-pushdown', targetSets: 3, targetReps: 12, restSeconds: 60 },
        ],
      },
    ],
  },
  {
    title: 'Home Bodyweight Conditioning',
    titleSo: 'Tababarka Guriga ee Miisaanka Jirka',
    description:
      'Equipment-free 4-day bodyweight conditioning and toning routine designed for home or travel.',
    targetGender: 'woman',
    daysPerWeek: 4,
    routines: [
      {
        dayOfWeek: 'Mon',
        title: 'Upper Bodyweight Flow',
        titleSo: 'Jirka Sare Guriga',
        estimatedMinutes: 35,
        estimatedCalories: 260,
        exercises: [
          { externalApiId: 'dhis-ex-push-up', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 45, restSeconds: 45 },
          { externalApiId: 'dhis-ex-mountain-climbers', targetSets: 3, targetReps: 20, targetSeconds: 30, restSeconds: 45 },
        ],
      },
      {
        dayOfWeek: 'Tue',
        title: 'Lower Body Sculpt',
        titleSo: 'Adkeynta Lugaha',
        estimatedMinutes: 35,
        estimatedCalories: 290,
        exercises: [
          { externalApiId: 'dhis-ex-bodyweight-lunge', targetSets: 4, targetReps: 14, restSeconds: 60 },
          { externalApiId: 'dhis-ex-burpees', targetSets: 3, targetReps: 10, restSeconds: 60 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 50, restSeconds: 45 },
        ],
      },
      {
        dayOfWeek: 'Thu',
        title: 'Core & Cardio Burn',
        titleSo: 'Caloosha & Gubidda Kalooriga',
        estimatedMinutes: 30,
        estimatedCalories: 310,
        exercises: [
          { externalApiId: 'dhis-ex-mountain-climbers', targetSets: 4, targetReps: 24, targetSeconds: 40, restSeconds: 40 },
          { externalApiId: 'dhis-ex-burpees', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-plank', targetSets: 3, targetReps: 1, targetSeconds: 60, restSeconds: 45 },
        ],
      },
      {
        dayOfWeek: 'Fri',
        title: 'Full Body Conditioning',
        titleSo: 'Tababarka Jirka Dhan',
        estimatedMinutes: 40,
        estimatedCalories: 340,
        exercises: [
          { externalApiId: 'dhis-ex-push-up', targetSets: 3, targetReps: 12, restSeconds: 60 },
          { externalApiId: 'dhis-ex-bodyweight-lunge', targetSets: 3, targetReps: 14, restSeconds: 60 },
          { externalApiId: 'dhis-ex-mountain-climbers', targetSets: 3, targetReps: 20, targetSeconds: 35, restSeconds: 45 },
          { externalApiId: 'dhis-ex-burpees', targetSets: 3, targetReps: 10, restSeconds: 60 },
        ],
      },
    ],
  },
];

export const seedDatabase = async (): Promise<{
  exercisesCount: number;
  plansCount: number;
  routinesCount: number;
}> => {
  await ensureFallbackExercises();

  const seededExercises = await Exercise.find({ isCustom: false });
  const exerciseByExternalId = new Map<string, Types.ObjectId>();
  for (const ex of seededExercises) {
    if (ex.externalApiId) {
      exerciseByExternalId.set(ex.externalApiId, ex._id);
    }
  }

  let routinesCount = 0;

  for (const template of PREPLANNED_TEMPLATES) {
    const plan = await WorkoutPlan.findOneAndUpdate(
      { title: template.title, isPreplanned: true },
      {
        $set: {
          title: template.title,
          titleSo: template.titleSo,
          description: template.description,
          targetGender: template.targetGender,
          isPreplanned: true,
          daysPerWeek: template.daysPerWeek,
          createdBy: null,
        },
        $setOnInsert: {
          weeklySchedule: {
            Mon: null,
            Tue: null,
            Wed: null,
            Thu: null,
            Fri: null,
            Sat: null,
            Sun: null,
          },
        },
      },
      { upsert: true, new: true, runValidators: true },
    );

    const schedule: Record<DayOfWeek, Types.ObjectId | null> = {
      Mon: null,
      Tue: null,
      Wed: null,
      Thu: null,
      Fri: null,
      Sat: null,
      Sun: null,
    };

    for (const routineSeed of template.routines) {
      const mappedExercises = routineSeed.exercises.map((item, index) => {
        const exerciseId = exerciseByExternalId.get(item.externalApiId);
        if (!exerciseId) {
          throw new Error(`Seed error: missing exercise "${item.externalApiId}"`);
        }
        return {
          exerciseId,
          order: index + 1,
          targetSets: item.targetSets,
          targetReps: item.targetReps,
          targetSeconds: item.targetSeconds ?? 0,
          restSeconds: item.restSeconds,
        };
      });

      const routine = await WorkoutRoutine.findOneAndUpdate(
        { planId: plan._id, dayOfWeek: routineSeed.dayOfWeek },
        {
          $set: {
            planId: plan._id,
            dayOfWeek: routineSeed.dayOfWeek,
            title: routineSeed.title,
            titleSo: routineSeed.titleSo,
            estimatedMinutes: routineSeed.estimatedMinutes,
            estimatedCalories: routineSeed.estimatedCalories,
            exercises: mappedExercises,
          },
        },
        { upsert: true, new: true, runValidators: true },
      );

      schedule[routineSeed.dayOfWeek] = routine._id;
      routinesCount += 1;
    }

    for (const day of DAYS_OF_WEEK) {
      plan.weeklySchedule[day] = schedule[day];
    }
    await plan.save();
  }

  return {
    exercisesCount: seededExercises.length,
    plansCount: PREPLANNED_TEMPLATES.length,
    routinesCount,
  };
};

const runCliSeed = async (): Promise<void> => {
  try {
    await connectDB();
    const summary = await seedDatabase();
    console.log(
      `[dhis-seed] Seed complete: ${summary.exercisesCount} exercises, ${summary.plansCount} pre-planned templates, ${summary.routinesCount} routines.`,
    );
  } finally {
    await disconnectDB();
  }
};

if (require.main === module) {
  runCliSeed().catch((error) => {
    console.error('[dhis-seed] Failed:', error);
    process.exit(1);
  });
}
