import { Types } from 'mongoose';
import { env } from '../config/env';
import {
  EQUIPMENT_TYPES,
  EquipmentType,
  Exercise,
  MUSCLE_GROUPS,
  MuscleGroup,
} from '../models';
import { AppError } from '../middlewares/error.middleware';

export interface ExerciseSeedItem {
  externalApiId: string;
  name: string;
  nameSo: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  mediaUrl: string;
  instructions: string;
}

export const FALLBACK_EXERCISES: ExerciseSeedItem[] = [
  {
    externalApiId: 'dhis-ex-barbell-bench-press',
    name: 'Barbell Bench Press',
    nameSo: 'Riixidda Laabta (Barbell)',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    mediaUrl: 'https://wger.de/media/exercise-images/192/Bench-press-1.png',
    instructions: 'Lie flat on the bench, grip bar slightly wider than shoulders, lower to mid-chest, and press upward.',
  },
  {
    externalApiId: 'dhis-ex-incline-db-press',
    name: 'Incline Dumbbell Press',
    nameSo: 'Riixidda Laabta Sare (Dumbbell)',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    mediaUrl: 'https://wger.de/media/exercise-images/16/Incline-press-1.png',
    instructions: 'Set bench to 30 degrees, press dumbbells from upper chest until arms are extended.',
  },
  {
    externalApiId: 'dhis-ex-push-up',
    name: 'Push-Up',
    nameSo: 'Riixidda Dhulka (Push-Up)',
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/1551/1551-1.png',
    instructions: 'Keep core braced and body straight, lower chest toward floor, and press back up.',
  },
  {
    externalApiId: 'dhis-ex-barbell-row',
    name: 'Barbell Bent-Over Row',
    nameSo: 'Jiididda Dhabarka (Barbell)',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    mediaUrl: 'https://wger.de/media/exercise-images/109/Barbell-rear-delt-row-1.png',
    instructions: 'Hinge at the hips with a flat back, pull the barbell toward your lower ribcage, and squeeze shoulder blades.',
  },
  {
    externalApiId: 'dhis-ex-lat-pulldown',
    name: 'Cable Lat Pulldown',
    nameSo: 'Hoos u Jiididda Dhabarka (Cable)',
    muscleGroup: 'Back',
    equipment: 'Cable',
    mediaUrl: 'https://wger.de/media/exercise-images/122/Wide-grip-pulldown-1.png',
    instructions: 'Grip bar wide, pull down toward upper chest while driving elbows downward.',
  },
  {
    externalApiId: 'dhis-ex-pull-up',
    name: 'Pull-Up',
    nameSo: 'Kor u Jiididda (Pull-Up)',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/475/475-1.png',
    instructions: 'Hang from bar with overhand grip, pull chin above bar, and lower under control.',
  },
  {
    externalApiId: 'dhis-ex-barbell-squat',
    name: 'Barbell Back Squat',
    nameSo: 'Fariisiga Lugaha (Barbell Squat)',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    mediaUrl: 'https://wger.de/media/exercise-images/111/Squats-1.png',
    instructions: 'Rest barbell across upper traps, sit hips back and down below parallel, and drive through mid-foot.',
  },
  {
    externalApiId: 'dhis-ex-leg-press',
    name: 'Machine Leg Press',
    nameSo: 'Riixidda Lugaha (Mashiin)',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    mediaUrl: 'https://wger.de/media/exercise-images/371/371-1.png',
    instructions: 'Place feet shoulder-width on sled, lower knees toward chest without lifting lower back, and press out.',
  },
  {
    externalApiId: 'dhis-ex-bodyweight-lunge',
    name: 'Walking Lunges',
    nameSo: 'Tallaabada Lugaha (Lunges)',
    muscleGroup: 'Legs',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/113/Walking-lunges-1.png',
    instructions: 'Step forward, lower back knee toward floor, and push through front heel into the next step.',
  },
  {
    externalApiId: 'dhis-ex-overhead-press',
    name: 'Dumbbell Shoulder Press',
    nameSo: 'Riixidda Garbaha (Dumbbell)',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    mediaUrl: 'https://wger.de/media/exercise-images/123/Dumbbell-shoulder-press-1.png',
    instructions: 'Hold dumbbells at shoulder height, brace core, and press overhead to full lockout.',
  },
  {
    externalApiId: 'dhis-ex-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    nameSo: 'Kor u Qaadidda Garbaha Dhinaca',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    mediaUrl: 'https://wger.de/media/exercise-images/148/lateral-dumbbell-raises-large-1.png',
    instructions: 'Raise dumbbells out to sides to shoulder height with slight elbow bend, then lower slowly.',
  },
  {
    externalApiId: 'dhis-ex-dumbbell-curl',
    name: 'Dumbbell Bicep Curl',
    nameSo: 'Laabidda Gacmaha (Bicep Curl)',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    mediaUrl: 'https://wger.de/media/exercise-images/81/Biceps-curl-1.png',
    instructions: 'Keep elbows pinned to sides, curl dumbbells toward shoulders, and lower under control.',
  },
  {
    externalApiId: 'dhis-ex-cable-tricep-pushdown',
    name: 'Cable Tricep Pushdown',
    nameSo: 'Hoos u Riixidda Gacanta Dambe',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    mediaUrl: 'https://wger.de/media/exercise-images/659/659-1.png',
    instructions: 'Keep elbows tucked at sides and extend forearms straight down against cable resistance.',
  },
  {
    externalApiId: 'dhis-ex-plank',
    name: 'Forearm Plank',
    nameSo: 'Is-taagga Caloosha (Plank)',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/458/458-1.png',
    instructions: 'Support body on forearms and toes, keep hips level and core tight for target duration.',
  },
  {
    externalApiId: 'dhis-ex-mountain-climbers',
    name: 'Mountain Climbers',
    nameSo: 'Fuulidda Buurta (Cardio)',
    muscleGroup: 'Cardio',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/412/412-1.png',
    instructions: 'From a high plank position, rapidly alternate driving knees toward chest while keeping hips low.',
  },
  {
    externalApiId: 'dhis-ex-burpees',
    name: 'Burpees',
    nameSo: 'Boodboodka Jirka Dhan (Burpees)',
    muscleGroup: 'Cardio',
    equipment: 'Bodyweight',
    mediaUrl: 'https://wger.de/media/exercise-images/100/Burpees-1.png',
    instructions: 'Drop into a squat, kick feet back into a plank, perform a push-up, jump feet forward, and leap upward.',
  },
];

