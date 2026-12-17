# Fitqo — Features del MVP

## F1: Onboarding y Perfil

### Registro
- Login con email o Google
- Datos iniciales: nombre, edad, sexo, peso, estatura
- Nivel de actividad fisica (sedentario, ligero, moderado, activo, muy activo)
- Tipo de trabajo (oficina, mixto, fisico)
- Objetivo: deficit, mantenimiento o superavit

### Calculo automatico
- TDEE (calorias de mantenimiento) usando formula Mifflin-St Jeor
- Ajuste segun objetivo (-300/-500 kcal deficit, +300/+500 superavit)
- Distribucion de macros en gramos (proteina, carbohidratos, grasa)
- El usuario puede ajustar manualmente si lo desea

---

## F2: Foto de comida → Estimacion de macros con IA

### Flujo
1. Usuario toca boton "Registrar comida"
2. Toma foto o selecciona de galeria
3. La IA analiza la imagen y retorna:
   - Alimentos detectados (ej: "arroz blanco, pechuga de pollo, ensalada")
   - Porcion estimada en gramos
   - Calorias
   - Proteina (g)
   - Carbohidratos (g)
   - Grasa (g)
4. El usuario puede **corregir**:
   - Cambiar la porcion (ej: 150g en vez de 100g)
   - Agregar/quitar alimentos detectados
   - Editar macros manualmente
5. Se guarda el registro

### Vista diaria
- Resumen del dia: meta vs consumido
- Barra de progreso por macro (ej: "85g / 150g proteina")
- Lista de comidas registradas con foto miniatura

### Comidas sin foto
- Opcion de registrar comida manualmente (buscar alimento + porcion)
- Base de datos basica de alimentos comunes

---

## F3: Registro de entrenamientos

### Flujo
1. Usuario toca "Registrar entreno"
2. Selecciona tipo: Pecho, Espalda, Pierna, Hombro, Brazo, Cardio, Full Body, Otro
3. Opcionalmente agrega notas (ej: "press banca 80kg x 8")
4. Marca duracion aproximada
5. Se guarda con fecha y hora

### Vista
- Calendario mensual con dias marcados (entreno / descanso)
- Historial de entrenos con filtro por grupo muscular

---

## F4: Rachas y Streaks

### Tipos de rachas
- **Racha de entreno:** dias consecutivos que fue al gym
- **Racha de nutricion:** dias consecutivos que cumplio sus macros (dentro de un margen, ej: +-10%)
- **Racha combinada:** dias que cumplio entreno + nutricion

### Visualizacion
- Contador grande visible en el dashboard: "12 dias seguidos"
- Racha maxima historica
- Semanas completadas (badge semanal)
- Indicador de si hoy ya cumplio o no

### Motivacion
- Mensajes motivacionales al alcanzar hitos (7 dias, 14, 30, 60, 90)
- Alerta si esta a punto de perder la racha ("No pierdas tu racha de 15 dias!")

---

## F5: Tracking corporal

### Registro de peso y medidas
- Peso (kg)
- Medidas opcionales: pecho, cintura, cadera, brazo, pierna
- Frecuencia sugerida: semanal

### Fotos de progreso
- 4 angulos: frente, atras, izquierda, derecha
- Se guardan asociadas a la fecha
- Comparador visual: seleccionar 2 fechas y ver lado a lado

### Estadisticas
- Grafica de peso en el tiempo
- Grafica de medidas en el tiempo
- Tendencia (subiendo, bajando, estable)

---

## F6: Ajuste inteligente de dieta

### Logica
- Cada X semanas (configurable, default 4), la app analiza:
  - Peso registrado vs peso anterior
  - Adherencia a macros (% de dias que cumplio)
  - Tendencia de peso (promedio semanal)
- Genera recomendacion:
  - Si esta en deficit y el peso no baja → reducir calorias 100-200 kcal
  - Si esta en superavit y sube muy rapido → moderar calorias
  - Si cumple bien → mantener
- El usuario decide si acepta la nueva recomendacion o no

### Vista
- Notificacion: "Han pasado 4 semanas. Basado en tu progreso, te recomendamos ajustar a X calorias"
- Historial de ajustes

---

## F7: Social basico

### MVP minimo
- Compartir racha como imagen (para Instagram stories, WhatsApp, etc.)
- Formato: card con logo Fitqo + "Llevo 30 dias sin fallar" + stats basicos

### Fase 2 (futuro)
- Feed de amigos
- Competencia de rachas entre amigos
- Retos grupales

---

## Prioridad de desarrollo

| Prioridad | Feature | Razon |
|-----------|---------|-------|
| 1 | F1: Onboarding + Perfil | Sin esto no hay app |
| 2 | F2: Foto → Macros con IA | Feature diferenciador principal |
| 3 | F3: Registro de entrenos | Core de tracking |
| 4 | F4: Rachas/Streaks | Retencion del usuario |
| 5 | F5: Tracking corporal | Valor agregado fuerte |
| 6 | F6: Ajuste de dieta | Automatizacion inteligente |
| 7 | F7: Social | Nice to have para MVP |
