/* ============================================================
   NavegaSalud MX — capa de datos (prototipo)
   Cobertura actual: hospitales públicos generales de Nuevo León.
   Los registros se alimentan del "Formulario de Información Pública
   del Hospital". Mientras una unidad no responde, los campos
   operativos quedan como "pendiente de confirmación".
   ============================================================ */

/* Catálogos tomados del formulario oficial */
const FORM_INSTITUCIONES = ["IMSS", "ISSSTE", "SSA", "UANL", "SEDENA", "PEMEX", "Municipal", "Estatal", "Cruz Roja", "CIJ"];
const FORM_NIVELES = ["1er nivel", "2do nivel", "3er nivel", "Alta especialidad", "Materno-infantil", "Psiquiátrico"];
const FORM_SERVICIOS = ["UCI", "UCIN", "Quirófanos", "Laboratorios", "Banco de sangre", "Hemodiálisis", "Diálisis peritoneal", "Quimioterapia", "Radioterapia", "Farmacia", "Telemedicina"];
const FORM_IMAGEN = ["Rayos X", "Ultrasonido", "Tomografía (TAC)", "Resonancia (RMI)", "Mamografía", "Medicina nuclear"];

/* Color de pin / etiqueta por institución */
const INST_META = {
  "IMSS":     { color: "#0a6b3b", pop: "Derechohabientes (urgencias abiertas a todos)", costo: "Gratuito para derechohabientes" },
  "ISSSTE":   { color: "#1f5fa8", pop: "Derechohabientes (urgencias abiertas a todos)", costo: "Gratuito para derechohabientes" },
  "SSA":      { color: "#611232", pop: "Público general", costo: "Cuota de recuperación" },
  "UANL":     { color: "#0e4a3c", pop: "Público general", costo: "Cuota de recuperación" },
  "SEDENA":   { color: "#3a4d2b", pop: "Derechohabientes militares (urgencias abiertas a todos)", costo: "Gratuito para derechohabientes" },
  "PEMEX":    { color: "#0c5c4a", pop: "Derechohabientes PEMEX (urgencias abiertas a todos)", costo: "Gratuito para derechohabientes" },
  "Municipal":{ color: "#8a6d2f", pop: "Público general", costo: "Gratuito / cuota baja" },
  "Estatal":  { color: "#5a3a6b", pop: "Derechohabientes magisterio", costo: "Según prestación" },
  "CIJ":      { color: "#9d2449", pop: "Público general", costo: "Cuota de recuperación" }
};

/* enfoque = especialidad principal derivable del tipo de unidad (alta confianza)
   estatus = 'pendiente' mientras la unidad no responde el formulario */
