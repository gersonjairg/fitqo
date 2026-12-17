# Fitqo — Task Tracker

## Estado de las tareas

Leyenda: ⬜ Pendiente | 🟡 En progreso | ✅ Completado | ❌ Bloqueado

---

## Fase 0: Planificacion y Specs

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 0.1 | Definir vision del producto | ✅ | docs/01-vision.md |
| 0.2 | Definir features del MVP | ✅ | docs/02-features-mvp.md |
| 0.3 | Definir arquitectura tecnica | ✅ | docs/03-architecture.md |
| 0.4 | Definir modelos de datos | ✅ | docs/04-data-models.md |
| 0.5 | Definir flujos de usuario | ✅ | docs/05-user-flows.md |
| 0.6 | Definir task tracker | ✅ | docs/06-task-tracker.md |

---

## Fase 1: Setup del proyecto

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 1.1 | Crear proyecto Next.js + TypeScript | ⬜ | |
| 1.2 | Configurar Tailwind + shadcn/ui | ⬜ | |
| 1.3 | Configurar PWA (manifest, service worker) | ⬜ | |
| 1.4 | Inicializar Amplify Gen 2 | ⬜ | Requiere cuenta AWS |
| 1.5 | Configurar Auth (Cognito) | ⬜ | |
| 1.6 | Configurar Storage (S3) | ⬜ | |
| 1.7 | Definir schema de datos en Amplify | ⬜ | |
| 1.8 | Deploy inicial en Amplify Hosting | ⬜ | |

---

## Fase 2: Onboarding y Auth (F1)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 2.1 | Pantalla de bienvenida / landing | ⬜ | |
| 2.2 | Login con email + password | ⬜ | |
| 2.3 | Login con Google | ⬜ | |
| 2.4 | Formulario de onboarding (4 pasos) | ⬜ | |
| 2.5 | Logica de calculo TDEE + macros | ⬜ | Formula Mifflin-St Jeor |
| 2.6 | Pantalla de resultado (tu plan diario) | ⬜ | |
| 2.7 | Guardar perfil en DynamoDB | ⬜ | |

---

## Fase 3: Dashboard + Comidas con IA (F2)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 3.1 | Layout principal con bottom tab bar | ⬜ | |
| 3.2 | Dashboard diario (macros del dia) | ⬜ | |
| 3.3 | Componente de captura de foto (camara) | ⬜ | |
| 3.4 | Lambda: analyze-meal (Gemini API) | ⬜ | |
| 3.5 | Pantalla de resultado IA + correccion | ⬜ | |
| 3.6 | Guardar meal en DynamoDB + foto en S3 | ⬜ | |
| 3.7 | Lista de comidas del dia en dashboard | ⬜ | |
| 3.8 | Barras de progreso de macros | ⬜ | |
| 3.9 | Registro manual de comida (sin foto) | ⬜ | |

---

## Fase 4: Registro de entrenos (F3)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 4.1 | Pantalla de registro de entreno | ⬜ | |
| 4.2 | Selector visual de grupo muscular | ⬜ | |
| 4.3 | Campos de duracion, intensidad, notas | ⬜ | |
| 4.4 | Guardar workout en DynamoDB | ⬜ | |
| 4.5 | Calendario mensual de entrenos | ⬜ | |
| 4.6 | Historial de entrenos con filtros | ⬜ | |

---

## Fase 5: Rachas y Streaks (F4)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 5.1 | Logica de calculo de rachas | ⬜ | |
| 5.2 | Componente visual de racha (counter) | ⬜ | |
| 5.3 | Racha de entreno | ⬜ | |
| 5.4 | Racha de nutricion | ⬜ | |
| 5.5 | Racha combinada | ⬜ | |
| 5.6 | Mejor racha historica | ⬜ | |
| 5.7 | Mensajes motivacionales en hitos | ⬜ | |
| 5.8 | Alerta de racha en riesgo | ⬜ | |

---

## Fase 6: Tracking corporal (F5)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 6.1 | Registro de peso | ⬜ | |
| 6.2 | Registro de medidas corporales | ⬜ | |
| 6.3 | Captura de fotos (4 angulos) | ⬜ | |
| 6.4 | Grafica de peso en el tiempo | ⬜ | |
| 6.5 | Grafica de medidas | ⬜ | |
| 6.6 | Comparador de fotos lado a lado | ⬜ | |

---

## Fase 7: Ajuste inteligente de dieta (F6)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 7.1 | Lambda: weekly-review | ⬜ | |
| 7.2 | Logica de recomendacion de ajuste | ⬜ | |
| 7.3 | Pantalla de revision semanal | ⬜ | |
| 7.4 | Aceptar/rechazar nuevo plan | ⬜ | |
| 7.5 | Historial de ajustes | ⬜ | |

---

## Fase 8: Social basico (F7)

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 8.1 | Lambda: generate-share-card | ⬜ | |
| 8.2 | Generar imagen de racha para compartir | ⬜ | |
| 8.3 | Boton de compartir (Web Share API) | ⬜ | |

---

## Fase 9: Polish y lanzamiento

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 9.1 | Animaciones con Framer Motion | ⬜ | Transiciones entre pantallas |
| 9.2 | Skeleton loaders | ⬜ | |
| 9.3 | Optimistic updates | ⬜ | |
| 9.4 | Offline basico (service worker) | ⬜ | |
| 9.5 | Testing general | ⬜ | |
| 9.6 | Performance audit (Lighthouse) | ⬜ | |
| 9.7 | Deploy final | ⬜ | |

---

## Resumen de progreso

| Fase | Total tareas | Completadas | % |
|------|-------------|-------------|---|
| Fase 0: Planificacion | 6 | 6 | 100% |
| Fase 1: Setup | 8 | 0 | 0% |
| Fase 2: Onboarding | 7 | 0 | 0% |
| Fase 3: Dashboard + IA | 9 | 0 | 0% |
| Fase 4: Entrenos | 6 | 0 | 0% |
| Fase 5: Rachas | 8 | 0 | 0% |
| Fase 6: Tracking | 6 | 0 | 0% |
| Fase 7: Ajuste dieta | 5 | 0 | 0% |
| Fase 8: Social | 3 | 0 | 0% |
| Fase 9: Polish | 7 | 0 | 0% |
| **Total** | **65** | **6** | **9%** |
