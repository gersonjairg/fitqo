# Fitqo — Arquitectura Tecnica

## Stack

| Capa | Tecnologia | Justificacion |
|------|-----------|---------------|
| Frontend | Next.js 15 + TypeScript | PWA-friendly, SSR, App Router |
| Estilos | Tailwind CSS + shadcn/ui | Rapido, componentes listos, buen diseno |
| Animaciones | Framer Motion | Transiciones fluidas tipo app nativa |
| Backend | AWS Amplify Gen 2 | Todo integrado: auth, db, storage, hosting |
| Base de datos | DynamoDB (via Amplify) | Rapida, serverless, escala automatica |
| Autenticacion | Amazon Cognito (via Amplify) | Login con email/Google, gratis hasta 50K users |
| Storage | Amazon S3 (via Amplify) | Fotos de comida y progreso corporal |
| Funciones | AWS Lambda (via Amplify) | Backend logic, llamadas a IA |
| IA / Vision | Google Gemini API | Analisis de fotos de comida, tier gratuito generoso |
| PWA | next-pwa / Serwist | Service worker, instalable, offline basico |

## Diagrama de arquitectura

```
┌─────────────────────────────────────────┐
│          Cliente (PWA - Next.js)         │
│                                         │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐  │
│  │ Dashboard│ │ Camara/  │ │ Entreno │  │
│  │ + Rachas │ │ Fotos    │ │ Log     │  │
│  └────┬─────┘ └────┬─────┘ └────┬────┘  │
│       │             │            │       │
└───────┼─────────────┼────────────┼───────┘
        │             │            │
        ▼             ▼            ▼
┌─────────────────────────────────────────┐
│          AWS Amplify Gen 2              │
│                                         │
│  ┌─────────┐  ┌──────────┐  ┌────────┐  │
│  │ Cognito │  │ AppSync  │  │   S3   │  │
│  │ (Auth)  │  │ (GraphQL)│  │(Fotos) │  │
│  └─────────┘  └────┬─────┘  └────────┘  │
│                    │                     │
│               ┌────▼─────┐               │
│               │ DynamoDB │               │
│               │ (Datos)  │               │
│               └──────────┘               │
│                                         │
│  ┌──────────────────────────────────┐    │
│  │      Lambda Functions            │    │
│  │                                  │    │
│  │  ├── analyze-meal (foto → IA)    │    │
│  │  ├── calculate-tdee              │    │
│  │  ├── weekly-review               │    │
│  │  └── generate-share-card         │    │
│  └──────────────────────────────────┘    │
└──────────────────┬──────────────────────┘
                   │
                   ▼
        ┌─────────────────┐
        │  Gemini API     │
        │  (Vision IA)    │
        └─────────────────┘
```

## Servicios AWS y tier gratuito

| Servicio | Uso en Fitqo | Tier gratuito |
|----------|-------------|---------------|
| Amplify Hosting | Deploy de la PWA | 5GB almacenamiento, 15GB transferencia/mes |
| Cognito | Autenticacion de usuarios | 50,000 MAU gratis (siempre) |
| DynamoDB | Datos de usuarios, comidas, entrenos | 25GB storage, 25 WCU/RCU (siempre) |
| S3 | Fotos de comida y progreso | 5GB (12 meses) |
| Lambda | Funciones backend | 1M invocaciones/mes (siempre) |
| AppSync | API GraphQL | 250K queries/mes (12 meses) |
| CloudWatch | Logs y monitoreo | 5GB logs (siempre) |

## Estructura del proyecto

```
fitqo/
├── docs/                        # Documentacion y specs
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/              # Paginas de login/registro
│   │   ├── (main)/              # Paginas principales (autenticadas)
│   │   │   ├── dashboard/       # Home + rachas
│   │   │   ├── meals/           # Registro de comidas
│   │   │   ├── workouts/        # Registro de entrenos
│   │   │   ├── progress/        # Tracking corporal
│   │   │   ├── diet/            # Plan de dieta + ajustes
│   │   │   └── profile/         # Perfil y settings
│   │   ├── layout.tsx
│   │   └── page.tsx             # Landing / redirect
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── meals/               # Componentes de comidas
│   │   ├── workouts/            # Componentes de entrenos
│   │   ├── progress/            # Componentes de progreso
│   │   ├── streaks/             # Componentes de rachas
│   │   └── shared/              # Componentes compartidos
│   ├── lib/
│   │   ├── utils/               # Utilidades (calculos TDEE, etc.)
│   │   ├── hooks/               # Custom hooks
│   │   └── types/               # TypeScript types
│   └── styles/
│       └── globals.css
├── amplify/
│   ├── auth/
│   │   └── resource.ts          # Config de Cognito
│   ├── data/
│   │   └── resource.ts          # Schema de DynamoDB
│   ├── storage/
│   │   └── resource.ts          # Config de S3
│   └── functions/
│       ├── analyze-meal/        # Lambda: foto → macros
│       ├── calculate-tdee/      # Lambda: calculo TDEE
│       ├── weekly-review/       # Lambda: revision semanal
│       └── generate-share-card/ # Lambda: imagen para compartir
├── public/
│   ├── manifest.json            # PWA manifest
│   ├── icons/                   # Iconos de la app
│   └── sw.js                    # Service worker
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Consideraciones de rendimiento (app rapida y amigable)

1. **Optimistic updates** — UI responde al instante, sync con backend en background
2. **Image optimization** — next/image para fotos, compresion antes de subir a S3
3. **Skeleton loaders** — mientras carga data, mostrar esqueletos animados
4. **Prefetch** — precarga de paginas que el usuario probablemente visitara
5. **Cache** — service worker para offline basico y carga instantanea
6. **Animaciones** — Framer Motion para transiciones entre pantallas (60fps)
7. **Code splitting** — solo cargar JS de la pagina actual
