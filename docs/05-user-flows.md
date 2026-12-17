# Fitqo — Flujos de Usuario

## Flujo 1: Onboarding (primera vez)

```
[Pantalla bienvenida]
  "Bienvenido a Fitqo"
  [Comenzar]
       │
       ▼
[Login / Registro]
  Email + password  /  Google
       │
       ▼
[Paso 1: Datos basicos]
  Nombre, edad, sexo
  [Siguiente]
       │
       ▼
[Paso 2: Datos fisicos]
  Peso (kg), Estatura (cm)
  [Siguiente]
       │
       ▼
[Paso 3: Actividad]
  Nivel de actividad (selector visual con iconos)
  Tipo de trabajo (oficina / mixto / fisico)
  [Siguiente]
       │
       ▼
[Paso 4: Objetivo]
  ¿Que quieres lograr?
  [Perder grasa]  [Mantener]  [Ganar musculo]
  Si deficit/superavit: ¿Agresivo o moderado?
       │
       ▼
[Pantalla resultado]
  "Tu plan diario:"
  🔥 2,200 kcal
  💪 160g proteina
  🍚 220g carbohidratos
  🥑 73g grasa
  [Comenzar mi journey]
       │
       ▼
[Dashboard principal]
```

---

## Flujo 2: Registrar comida con foto

```
[Dashboard]
  Toca boton "+" o "Registrar comida"
       │
       ▼
[Selector de tipo]
  Desayuno / Almuerzo / Cena / Snack
       │
       ▼
[Camara]
  Tomar foto  /  Seleccionar de galeria
       │
       ▼
[Loading - Analizando...]
  Skeleton + animacion mientras la IA procesa
  (objetivo: < 5 segundos)
       │
       ▼
[Resultado IA]
  Foto arriba
  Lista de alimentos detectados:
  ┌────────────────────────────────────┐
  │ Arroz blanco    150g   195 kcal   │ [editar]
  │ Pechuga pollo   120g   198 kcal   │ [editar]
  │ Ensalada mixta   80g    15 kcal   │ [editar]
  │                                    │
  │ + Agregar alimento                 │
  ├────────────────────────────────────┤
  │ Total: 408 kcal                    │
  │ P: 42g  C: 35g  G: 8g             │
  └────────────────────────────────────┘
  [Confirmar] [Corregir]
       │
       ├── Si confirma ──▶ Se guarda, vuelve al dashboard
       │
       └── Si corrige ──▶ Editar gramos/alimentos
                              │
                              ▼
                         [Guardar correccion]
                              │
                              ▼
                         [Dashboard actualizado]
```

---

## Flujo 3: Registrar comida manual (sin foto)

```
[Dashboard]
  Toca "+" → "Registrar sin foto"
       │
       ▼
[Selector de tipo]
  Desayuno / Almuerzo / Cena / Snack
       │
       ▼
[Buscar alimento]
  Campo de busqueda: "arroz"
  Resultados de base de datos
       │
       ▼
[Seleccionar + porcion]
  Arroz blanco — ¿Cuantos gramos? [150]
  [Agregar otro]  [Listo]
       │
       ▼
[Resumen]
  Total macros
  [Confirmar]
       │
       ▼
[Dashboard actualizado]
```

---

## Flujo 4: Registrar entrenamiento

```
[Dashboard]
  Toca "Registrar entreno"
       │
       ▼
[Tipo de entreno]
  Grid visual con iconos:
  [Pecho] [Espalda] [Pierna] [Hombro]
  [Brazos] [Cardio] [Full Body] [Otro]
       │
       ▼
[Detalles]
  Duracion: [60 min] (slider)
  Intensidad: Suave / Moderado / Fuerte / Extremo
  Notas (opcional): "Press banca 80kg x 8..."
  [Guardar]
       │
       ▼
[Confirmacion con animacion]
  "Entreno registrado! 🔥"
  Racha actualizada: "13 dias seguidos"
  [Ver dashboard]
```

---

## Flujo 5: Ver progreso corporal

