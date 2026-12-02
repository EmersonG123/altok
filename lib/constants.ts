// Etiquetas y catálogos copiados de los enums Kotlin originales.
import type {
  AuditActionType,
  Escuela,
  Especialidad,
  EvaluationType,
  ResourceCategory,
  ResourceFormat,
  Seccion,
  YapeStatus,
} from "@prisma/client";

export const ESCUELA: Record<Escuela, { fullName: string; shortName: string }> = {
  EDUCACION_SECUNDARIA: { fullName: "Educación Secundaria", shortName: "Educación Secundaria" },
};

export const SECCION: Record<Seccion, string> = { A: "Sección A", B: "Sección B", C: "Sección C" };

export const ESPECIALIDAD: Record<Especialidad, { label: string; sixthCourse: string }> = {
  INGLES_LENGUA_ESPANOLA: { label: "Inglés y Lengua Española", sixthCourse: "Inglés básico 1" },
  LENGUA_ESPANOLA_LITERATURA: { label: "Lengua Española y Literatura", sixthCourse: "Lingüística general" },
  MATEMATICA_FISICA_INFORMATICA: {
    label: "Matemática, Física e Informática",
    sixthCourse: "Didáctica de la matemática en educación secundaria",
  },
  CIENCIAS_SOCIALES_FILOSOFIA: { label: "Ciencias Sociales y Filosofía", sixthCourse: "Corrientes epistemológicas" },
};

export const EVALUATION_TYPE: Record<EvaluationType, string> = {
  EXAMEN_PARCIAL: "Examen Parcial",
  CONTROL_LECTURA: "Control de Lectura",
  EXPOSICION: "Exposición",
  ENTREGA_PROYECTO: "Entrega de Proyecto",
  PRACTICA_CALIFICADA: "Práctica Calificada",
  OTRAS_ACTIVIDADES: "Otras actividades",
};

export const RESOURCE_CATEGORY: Record<ResourceCategory, string> = {
  APUNTES: "Apuntes",
  EXAMENES: "Exámenes pasados",
  BALOTARIOS: "Balotarios",
  CUESTIONARIOS: "Cuestionarios",
};

export const RESOURCE_FORMAT: Record<ResourceFormat, string> = {
  PDF: "Documento PDF",
  VIDEO: "Video explicativo / Clase grabada",
};

export const YAPE_STATUS: Record<YapeStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobado",
  REJECTED: "Rechazado",
};

export const AUDIT_ACTION: Record<AuditActionType, string> = {
  TASK_CREATED: "Creación de pendiente",
  TASK_EDITED: "Edición de pendiente",
  RESOURCE_UPLOADED: "Subida de recurso",
  PAYMENT_APPROVED: "Pago Yape aprobado",
  PAYMENT_REJECTED: "Pago Yape rechazado",
  REPORT_RESOLVED: "Reporte revisado",
  PASSWORD_CHANGED: "Cambio de contraseña admin",
};

export const ERROR_REASONS = [
  "Fecha u hora incorrecta",
  "Aula o pabellón equivocado",
  "Evaluación reprogramada o suspendida",
  "Indicaciones incompletas",
];

export const UNITS = ["Unidad I", "Unidad II", "Unidad III", "Unidad IV"];

// Serie100Catalog
export const BASE_COURSES = [
  "Filosofía",
  "Comprensión y Producción de Textos",
  "Liderazgo y gestión",
  "Ciencias naturales y medio ambiente",
  "Sociedad y cultura",
];

export const ALL_COURSES = [...BASE_COURSES, ...Object.values(ESPECIALIDAD).map((e) => e.sixthCourse)];

export function coursesFor(especialidad: Especialidad): string[] {
  return [...BASE_COURSES, ESPECIALIDAD[especialidad].sixthCourse];
}

// Pago Yape (datos de la app original)
export const YAPE = {
  titular: "Josie Solu Huarancca Lope",
  numero: "920 576 033",
  monto: "S/ 10.00",
  dias: 30,
};

export const DEMO_RESOURCE_URL = "https://altok.unsch.edu.pe/clase.mp4";