const WGER_CATEGORY_MAP: Record<string, MuscleGroup> = {
  chest: 'Chest',
  back: 'Back',
  legs: 'Legs',
  calves: 'Legs',
  shoulders: 'Shoulders',
  arms: 'Arms',
  abs: 'Core',
  cardio: 'Cardio',
};

const WGER_EQUIPMENT_MAP: Record<string, EquipmentType> = {
  barbell: 'Barbell',
  'sz-bar': 'Barbell',
  dumbbell: 'Dumbbell',
  kettlebell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  'none (bodyweight exercise)': 'Bodyweight',
  bodyweight: 'Bodyweight',
  'pull-up bar': 'Bodyweight',
  bench: 'Barbell',
};

interface WgerExerciseInfoResponse {
  results?: Array<{
    id: number;
    category?: { name?: string };
    equipment?: Array<{ name?: string }>;
    images?: Array<{ image?: string }>;
    translations?: Array<{ language?: number; name?: string; description?: string }>;
  }>;
}

const stripHtml = (raw: string): string =>
  raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const ensureFallbackExercises = async (): Promise<number> => {
  const ops = FALLBACK_EXERCISES.map((item) => ({
    updateOne: {
      filter: { externalApiId: item.externalApiId },
      update: {
        $setOnInsert: {
          ...item,
          isCustom: false,
          createdBy: null,
        },
      },
      upsert: true,
    },
  }));

  await Exercise.bulkWrite(ops, { ordered: false });
  return FALLBACK_EXERCISES.length;
};