```
[Menu → Progreso]
       │
       ▼
[Vista principal]
  Grafica de peso (linea temporal)
  Ultimo registro: 78.5 kg (hace 3 dias)
  [Registrar nuevo peso]  [Ver fotos]  [Ver medidas]
       │
       ├── [Registrar nuevo peso]
       │        │
       │        ▼
       │   Peso: [78.2] kg
       │   Medidas (opcional):
       │     Pecho [   ] Cintura [   ] Cadera [   ]
       │     Brazo izq [   ] Brazo der [   ]
       │   Fotos (opcional):
       │     [Frente] [Atras] [Izquierda] [Derecha]
       │   [Guardar]
       │
       ├── [Ver fotos]
       │        │
       │        ▼
       │   Comparador lado a lado
       │   Fecha 1: [Semana 1 ▼]  Fecha 2: [Semana 8 ▼]
       │   [Foto semana 1]        [Foto semana 8]
       │
       └── [Ver medidas]
                │
                ▼
           Graficas por medida
           Pecho: 95cm → 98cm (+3cm)
           Cintura: 82cm → 79cm (-3cm)
```

---

## Flujo 6: Revision semanal (ajuste de dieta)

```
[Notificacion automatica despues de X semanas]
  "Es hora de revisar tu progreso"
       │
       ▼
[Pantalla de revision]
  Periodo: Semana 1-4

  📊 Resumen:
  - Peso: 82kg → 80.5kg (-1.5kg)
  - Adherencia a macros: 78%
  - Entrenos: 14 de 16 dias planeados

  💡 Recomendacion:
  "Buen progreso! Reducimos 100 kcal para seguir avanzando"

  Nuevos macros sugeridos:
  2,100 kcal | P: 160g | C: 200g | G: 70g

  [Aceptar nuevo plan]  [Mantener actual]
       │
       ▼
  [Dashboard con nuevos macros aplicados]
```

---

## Flujo 7: Dashboard diario

```
[Dashboard - Vista principal]

┌─────────────────────────────────────┐
│  Hola, Gerson          Dia 13 🔥   │
│                                      │
│  ┌─ Calorias ────────────────────┐  │
│  │ 1,450 / 2,200 kcal           │  │
│  │ [████████░░░░░] 66%           │  │
│  └───────────────────────────────┘  │
│                                      │
│  Proteina    85g / 160g  [█████░░]  │
│  Carbos     120g / 220g  [█████░░]  │
│  Grasa       45g / 73g   [█████░░]  │
│                                      │
│  ┌─ Comidas de hoy ─────────────┐  │
│  │ 🌅 Desayuno    380 kcal      │  │
│  │ 🌞 Almuerzo    620 kcal      │  │
│  │ 🍎 Snack       150 kcal      │  │
│  │ + Registrar comida            │  │
│  └───────────────────────────────┘  │
│                                      │
│  ┌─ Entreno ────────────────────┐  │
│  │ ✅ Pecho + Triceps  60 min   │  │
│  │    o                          │  │
│  │ [ Registrar entreno ]         │  │
│  └───────────────────────────────┘  │
│                                      │
│  ┌─ Rachas ─────────────────────┐  │
│  │ 🏋️ Entreno:    13 dias       │  │
│  │ 🥗 Nutricion:   8 dias       │  │
│  │ ⭐ Combinada:   8 dias       │  │
│  └───────────────────────────────┘  │
│                                      │
│  [🏠] [📸] [💪] [📊] [👤]          │
│  Home  Meal  Gym  Stats Profile      │
└─────────────────────────────────────┘
```

---

## Navegacion principal (bottom tab bar)

| Icono | Seccion | Contenido |
|-------|---------|-----------|
| 🏠 | Home | Dashboard diario |
| 📸 | Meal | Registrar comida (abre camara directo) |
| 💪 | Gym | Registro de entrenos + calendario |
| 📊 | Stats | Progreso corporal + graficas |
| 👤 | Profile | Perfil, objetivo, ajustes, compartir |
