// Carga los datos de ejemplo que traía el APK (PlanARepository.seed*). Solo corre si la base está vacía.
import { PrismaClient, type Prisma } from "@prisma/client";

const db = new PrismaClient();
const now = Date.now();
const H = 3_600_000;

/** daysFromNowAt(): día relativo a hoy a una hora fija (hora Perú). */
function daysAt(days: number, hour: number, minute = 0) {
  const lima = new Date(now - 5 * H); // reloj de Lima expresado en UTC
  const d = new Date(Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), lima.getUTCDate() + days, hour + 5, minute));
  return d;
}
const inHours = (h: number) => new Date(now + h * H);
const ago = (h: number) => new Date(now - h * H);

const in14 = inHours(14), in20 = inHours(20), in22 = inHours(22), in42 = inHours(42), in66 = inHours(66);
const in5d = daysAt(5, 15), in8d = daysAt(8, 8), in12d = daysAt(12, 11);
const past2 = daysAt(-2, 16), past5 = daysAt(-5, 10);

const tasks: Prisma.TaskCreateManyInput[] = [
  { id: "t_sec_1", courseName: "Filosofía", seccion: "A", evaluationType: "EXAMEN_PARCIAL", dueAt: in14, classroom: "Pabellón Educación - Aula 204", description: "Evaluación Unidad I y II: Epistemología, corrientes filosóficas contemporáneas y pensamiento crítico en la educación.", publishedAt: ago(6 * 24), auditChangeLabel: "Actualizado: reprogramado en Pabellón Educación - Aula 204", isCriticalUpdateNotified: true },
  { id: "t_sec_2", courseName: "Comprensión y Producción de Textos", seccion: "A", evaluationType: "CONTROL_LECTURA", dueAt: in20, classroom: "Pabellón Bustíos - Aula 102", description: "Control presencial sobre coherencia textual, conectores lógicos y normas APA 7ma edición.", publishedAt: ago(4 * 24) },
  { id: "t_sec_3", courseName: "Liderazgo y gestión", seccion: "A", evaluationType: "EXPOSICION", dueAt: in22, classroom: "Módulo B - Aula 105", description: "Exposición grupal sobre liderazgo pedagógico y gestión de proyectos escolares. Llevar rúbrica impresa.", publishedAt: ago(5 * 24) },
  { id: "t_sec_4", courseName: "Ciencias naturales y medio ambiente", seccion: "A", evaluationType: "ENTREGA_PROYECTO", dueAt: in42, classroom: "Laboratorio Ciencias - 02", description: "Entrega de informe experimental sobre biodiversidad altoandina de Ayacucho y conservación de suelos.", publishedAt: ago(7 * 24), auditChangeLabel: "Actualizado: antes Lab 01, ahora Lab Ciencias 02" },
  { id: "t_sec_5", courseName: "Inglés básico 1", seccion: "A", evaluationType: "PRACTICA_CALIFICADA", dueAt: in66, classroom: "Pabellón Educación - Aula 301", description: "Práctica calificada N° 2: Present simple, present continuous, vocabulario académico y comprensión auditiva.", publishedAt: ago(8 * 24) },
  { id: "t_sec_6", courseName: "Sociedad y cultura", seccion: "A", evaluationType: "OTRAS_ACTIVIDADES", dueAt: in5d, classroom: "Auditorio Educación - UNSCH", description: "Jornada académica sobre interculturalidad, identidad regional ayacuchana y ciudadanía democrática.", publishedAt: ago(10 * 24) },
  { id: "t_sec_esp_ling", courseName: "Lingüística general", seccion: "A", evaluationType: "CONTROL_LECTURA", dueAt: in66, classroom: "Pabellón Bustíos - Aula 203", description: "Análisis saussureano del signo lingüístico, fonología y morfología española.", publishedAt: ago(8 * 24) },
  { id: "t_sec_esp_mat", courseName: "Didáctica de la matemática en educación secundaria", seccion: "A", evaluationType: "ENTREGA_PROYECTO", dueAt: in8d, classroom: "Laboratorio Informática - Pabellón C", description: "Diseño de sesión de aprendizaje usando GeoGebra para funciones cuadráticas en secundaria.", publishedAt: ago(9 * 24) },
  { id: "t_sec_esp_fil", courseName: "Corrientes epistemológicas", seccion: "A", evaluationType: "EXAMEN_PARCIAL", dueAt: in12d, classroom: "Pabellón Educación - Aula 206", description: "Evaluación comparativa entre positivismo lógico, falsacionismo de Popper y paradigmas de Kuhn.", publishedAt: ago(10 * 24) },
  { id: "t_sec_arch_1", courseName: "Comprensión y Producción de Textos", seccion: "A", evaluationType: "PRACTICA_CALIFICADA", dueAt: past2, classroom: "Pabellón Bustíos - Aula 102", description: "Redacción de ensayo breve argumentativo de 250 palabras con tesis explícita.", publishedAt: ago(17 * 24) },
  { id: "t_sec_arch_2", courseName: "Filosofía", seccion: "A", evaluationType: "CONTROL_LECTURA", dueAt: past5, classroom: "Pabellón Educación - Aula 204", description: "Lectura evaluada sobre ética docente y filosofía antigua.", publishedAt: ago(21 * 24) },
  { id: "t_secb_1", courseName: "Filosofía", seccion: "B", evaluationType: "EXAMEN_PARCIAL", dueAt: in14, classroom: "Pabellón Educación - Aula 208", description: "Examen parcial de epistemología y lógica filosófica. Ingreso puntual 07:45 a.m.", publishedAt: ago(4 * 24) },
  { id: "t_secb_2", courseName: "Ciencias naturales y medio ambiente", seccion: "B", evaluationType: "EXPOSICION", dueAt: in42, classroom: "Laboratorio Ciencias - 01", description: "Presentación de maqueta de ecosistemas y ciclo hidrológico.", publishedAt: ago(6 * 24) },
  { id: "t_secb_3", courseName: "Inglés básico 1", seccion: "B", evaluationType: "CONTROL_LECTURA", dueAt: in8d, classroom: "Pabellón Educación - Aula 304", description: "Reading comprehension: Everyday routines and university life.", publishedAt: ago(8 * 24) },
  { id: "t_secb_4", courseName: "Lingüística general", seccion: "B", evaluationType: "PRACTICA_CALIFICADA", dueAt: in5d, classroom: "Pabellón Bustíos - Aula 205", description: "Práctica de transcripción fonética y clasificación de morfemas.", publishedAt: ago(7 * 24) },
  { id: "t_secc_1", courseName: "Sociedad y cultura", seccion: "C", evaluationType: "CONTROL_LECTURA", dueAt: in20, classroom: "Pabellón Educación - Aula 109", description: "Control de lectura sobre identidad cultural ayacuchana y educación intercultural bilingüe.", publishedAt: ago(4 * 24) },
  { id: "t_secc_2", courseName: "Liderazgo y gestión", seccion: "C", evaluationType: "ENTREGA_PROYECTO", dueAt: in66, classroom: "Módulo B - Aula 108", description: "Presentación de plan de tutoría escolar y trabajo colaborativo.", publishedAt: ago(7 * 24) },
  { id: "t_secc_3", courseName: "Comprensión y Producción de Textos", seccion: "C", evaluationType: "PRACTICA_CALIFICADA", dueAt: in12d, classroom: "Pabellón Bustíos - Aula 110", description: "Análisis macroestructural y superestructural de textos expositivos.", publishedAt: ago(9 * 24) },
  { id: "t_secc_4", courseName: "Didáctica de la matemática en educación secundaria", seccion: "C", evaluationType: "OTRAS_ACTIVIDADES", dueAt: in5d, classroom: "Pabellón Educación - Aula 212", description: "Taller demostrativo de resolución de problemas matemáticos con enfoque por competencias.", publishedAt: ago(8 * 24) },
  { id: "t_secc_5", courseName: "Corrientes epistemológicas", seccion: "C", evaluationType: "EXPOSICION", dueAt: in8d, classroom: "Pabellón Educación - Aula 109", description: "Mesa expositiva sobre epistemología latinoamericana y teoría crítica.", publishedAt: ago(9 * 24) },
];

