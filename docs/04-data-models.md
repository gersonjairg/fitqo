# Fitqo — Modelos de Datos

## Amplify Gen 2 Schema

Todos los modelos usan autorizacion por owner (cada usuario solo ve sus datos).

---

## UserProfile

Perfil del usuario con datos fisicos y objetivos.

```typescript
UserProfile: a.model({
  // Datos personales
  name: a.string().required(),
  email: a.string().required(),
  age: a.integer().required(),
  sex: a.enum(['male', 'female']),

  // Datos fisicos
  weight: a.float().required(),          // kg
  height: a.float().required(),          // cm

  // Actividad
  activityLevel: a.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  jobType: a.enum(['office', 'mixed', 'physical']),

  // Objetivo
  goal: a.enum(['deficit', 'maintenance', 'surplus']),
  deficitLevel: a.enum(['light', 'moderate']),   // -300 o -500 kcal
  surplusLevel: a.enum(['light', 'moderate']),   // +300 o +500 kcal

  // Macros calculados (resultado del TDEE)
  targetCalories: a.integer(),
  targetProtein: a.float(),              // gramos
  targetCarbs: a.float(),               // gramos
  targetFat: a.float(),                 // gramos

  // Configuracion
  weeklyReviewInterval: a.integer().default(4),  // cada cuantas semanas revisar
  streakReminderEnabled: a.boolean().default(true),

  // Relaciones
  meals: a.hasMany('Meal', 'userId'),
  workouts: a.hasMany('Workout', 'userId'),
  bodyRecords: a.hasMany('BodyRecord', 'userId'),
  weeklyReviews: a.hasMany('WeeklyReview', 'userId'),
}).authorization(allow => [allow.owner()])
```

---

## Meal

Registro de cada comida con foto y macros.

```typescript
Meal: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  // Foto
  photoKey: a.string(),                  // key en S3
  photoUrl: a.string(),                  // URL temporal

  // Datos de la comida
  mealType: a.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  date: a.date().required(),
  time: a.time(),

  // Alimentos detectados por IA
  detectedFoods: a.json(),               // [{name, grams, calories, protein, carbs, fat}]

  // Macros totales (sumados)
  totalCalories: a.integer(),
  totalProtein: a.float(),
  totalCarbs: a.float(),
  totalFat: a.float(),

  // Correccion del usuario
  wasCorrected: a.boolean().default(false),
  correctedFoods: a.json(),              // si corrigio, los alimentos finales

  // Macros finales (corregidos o estimados)
  finalCalories: a.integer(),
  finalProtein: a.float(),
  finalCarbs: a.float(),
  finalFat: a.float(),
}).authorization(allow => [allow.owner()])
```

---

## Workout

Registro de cada sesion de entrenamiento.

```typescript
Workout: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  date: a.date().required(),
  time: a.time(),

  // Tipo de entreno
  type: a.enum([
    'chest',       // pecho
    'back',        // espalda
    'legs',        // pierna
    'shoulders',   // hombro
    'arms',        // brazos
    'cardio',      // cardio
    'full_body',   // cuerpo completo
    'other'        // otro
  ]),

  // Detalles
  muscleGroups: a.string().array(),      // grupos musculares trabajados
  duration: a.integer(),                  // minutos
  notes: a.string(),                     // notas libres del usuario

  // Intensidad percibida
  intensity: a.enum(['light', 'moderate', 'hard', 'extreme']),
}).authorization(allow => [allow.owner()])
```

---

## BodyRecord

Registro periodico de peso, medidas y fotos corporales.

```typescript
BodyRecord: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  date: a.date().required(),

  // Peso
  weight: a.float().required(),          // kg

  // Medidas (opcionales, en cm)
  chest: a.float(),
  waist: a.float(),
  hips: a.float(),
  armLeft: a.float(),
  armRight: a.float(),
  legLeft: a.float(),
  legRight: a.float(),

  // Fotos (keys en S3)
  photoFront: a.string(),
  photoBack: a.string(),
  photoLeft: a.string(),
  photoRight: a.string(),

  // Notas
  notes: a.string(),
}).authorization(allow => [allow.owner()])
```

---

## WeeklyReview

Revision periodica automatica con recomendacion de ajuste de dieta.

```typescript
WeeklyReview: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  // Periodo evaluado
  weekNumber: a.integer(),
  startDate: a.date().required(),
  endDate: a.date().required(),

  // Metricas del periodo
  avgCalories: a.integer(),              // promedio diario consumido
  avgProtein: a.float(),
  avgCarbs: a.float(),
  avgFat: a.float(),
  adherencePercent: a.float(),           // % de dias que cumplio macros
  workoutCount: a.integer(),             // entrenos en el periodo
  weightStart: a.float(),               // peso al inicio del periodo
  weightEnd: a.float(),                 // peso al final del periodo
  weightChange: a.float(),              // diferencia

  // Recomendacion
  recommendation: a.enum(['maintain', 'reduce', 'increase']),
  newTargetCalories: a.integer(),
  newTargetProtein: a.float(),
  newTargetCarbs: a.float(),
  newTargetFat: a.float(),
  recommendationReason: a.string(),      // explicacion legible

  // Respuesta del usuario
  accepted: a.boolean(),
  acceptedAt: a.datetime(),
}).authorization(allow => [allow.owner()])
```

---

## DailyLog

Resumen diario calculado (cache para dashboard).

```typescript
DailyLog: a.model({
  userId: a.id().required(),
  date: a.date().required(),

  // Macros consumidos en el dia
  totalCalories: a.integer(),
  totalProtein: a.float(),
  totalCarbs: a.float(),
  totalFat: a.float(),

  // Metas del dia
  targetCalories: a.integer(),
  targetProtein: a.float(),
  targetCarbs: a.float(),
  targetFat: a.float(),

  // Estado
  mealsCount: a.integer(),
  didWorkout: a.boolean().default(false),
  macrosOnTarget: a.boolean().default(false),  // dentro del margen +-10%

  // Racha
  currentWorkoutStreak: a.integer().default(0),
  currentNutritionStreak: a.integer().default(0),
  currentCombinedStreak: a.integer().default(0),
}).authorization(allow => [allow.owner()])
```

---

## Streak

Registro historico de rachas (para records y logros).

```typescript
Streak: a.model({
  userId: a.id().required(),

  type: a.enum(['workout', 'nutrition', 'combined']),

  // Racha actual
  currentCount: a.integer().default(0),
  currentStartDate: a.date(),

  // Mejor racha historica
  bestCount: a.integer().default(0),
  bestStartDate: a.date(),
  bestEndDate: a.date(),

  // Hitos alcanzados
  milestones: a.json(),                  // [7, 14, 30, 60, 90] dias alcanzados
}).authorization(allow => [allow.owner()])
```
