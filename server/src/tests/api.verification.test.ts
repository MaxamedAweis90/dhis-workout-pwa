import assert from 'node:assert/strict';
import http from 'node:http';
import { AddressInfo } from 'node:net';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { app } from '../app';
import { seedDatabase } from '../seeds/seed';
import { formatDateKey, getDateKeyDaysAgo, getDayOfWeek } from '../services/date.util';

const TEST_DB_NAME = 'dhis_workout_pwa_test';

interface ApiResponse<T = Record<string, unknown>> {
  status: number;
  body: T;
}

const requestJson = async <T = Record<string, unknown>>(
  baseUrl: string,
  path: string,
  options: {
    method?: string;
    token?: string;
    body?: unknown;
  } = {},
): Promise<ApiResponse<T>> => {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const body = (await response.json()) as T;
  return { status: response.status, body };
};

const runTest = async (name: string, fn: () => Promise<void>): Promise<void> => {
  await fn();
  console.log(`  PASS  ${name}`);
};

const main = async (): Promise<void> => {
  let server: http.Server | null = null;
  let passed = 0;

  try {
    await connectDB(TEST_DB_NAME);

    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }

    // Seed twice to verify strict idempotency
    const firstSeed = await seedDatabase();
    const secondSeed = await seedDatabase();
    assert.equal(firstSeed.plansCount, 3, 'Expected 3 pre-planned templates');
    assert.equal(secondSeed.plansCount, firstSeed.plansCount, 'Seed must be idempotent');

    server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    console.log(`\n[dhis-test] Running LiteClient verification suite against ${baseUrl} (${TEST_DB_NAME})\n`);

    let authToken = '';
    let benchExerciseId = '';
    let customExerciseId = '';
    let todayRoutineId = '';
    let workoutLogId = '';
    let expectedCaloriesBurned = 0;

    // 1. Health check
    await runTest('1. GET /api/health returns ok status', async () => {
      const res = await requestJson<{ status: string; service: string }>(
        baseUrl,
        '/api/health',
      );
      assert.equal(res.status, 200);
      assert.deepEqual(res.body, { status: 'ok', service: 'dhis-api' });
    });
    passed += 1;

    // 2. Register, Login, and Protected /api/auth/me
    await runTest('2. Auth register, duplicate rejection, login, and protected /api/auth/me', async () => {
      const email = 'ahmed.dhis@example.com';
      const password = 'StrongPassword123!';

      const regRes = await requestJson<{
        success: boolean;
        data: { token: string; user: Record<string, unknown> };
      }>(baseUrl, '/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Ahmed Hassan',
          email,
          password,
          gender: 'man',
          language: 'en',
        },
      });
      assert.equal(regRes.status, 201);
      assert.equal(regRes.body.success, true);
      assert.ok(regRes.body.data.token.length > 20);
      assert.equal(regRes.body.data.user.email, email);
      assert.equal('passwordHash' in regRes.body.data.user, false);

      const dupRes = await requestJson<{ success: boolean }>(
        baseUrl,
        '/api/auth/register',
        {
          method: 'POST',
          body: { name: 'Ahmed Dup', email, password, gender: 'man' },
        },
      );
      assert.equal(dupRes.status, 409);
      assert.equal(dupRes.body.success, false);

      const badLoginRes = await requestJson<{ success: boolean }>(
        baseUrl,
        '/api/auth/login',
        {
          method: 'POST',
          body: { email, password: 'WrongPassword!' },
        },
      );
      assert.equal(badLoginRes.status, 401);

      const loginRes = await requestJson<{
        success: boolean;
        data: { token: string; user: { email: string } };
      }>(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      assert.equal(loginRes.status, 200);
      assert.equal(loginRes.body.success, true);
      authToken = loginRes.body.data.token;

      const unauthMe = await requestJson<{ success: boolean }>(baseUrl, '/api/auth/me');
      assert.equal(unauthMe.status, 401);

      const meRes = await requestJson<{
        success: boolean;
        data: { user: { email: string; onboardingCompleted: boolean } };
      }>(baseUrl, '/api/auth/me', { token: authToken });
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.user.email, email);
      assert.equal(meRes.body.data.user.onboardingCompleted, false);
    });
    passed += 1;

    // 3. Onboarding completion
    await runTest('3. PATCH /api/users/onboarding saves Somali/man/preplanned and assigns activePlanId', async () => {
      const res = await requestJson<{
        success: boolean;
        data: {
          user: {
            language: string;
            gender: string;
            planMode: string;
            activePlanId: string | null;
            onboardingCompleted: boolean;
          };
        };
      }>(baseUrl, '/api/users/onboarding', {
        method: 'PATCH',
        token: authToken,
        body: {
          language: 'so',
          gender: 'man',
          planMode: 'preplanned',
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.user.language, 'so');
      assert.equal(res.body.data.user.gender, 'man');
      assert.equal(res.body.data.user.planMode, 'preplanned');
      assert.equal(res.body.data.user.onboardingCompleted, true);
      assert.ok(res.body.data.user.activePlanId, 'Expected activePlanId to be assigned');
    });
    passed += 1;

    // 4. Exercise library search/filter & custom exercise creation
    await runTest('4. GET /api/exercises search/filter and POST /api/exercises custom creation', async () => {
      const searchRes = await requestJson<{
        success: boolean;
        data: { items: Array<{ _id: string; name: string; muscleGroup: string; equipment: string }> };
      }>(baseUrl, '/api/exercises?muscleGroup=Chest&equipment=Barbell&q=Bench', {
        token: authToken,
      });
      assert.equal(searchRes.status, 200);
      assert.ok(searchRes.body.data.items.length >= 1);
      assert.equal(searchRes.body.data.items[0].muscleGroup, 'Chest');
      assert.equal(searchRes.body.data.items[0].equipment, 'Barbell');
      benchExerciseId = searchRes.body.data.items[0]._id;

      const custom1 = await requestJson<{
        success: boolean;
        data: { exercise: { _id: string; name: string; isCustom: boolean } };
      }>(baseUrl, '/api/exercises', {
        method: 'POST',
        token: authToken,
        body: {
          name: 'DHIS Weighted Dip',
          nameSo: 'Hoos u Degga Miisaanka',
          muscleGroup: 'Chest',
          equipment: 'Bodyweight',
          instructions: 'Lower slowly on parallel bars and press up cleanly.',
        },
      });
      assert.equal(custom1.status, 201);
      assert.equal(custom1.body.data.exercise.isCustom, true);
      customExerciseId = custom1.body.data.exercise._id;

      // Second custom exercise confirms partial unique index allows multiple null externalApiIds
      const custom2 = await requestJson<{ success: boolean }>(baseUrl, '/api/exercises', {
        method: 'POST',
        token: authToken,
        body: {
          name: 'DHIS Cable Fly',
          muscleGroup: 'Chest',
          equipment: 'Cable',
        },
      });
      assert.equal(custom2.status, 201);

      const verifyCustom = await requestJson<{
        success: boolean;
        data: { items: Array<{ _id: string }> };
      }>(baseUrl, '/api/exercises?q=Weighted%20Dip', { token: authToken });
      assert.equal(verifyCustom.status, 200);
      assert.ok(verifyCustom.body.data.items.some((ex) => ex._id === customExerciseId));
    });
    passed += 1;

    // 5. Pre-planned templates, custom plan creation & GET /api/routines/today
    await runTest('5. Pre-planned templates, custom weekly plan creation, and GET /api/routines/today', async () => {
      const templatesRes = await requestJson<{
        success: boolean;
        data: { plans: Array<{ title: string; isPreplanned: boolean }> };
      }>(baseUrl, '/api/plans/templates', { token: authToken });
      assert.equal(templatesRes.status, 200);
      assert.equal(templatesRes.body.data.plans.length, 3);

      const manTemplatesRes = await requestJson<{
        success: boolean;
        data: { plans: Array<{ targetGender: string }> };
      }>(baseUrl, '/api/plans/templates?gender=man', { token: authToken });
      assert.equal(manTemplatesRes.status, 200);
      assert.ok(
        manTemplatesRes.body.data.plans.every(
          (p) => p.targetGender === 'man' || p.targetGender === 'all',
        ),
      );

      const todayEnum = getDayOfWeek();

      const customPlanRes = await requestJson<{
        success: boolean;
        data: { plan: { _id: string; title: string; weeklySchedule: Record<string, { _id: string } | null> } };
      }>(baseUrl, '/api/plans', {
        method: 'POST',
        token: authToken,
        body: {
          title: 'My Custom Jir-Dhis Split',
          titleSo: 'Qorshahayga Gaarka ah',
          description: 'Focused chest & push custom split',
          daysPerWeek: 3,
          setAsActive: true,
          routines: [
            {
              dayOfWeek: todayEnum,
              title: 'Today Custom Push',
              titleSo: 'Tababarka Maanta',
              estimatedMinutes: 45,
              estimatedCalories: 350,
              exercises: [
                {
                  exerciseId: benchExerciseId,
                  order: 1,
                  targetSets: 3,
                  targetReps: 10,
                  restSeconds: 90,
                },
                {
                  exerciseId: customExerciseId,
                  order: 2,
                  targetSets: 3,
                  targetReps: 12,
                  restSeconds: 60,
                },
              ],
            },
          ],
        },
      });
      assert.equal(customPlanRes.status, 201);
      assert.equal(customPlanRes.body.data.plan.title, 'My Custom Jir-Dhis Split');

      const activePlanRes = await requestJson<{
        success: boolean;
        data: { plan: { _id: string } };
      }>(baseUrl, '/api/plans/active', { token: authToken });
      assert.equal(activePlanRes.status, 200);
      assert.equal(activePlanRes.body.data.plan._id, customPlanRes.body.data.plan._id);

      const todayRes = await requestJson<{
        success: boolean;
        data: {
          dayOfWeek: string;
          isRestDay: boolean;
          routine: { _id: string; title: string; exercises: unknown[] } | null;
        };
      }>(baseUrl, '/api/routines/today', { token: authToken });
      assert.equal(todayRes.status, 200);
      assert.equal(todayRes.body.data.dayOfWeek, todayEnum);
      assert.equal(todayRes.body.data.isRestDay, false);
      assert.ok(todayRes.body.data.routine);
      assert.equal(todayRes.body.data.routine.title, 'Today Custom Push');
      assert.equal(todayRes.body.data.routine.exercises.length, 2);
      todayRoutineId = todayRes.body.data.routine._id;
    });
    passed += 1;

    // 6. Start & Complete workout log + verify volume & calories calculation
    await runTest('6. POST /api/logs/start, PATCH /api/logs/:id/complete volume/calories, and GET /api/logs', async () => {
      const startRes = await requestJson<{
        success: boolean;
        data: { log: { _id: string; status: string; routineTitleSnapshot: string } };
      }>(baseUrl, '/api/logs/start', {
        method: 'POST',
        token: authToken,
        body: { routineId: todayRoutineId },
      });
      assert.equal(startRes.status, 201);
      assert.equal(startRes.body.data.log.status, 'in_progress');
      assert.equal(startRes.body.data.log.routineTitleSnapshot, 'Today Custom Push');
      workoutLogId = startRes.body.data.log._id;

      const todayKey = formatDateKey();
      const completeRes = await requestJson<{
        success: boolean;
        data: {
          log: {
            status: string;
            durationSeconds: number;
            totalVolumeKg: number;
            caloriesBurned: number;
            completedAt: string | null;
          };
          dailyMetric: {
            dateKey: string;
            caloriesBurned: number;
          };
        };
      }>(baseUrl, `/api/logs/${workoutLogId}/complete`, {
        method: 'PATCH',
        token: authToken,
        body: {
          durationSeconds: 2700,
          dateKey: todayKey,
          loggedExercises: [
            {
              exerciseId: benchExerciseId,
              sets: [
                { setNumber: 1, setType: 'normal', weightKg: 80, reps: 10, completed: true },
                { setNumber: 2, setType: 'normal', weightKg: 85, reps: 8, completed: true },
                { setNumber: 3, setType: 'failure', weightKg: 90, reps: 5, completed: false },
              ],
            },
          ],
        },
      });
      assert.equal(completeRes.status, 200);
      assert.equal(completeRes.body.data.log.status, 'completed');
      assert.equal(completeRes.body.data.log.durationSeconds, 2700);
      // 80*10 + 85*8 = 800 + 680 = 1480 (incomplete set excluded)
      assert.equal(completeRes.body.data.log.totalVolumeKg, 1480);
      assert.ok(completeRes.body.data.log.caloriesBurned > 0);
      assert.ok(completeRes.body.data.log.completedAt);
      assert.equal(completeRes.body.data.dailyMetric.dateKey, todayKey);
      assert.equal(
        completeRes.body.data.dailyMetric.caloriesBurned,
        completeRes.body.data.log.caloriesBurned,
      );
      expectedCaloriesBurned = completeRes.body.data.log.caloriesBurned;

      const historyRes = await requestJson<{
        success: boolean;
        data: { items: Array<{ _id: string; totalVolumeKg: number }> };
      }>(baseUrl, '/api/logs', { token: authToken });
      assert.equal(historyRes.status, 200);
      assert.equal(historyRes.body.data.items.length, 1);
      assert.equal(historyRes.body.data.items[0]._id, workoutLogId);
      assert.equal(historyRes.body.data.items[0].totalVolumeKg, 1480);
    });
    passed += 1;

    // 7. Daily gym scale weight logging & daily/monthly progress queries
    await runTest('7. PUT /api/metrics/:dateKey and GET /api/metrics/progress?range=daily|monthly', async () => {
      const twoDaysAgoKey = getDateKeyDaysAgo(2);
      const todayKey = formatDateKey();

      const invalidDateRes = await requestJson<{ success: boolean; errors: unknown[] }>(
        baseUrl,
        '/api/metrics/invalid-date',
        {
          method: 'PUT',
          token: authToken,
          body: { scaleWeightKg: 78 },
        },
      );
      assert.equal(invalidDateRes.status, 400);
      assert.equal(invalidDateRes.body.success, false);
      assert.ok(Array.isArray(invalidDateRes.body.errors));

      const earlierWeightRes = await requestJson<{
        success: boolean;
        data: { metric: { dateKey: string; scaleWeightKg: number } };
      }>(baseUrl, `/api/metrics/${twoDaysAgoKey}`, {
        method: 'PUT',
        token: authToken,
        body: { scaleWeightKg: 78.5, notes: 'Morning gym scale' },
      });
      assert.equal(earlierWeightRes.status, 200);
      assert.equal(earlierWeightRes.body.data.metric.scaleWeightKg, 78.5);

      // Logging today's weight must preserve caloriesBurned incremented from workout completion
      const todayWeightRes = await requestJson<{
        success: boolean;
        data: { metric: { dateKey: string; scaleWeightKg: number; caloriesBurned: number } };
      }>(baseUrl, `/api/metrics/${todayKey}`, {
        method: 'PUT',
        token: authToken,
        body: { scaleWeightKg: 77.8, notes: 'Post-session weigh-in' },
      });
      assert.equal(todayWeightRes.status, 200);
      assert.equal(todayWeightRes.body.data.metric.scaleWeightKg, 77.8);
      assert.equal(todayWeightRes.body.data.metric.caloriesBurned, expectedCaloriesBurned);

      const dailyRes = await requestJson<{
        success: boolean;
        data: {
          range: string;
          summary: {
            totalCaloriesBurned: number;
            latestWeightKg: number;
            weightDeltaKg: number;
            workoutsCompleted: number;
            totalVolumeKg: number;
          };
          series: unknown[];
        };
      }>(baseUrl, '/api/metrics/progress?range=daily', { token: authToken });
      assert.equal(dailyRes.status, 200);
      assert.equal(dailyRes.body.data.range, 'daily');
      assert.equal(dailyRes.body.data.series.length, 7);
      assert.equal(dailyRes.body.data.summary.latestWeightKg, 77.8);
      assert.equal(dailyRes.body.data.summary.weightDeltaKg, -0.7);
      assert.equal(dailyRes.body.data.summary.totalCaloriesBurned, expectedCaloriesBurned);
      assert.equal(dailyRes.body.data.summary.workoutsCompleted, 1);
      assert.equal(dailyRes.body.data.summary.totalVolumeKg, 1480);

      const monthlyRes = await requestJson<{
        success: boolean;
        data: { range: string; series: unknown[] };
      }>(baseUrl, '/api/metrics/progress?range=monthly', { token: authToken });
      assert.equal(monthlyRes.status, 200);
      assert.equal(monthlyRes.body.data.range, 'monthly');
      assert.equal(monthlyRes.body.data.series.length, 30);
    });
    passed += 1;

    console.log(`\n[dhis-test] All ${passed}/7 verification suites passed 100%!\n`);
  } finally {
    if (server) {
      await new Promise<void>((resolve) => server?.close(() => resolve()));
    }
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await disconnectDB();
  }
};

main().catch((error) => {
  console.error('\n[dhis-test] Verification failed:', error);
  process.exit(1);
});