const resources: Prisma.ResourceCreateManyInput[] = [
  { id: "res_1", title: "Resumen Maestro: Epistemología y Corrientes Filosóficas", courseName: "Filosofía", unitLabel: "Unidad I", category: "APUNTES", format: "PDF", authorLabel: "Equipo AltoK - UNSCH · PDF", pagesCount: 3, fileName: "filosofia_epistemologia_u1.pdf",
    page1Content: "1. RAMAS FUNDAMENTALES DE LA FILOSOFÍA (SERIE 100)\n• Gnoseología: Estudia el origen, esencia y posibilidad del conocimiento humano.\n• Epistemología: Analiza la estructura, validez y método de la ciencia.\n• Axiología: Reflexiona sobre la naturaleza de los valores y juicios valorativos.\n• Ética: Fundamento racional de la moral y la conducta humana.\n\n2. CORRIENTES CLÁSICAS SOBRE EL ORIGEN DEL CONOCIMIENTO\n• Racionalismo (Descartes): La razón es la fuente principal; ideas innatas.\n• Empirismo (Locke, Hume): Todo conocimiento proviene de la experiencia sensible.\n• Criticismo (Kant): Síntesis entre sensibilidad (experiencia) y entendimiento (categorías a priori).",
    lockedPages: ["3. CUADRO COMPARATIVO PARA EL EXAMEN PARCIAL\n• Positivismo (Comte): Ley de los tres estadios (teológico, metafísico y positivo).\n• Falsacionismo (Popper): Una teoría es científica si es refutable empíricamente.\n• Paradigmas (Kuhn): Ciencia normal, anomalías y revoluciones científicas.", "4. PREGUNTAS FRECUENTES DE PARCIAL UNSCH\n✓ Diferencia entre conocimiento vulgar, científico y filosófico.\n✓ Características del saber filosófico: totalizador, radical, crítico y problemático."] },
  { id: "res_vid_1", title: "Video Clase: Conectores Lógicos y Normas APA 7 en 18 min", courseName: "Comprensión y Producción de Textos", unitLabel: "Unidad I", category: "APUNTES", format: "VIDEO", authorLabel: "Docencia AltoK - UNSCH · Video", pagesCount: 2, url: "https://altok.unsch.edu.pe/videos/redaccion_apa7_u1.mp4", fileName: "redaccion_apa7_u1.mp4", videoDuration: "18:45",
    page1Content: "VIDEO EXPLICATIVO — COMPRENSIÓN Y PRODUCCIÓN DE TEXTOS\nDuración total: 18:45 · Nivel: Serie 100 Educación Secundaria\n\n• 00:00 - Tipos de conectores lógicos más evaluados en parciales UNSCH.\n• 06:15 - Uso práctico de citas cortas (<40 palabras) y en bloque.\n• 12:30 - Resolución en vivo de 5 preguntas tipo examen.",
    lockedPages: ["MATERIAL DE APOYO DE LA CLASE GRABADA\n• Lista de verificación para revisar la coherencia y cohesión antes de entregar tu ensayo.\n• Plantilla de referencias bibliográficas APA 7 para libros, tesis y artículos de revista."] },
  { id: "res_2", title: "Balotario Oficial: Coherencia Textual y Normas APA 7", courseName: "Comprensión y Producción de Textos", unitLabel: "Unidad I", category: "BALOTARIOS", format: "PDF", authorLabel: "Equipo AltoK - UNSCH · PDF", pagesCount: 3, fileName: "redaccion_apa7_balotario.pdf",
    page1Content: "BALOTARIO DE CONTROL DE LECTURA — PRODUCCIÓN DE TEXTOS\n\n1. Clasificación de conectores lógicos más evaluados:\n   • Causales: porque, puesto que, ya que, debido a que.\n   • Consecutivos: por lo tanto, en consecuencia, por consiguiente.\n   • Adversativos: sin embargo, no obstante, pero, empero.\n   • Concesivos: aunque, a pesar de que, si bien.\n\n2. Regla de puntuación ante conectores:\n   Si el conector es breve (pero, mas, sino), va coma delante.\n   Si es compuesto (sin embargo, por lo tanto), va entre punto y coma y coma.",
    lockedPages: ["3. CITACIÓN TEXTUAL Y PARAFRASEO EN APA 7MA EDICIÓN\n• Cita corta (< 40 palabras): entre comillas dentro del párrafo. Ej: Según Pérez (2023), \"la redacción académica exige precisión\" (p. 42).\n• Cita en bloque (≥ 40 palabras): párrafo independiente con sangría izquierda de 1.27 cm, sin comillas.\n• Paráfrasis: autor y año obligatorios; página recomendada.", "4. BANCO DE 20 ÍTEMS RESUELTOS\nPregunta tipo: ¿Cómo se cita un libro con tres o más autores desde la primera mención en APA 7?\nRespuesta: Se indica el apellido del primer autor seguido de \"et al.\" y el año. Ej: (Quispe et al., 2025)."] },
  { id: "res_vid_2", title: "Video Repaso: Problemas Resueltos de Filosofía y Epistemología", courseName: "Filosofía", unitLabel: "Unidad II", category: "EXAMENES", format: "VIDEO", authorLabel: "Círculo Serie 100 · Video", pagesCount: 2, fileName: "clase_filosofia_parcial_u2.mp4", videoDuration: "14:20",
    page1Content: "CLASE GRABADA — RESOLUCIÓN DE EXAMEN PARCIAL DE FILOSOFÍA\nDuración total: 14:20 · Nivel: Serie 100\n\n• 00:00 - Repaso rápido de Racionalismo vs. Empirismo.\n• 05:10 - Análisis de preguntas reales de exámenes anteriores.\n• 10:00 - Trucos para descartar distractores en preguntas de opción múltiple.",
    lockedPages: ["ESQUEMA DE RESPUESTAS COMENTADAS DEL VIDEO\n• Pregunta 1: Criticismo kantiano y juicios sintéticos a priori.\n• Pregunta 2: Demarcación científica según Karl Popper."] },
  { id: "res_3", title: "Guía de Liderazgo Pedagógico y Gestión Escolar", courseName: "Liderazgo y gestión", unitLabel: "Unidad II", category: "APUNTES", format: "PDF", authorLabel: "Círculo Educación Secundaria · PDF", pagesCount: 2, fileName: "liderazgo_gestion_u2.pdf",
    page1Content: "LIDERAZGO Y GESTIÓN EDUCATIVA (SERIE 100)\n\n1. Estilos de liderazgo en el aula:\n   • Transformacional: Inspira propósito compartido, innovación y desarrollo profesional.\n   • Distribuido: Promueve la corresponsabilidad entre docentes, estudiantes y comunidad.\n   • Transaccional: Basado en metas operativas, seguimiento y retroalimentación clara.",
    lockedPages: ["2. DIMENSIONES DE LA GESTIÓN ESCOLAR (MINEDU)\n• Gestión institucional, pedagógica, administrativa y comunitaria.\n• Instrumentos clave: PEI (Proyecto Educativo Institucional), PAT (Plan Anual de Trabajo) y RI (Reglamento Interno)."] },
  { id: "res_4", title: "Examen Parcial Resuelto: Ecosistemas y Medio Ambiente", courseName: "Ciencias naturales y medio ambiente", unitLabel: "Unidad II", category: "EXAMENES", format: "PDF", authorLabel: "Banco Histórico UNSCH · PDF", pagesCount: 3, fileName: "examen_ciencias_naturales_2025.pdf",
    page1Content: "UNIVERSIDAD NACIONAL DE SAN CRISTÓBAL DE HUAMANGA\nEXAMEN PARCIAL — CIENCIAS NATURALES Y MEDIO AMBIENTE\n\nPregunta 1 (4 pts):\nDiferencie los factores bióticos de los abióticos en un ecosistema altoandino (puna de Ayacucho).\nResolución:\n• Bióticos: Ichu, queñua, vicuña, vizcacha, microorganismos descomponedores.\n• Abióticos: Radiación solar intensa, baja presión atmosférica, heladas nocturnas, pH del suelo.",
    lockedPages: ["Pregunta 2 (6 pts) — Ciclos Biogeoquímicos:\nExplique el papel de las bacterias nitrificantes en el ciclo del nitrógeno y la importancia de la conservación de humedales altoandinos (bofedales).", "Pregunta 3 (5 pts) — Huella Ecológica y Cambio Climático:\nEstrategias escolares de mitigación y manejo de residuos sólidos (las 3R y compostaje)."] },
  { id: "res_5", title: "Cuestionario Resuelto: Present Simple & Continuous", courseName: "Inglés básico 1", unitLabel: "Unidad I", category: "CUESTIONARIOS", format: "PDF", authorLabel: "Equipo AltoK - UNSCH · PDF", pagesCount: 2, fileName: "ingles_basico1_quiz.pdf",
    page1Content: "PRACTICE QUIZ — INGLÉS BÁSICO 1 (SERIE 100)\n\n1. Complete with Present Simple:\n   \"She ______ (study) Secondary Education at UNSCH.\"\n   Respuesta: studies (3ra persona singular + cambio de -y a -ies).\n\n2. Choose the correct negative form:\n   \"They ______ (not / have) classes on Sunday.\"\n   Respuesta: don't have / do not have.",
    lockedPages: ["3. PRESENT CONTINUOUS & WH-QUESTIONS (15 EXERCISES)\n• Estructura afirmativa: Subject + am/is/are + verb-ing.\n• Señales de tiempo: now, right now, at the moment, today.\n• Incluye clave de respuestas y glosario de verbos irregulares básicos."] },
  { id: "res_6", title: "Balotario: Interculturalidad e Historia Regional de Ayacucho", courseName: "Sociedad y cultura", unitLabel: "Unidad II", category: "BALOTARIOS", format: "PDF", authorLabel: "Equipo AltoK - UNSCH · PDF", pagesCount: 2, fileName: "sociedad_cultura_balotario.pdf",
    page1Content: "SOCIEDAD Y CULTURA — SÍNTESIS PARA EXAMEN PARCIAL\n\n1. Conceptos esenciales:\n   • Multiculturalidad: Coexistencia de diversas culturas en un mismo territorio.\n   • Interculturalidad: Diálogo horizontal, respeto mutuo y enriquecimiento entre culturas sin jerarquías.\n2. Proceso histórico regional:\n   Cultura Wari como primer imperio andino (horizonte medio) con centro urbano en Huamanga.",
    lockedPages: ["3. CIUDADANÍA, DEMOCRACIA Y PATRIMONIO CULTURAL\n• Patrimonio material e inmaterial de Ayacucho (retablos, piedra de Huamanga, música andina).\n• Rol de la educación secundaria en la construcción de una ciudadanía inclusiva."] },
  { id: "res_7", title: "Guía de Estudio: Signo Lingüístico, Fonología y Morfología", courseName: "Lingüística general", unitLabel: "Unidad I", category: "APUNTES", format: "PDF", authorLabel: "Especialidad Lengua y Literatura · PDF", pagesCount: 2, fileName: "linguistica_general_u1.pdf",
    page1Content: "LINGÜÍSTICA GENERAL — CONCEPTOS BASE\n• Dicotomías de Ferdinand de Saussure: Lengua vs. Habla, Significante vs. Significado, Sincronía vs. Diacronía.\n• Doble articulación del lenguaje (Martinet): monemas y fonemas.",
    lockedPages: ["EJERCICIOS DE SEGMENTACIÓN MORFOLÓGICA\n• Identificación de lexemas, prefijos, infijos y morfemas flexivos en español."] },
  { id: "res_8", title: "Video Taller: Enfoque de Resolución de Problemas en Secundaria", courseName: "Didáctica de la matemática en educación secundaria", unitLabel: "Unidad I", category: "APUNTES", format: "VIDEO", authorLabel: "Especialidad Matemática e Informática · Video", pagesCount: 2, fileName: "didactica_matematica_polya.mp4", videoDuration: "16:10",
    page1Content: "VIDEO EXPLICATIVO — DIDÁCTICA DE LA MATEMÁTICA\nDuración: 16:10 · Fases de George Pólya aplicadas al aula secundaria.\n• Comprensión del problema, diseño de estrategia, ejecución y reflexión.",
    lockedPages: ["SECUENCIA DIDÁCTICA MODELO PARA SECUNDARIA\n• Situación significativa contextualizada en Ayacucho + uso de GeoGebra."] },
  { id: "res_9", title: "Balotario: Corrientes Epistemológicas Contemporáneas", courseName: "Corrientes epistemológicas", unitLabel: "Unidad II", category: "BALOTARIOS", format: "PDF", authorLabel: "Especialidad Ciencias Sociales y Filosofía · PDF", pagesCount: 2, fileName: "corrientes_epistemologicas_u2.pdf",
    page1Content: "CORRIENTES EPISTEMOLÓGICAS — SÍNTESIS UNIDAD II\n• Círculo de Viena (neopositivismo), Karl Popper (racionalismo crítico), Thomas Kuhn (revoluciones científicas) e Imre Lakatos (programas de investigación).",
    lockedPages: ["PREGUNTAS DE ANÁLISIS CRÍTICO RESUELTAS\n• Comparación entre verificación inductiva y falsación deductiva en ciencias sociales."] },
];