const HOSPITALS = [
  { id: 1,  nombre: "Hospital de Cardiología No. 34 (UMAE)",            institucion: "IMSS",     nivel: "Alta especialidad", municipio: "Monterrey",            enfoque: "Cardiología", estatus: "pendiente" },
  { id: 2,  nombre: "Hospital de Especialidades No. 25 (UMAE)",          institucion: "IMSS",     nivel: "Alta especialidad", municipio: "Monterrey",            enfoque: "Especialidades médicas y quirúrgicas", estatus: "pendiente" },
  { id: 3,  nombre: "Hospital de Gineco-Obstetricia No. 23 (UMAE)",      institucion: "IMSS",     nivel: "Materno-infantil",  municipio: "Monterrey",            enfoque: "Ginecología y Obstetricia", estatus: "pendiente" },
  { id: 4,  nombre: "Hospital de Traumatología y Ortopedia No. 21 (UMAE)", institucion: "IMSS",   nivel: "Alta especialidad", municipio: "Monterrey",            enfoque: "Traumatología y Ortopedia", estatus: "pendiente" },
  { id: 5,  nombre: "Hospital de Psiquiatría No. 22",                    institucion: "IMSS",     nivel: "Psiquiátrico",      municipio: "Monterrey",            enfoque: "Psiquiatría", estatus: "pendiente" },
  { id: 6,  nombre: "Hospital General de Zona No. 17",                   institucion: "IMSS",     nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 7,  nombre: "Hospital General de Zona No. 33 Félix U. Gómez",    institucion: "IMSS",     nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 8,  nombre: "Hospital General de Zona c/MF No. 2",              institucion: "IMSS",     nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general y medicina familiar", estatus: "pendiente" },
  { id: 9,  nombre: "Hospital General de Zona No. 67",                   institucion: "IMSS",     nivel: "2do nivel",         municipio: "Apodaca",              enfoque: "Atención general", estatus: "pendiente" },
  { id: 10, nombre: "Hospital General de Zona No. 4 Villa Guadalupe",    institucion: "IMSS",     nivel: "2do nivel",         municipio: "Guadalupe",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 11, nombre: "Hospital General de Zona c/MF No. 6",              institucion: "IMSS",     nivel: "2do nivel",         municipio: "San Nicolás de los Garza", enfoque: "Atención general y medicina familiar", estatus: "pendiente" },
  { id: 12, nombre: "Hospital General de Subzona c/MF No. 12",          institucion: "IMSS",     nivel: "2do nivel",         municipio: "Linares",              enfoque: "Atención general y medicina familiar", estatus: "pendiente" },
  { id: 13, nombre: "Hospital General de Subzona c/MF No. 11",          institucion: "IMSS",     nivel: "2do nivel",         municipio: "Montemorelos",         enfoque: "Atención general y medicina familiar", estatus: "pendiente" },
  { id: 14, nombre: "Hospital General de Subzona c/MF No. 10",          institucion: "IMSS",     nivel: "2do nivel",         municipio: "Sabinas Hidalgo",      enfoque: "Atención general y medicina familiar", estatus: "pendiente" },
  { id: 15, nombre: "Clínica Hospital Constitución",                    institucion: "ISSSTE",   nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 16, nombre: "Hospital Regional / Alta Especialidad Monterrey",  institucion: "ISSSTE",   nivel: "Alta especialidad", municipio: "Monterrey",            enfoque: "Especialidades médicas y quirúrgicas", estatus: "pendiente" },
  { id: 17, nombre: "Hospital General Cadereyta",                       institucion: "PEMEX",    nivel: "2do nivel",         municipio: "Cadereyta Jiménez",    enfoque: "Atención general", estatus: "pendiente" },
  { id: 18, nombre: "Servicios Médicos Municipales de Monterrey",       institucion: "Municipal", nivel: "2do nivel",        municipio: "Monterrey",            enfoque: "Urgencias y atención general", estatus: "pendiente" },
  { id: 19, nombre: "Hospital Municipal Santa Catarina",               institucion: "Municipal", nivel: "2do nivel",        municipio: "Santa Catarina",       enfoque: "Urgencias y atención general", estatus: "pendiente" },
  { id: 20, nombre: "Hospital Militar Regional de Especialidades de Monterrey", institucion: "SEDENA", nivel: "Alta especialidad", municipio: "Monterrey",       enfoque: "Especialidades médicas y quirúrgicas", estatus: "pendiente" },
  { id: 21, nombre: "Hospital de los Maestros S.N.T.E. Sección 50",     institucion: "Estatal",  nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 22, nombre: "Hospital Universitario Dr. José E. González",      institucion: "UANL",     nivel: "3er nivel",         municipio: "Monterrey",            enfoque: "Hospital escuela — múltiples especialidades", estatus: "pendiente" },
  { id: 23, nombre: "Hospital General de Montemorelos",                 institucion: "SSA",      nivel: "2do nivel",         municipio: "Montemorelos",         enfoque: "Atención general", estatus: "pendiente" },
  { id: 24, nombre: "Hospital General de Cerralvo",                     institucion: "SSA",      nivel: "2do nivel",         municipio: "Cerralvo",             enfoque: "Atención general", estatus: "pendiente" },
  { id: 25, nombre: "Hospital General Doctor Arroyo",                   institucion: "SSA",      nivel: "2do nivel",         municipio: "Doctor Arroyo",        enfoque: "Atención general", estatus: "pendiente" },
  { id: 26, nombre: "Hospital General Galeana",                         institucion: "SSA",      nivel: "2do nivel",         municipio: "Galeana",              enfoque: "Atención general", estatus: "pendiente" },
  { id: 27, nombre: "Hospital de Especialidades en Salud Mental",       institucion: "SSA",      nivel: "Psiquiátrico",      municipio: "Monterrey",            enfoque: "Salud mental / Psiquiatría", estatus: "pendiente" },
  { id: 28, nombre: "Hospital Regional Materno Infantil",              institucion: "SSA",      nivel: "Materno-infantil",  municipio: "Guadalupe",            enfoque: "Materno-infantil y pediatría", estatus: "pendiente" },
  { id: 29, nombre: "Hospital General de Juárez",                       institucion: "SSA",      nivel: "2do nivel",         municipio: "Juárez",               enfoque: "Atención general", estatus: "pendiente" },
  { id: 30, nombre: "Hospital General de Linares",                      institucion: "SSA",      nivel: "2do nivel",         municipio: "Linares",              enfoque: "Atención general", estatus: "pendiente" },
  { id: 31, nombre: "Hospital Tierra y Libertad",                       institucion: "SSA",      nivel: "2do nivel",         municipio: "Monterrey",            enfoque: "Atención general", estatus: "pendiente" },
  { id: 32, nombre: "Hospital General de Sabinas Hidalgo",              institucion: "SSA",      nivel: "2do nivel",         municipio: "Sabinas Hidalgo",      enfoque: "Atención general", estatus: "pendiente" },
  { id: 33, nombre: "Hospital Metropolitano Dr. Bernardo Sepúlveda",    institucion: "SSA",      nivel: "2do nivel",         municipio: "San Nicolás de los Garza", enfoque: "Atención general", estatus: "pendiente" },
  { id: 34, nombre: "CIJ — Unidad de Hospitalización Nuevo León",       institucion: "CIJ",      nivel: "Psiquiátrico",      municipio: "Monterrey",            enfoque: "Adicciones", estatus: "pendiente" }
];

/* Lista de municipios presentes, para el filtro */
const MUNICIPIOS = [...new Set(HOSPITALS.map(h => h.municipio))].sort((a, b) => a.localeCompare(b, "es"));

/* Enlace público al formulario (versión /viewform, no el editor) */
const FORM_URL = "https://docs.google.com/forms/d/1fzJJDHDL-rQajmecQSmXX8bwG3F6bt-3TFfYP8zcy-g/viewform";