export const syncExternalExercises = async (): Promise<{
  source: 'wger' | 'fallback';
  syncedCount: number;
}> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const url = `${env.EXERCISE_API_BASE_URL.replace(/\/+$/, '')}/exerciseinfo/?limit=20&language=2`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Wger API responded with ${response.status}`);
    }

    const payload = (await response.json()) as WgerExerciseInfoResponse;
    const results = payload.results ?? [];

    const normalized = results
      .map((item) => {
        const english =
          item.translations?.find((t) => t.language === 2 && t.name) ?? item.translations?.[0];
        if (!english?.name) {
          return null;
        }

        const rawCategory = (item.category?.name ?? '').toLowerCase();
        const muscleGroup: MuscleGroup = WGER_CATEGORY_MAP[rawCategory] ?? 'Core';

        const rawEquipment = (item.equipment?.[0]?.name ?? 'bodyweight').toLowerCase();
        const equipment: EquipmentType = WGER_EQUIPMENT_MAP[rawEquipment] ?? 'Bodyweight';

        const mediaUrl = item.images?.[0]?.image ?? null;
        const instructions = english.description ? stripHtml(english.description) : '';

        return {
          externalApiId: `wger-${item.id}`,
          name: english.name.trim(),
          nameSo: null,
          muscleGroup,
          equipment,
          mediaUrl,
          instructions,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (normalized.length > 0) {
      const ops = normalized.map((item) => ({
        updateOne: {
          filter: { externalApiId: item.externalApiId },
          update: {
            $set: {
              name: item.name,
              muscleGroup: item.muscleGroup,
              equipment: item.equipment,
              mediaUrl: item.mediaUrl,
              instructions: item.instructions,
            },
            $setOnInsert: {
              externalApiId: item.externalApiId,
              nameSo: null,
              isCustom: false,
              createdBy: null,
            },
          },
          upsert: true,
        },
      }));

      await Exercise.bulkWrite(ops, { ordered: false });
      return { source: 'wger', syncedCount: normalized.length };
    }
  } catch {
    // Graceful offline/network fallback handled below
  } finally {
    clearTimeout(timeout);
  }

  const count = await ensureFallbackExercises();
  return { source: 'fallback', syncedCount: count };
};

export interface ExerciseQueryInput {
  q?: string;
  muscleGroup?: MuscleGroup;
  equipment?: EquipmentType;
  sync?: boolean;
  page?: number;
  limit?: number;
}

export const listExercises = async (
  userId: Types.ObjectId,
  query: ExerciseQueryInput,
) => {
  const systemCount = await Exercise.countDocuments({ isCustom: false });
  if (systemCount === 0 || query.sync) {
    await syncExternalExercises();
    if ((await Exercise.countDocuments({ isCustom: false })) === 0) {
      await ensureFallbackExercises();
    }
  }

  const filter: Record<string, unknown> = {
    $or: [{ isCustom: false }, { createdBy: userId }],
  };

  if (query.muscleGroup && MUSCLE_GROUPS.includes(query.muscleGroup)) {
    filter.muscleGroup = query.muscleGroup;
  }

  if (query.equipment && EQUIPMENT_TYPES.includes(query.equipment)) {
    filter.equipment = query.equipment;
  }

  if (query.q && query.q.trim().length > 0) {
    const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$and = [{ $or: [{ name: regex }, { nameSo: regex }] }];
  }

  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 50));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Exercise.find(filter).sort({ isCustom: -1, name: 1 }).skip(skip).limit(limit),
    Exercise.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getExerciseById = async (exerciseId: string, userId: Types.ObjectId) => {
  if (!Types.ObjectId.isValid(exerciseId)) {
    throw new AppError(400, 'Invalid exercise id');
  }
  const exercise = await Exercise.findOne({
    _id: exerciseId,
    $or: [{ isCustom: false }, { createdBy: userId }],
  });
  if (!exercise) {
    throw new AppError(404, 'Exercise not found');
  }
  return exercise;
};

export interface CreateCustomExerciseInput {
  name: string;
  nameSo?: string | null;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  mediaUrl?: string | null;
  instructions?: string;
}

export const createCustomExercise = async (
  userId: Types.ObjectId,
  input: CreateCustomExerciseInput,
) => {
  const exercise = await Exercise.create({
    externalApiId: null,
    name: input.name.trim(),
    nameSo: input.nameSo?.trim() || null,
    muscleGroup: input.muscleGroup,
    equipment: input.equipment,
    mediaUrl: input.mediaUrl || null,
    instructions: input.instructions ?? '',
    isCustom: true,
    createdBy: userId,
  });

  return exercise;
};