async function main() {
  if ((await db.task.count()) > 0) {
    console.log("La base ya tiene datos; no se vuelve a sembrar.");
    return;
  }
  // createdAt escalonado para conservar el orden del catálogo original.
  await db.resource.createMany({ data: resources.map((r, i) => ({ ...r, createdAt: ago(i) })) });
  await db.task.createMany({ data: tasks });

  await db.errorReport.create({
    data: { taskId: "t_sec_5", taskCourse: "Inglés básico 1 (Educación Secundaria - Sección A)", studentEmail: "maria.torres@unsch.edu.pe", reason: "Aula o pabellón equivocado", suggestedCorrection: "El docente indicó Aula 301 en lugar de 201", isResolved: true, createdAt: ago(20) },
  });

  await db.auditLog.createMany({
    data: [
      { actorEmail: "admin.academico@unsch.edu.pe", actionType: "TASK_EDITED", targetTitle: "Filosofía (Sección A)", details: "Actualizado: reprogramado en Pabellón Educación - Aula 204", createdAt: ago(3) },
      { actorEmail: "admin.academico@unsch.edu.pe", actionType: "TASK_EDITED", targetTitle: "Ciencias naturales y medio ambiente (Sección A)", details: "Actualizado: antes Lab 01, ahora Lab Ciencias 02", createdAt: ago(19) },
    ],
  });
  console.log(`Sembrado: ${tasks.length} pendientes, ${resources.length} recursos.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
