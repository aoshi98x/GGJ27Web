// Listado oficial de pregrados de la Universidad Sergio Arboleda (Bogotá)
export const SERGIO_ARBOLEDA_PROGRAMS = [
  // Escuela de Ciencias Exactas e Ingeniería
  "Ciencias de la Computación e Inteligencia Artificial",
  "Ingeniería Electrónica",
  "Ingeniería Industrial",
  "Ingeniería Ambiental",
  "Matemáticas",
  // Escuela de Comunicación e Industrias Digitales
  "Diseño Digital",
  "Comunicación Social y Periodismo Digital",
  "Publicidad Internacional",
  "Tecnología en Publicidad Digital",
  // Escuela de Artes y Creación
  "Música",
  "Teatro Musical",
  // Prime Business School
  "Administración de Empresas y Transformación Digital",
  "Comercio Internacional y Logística Empresarial",
  "Contaduría Pública",
  "Economía",
  "Finanzas, Fintech y Comercio Exterior",
  "Gestión Deportiva",
  "Innovación y Economía de Datos",
  "Marketing Integral y Negocios Globales",
  "Negocios Estratégicos de Moda",
  "Negocios, Emprendimiento e Innovación",
  "Tecnología en Dirección Técnica de Fútbol",
  // Escuela Mayor de Derecho
  "Derecho",
  "Investigación Criminal",
  "Tecnología en Criminalística",
  // Escuela de Humanidades y Ciencias Sociales
  "Filosofía y Humanidades",
  "Historia",
  "Licenciatura en Filosofía y Letras",
  "Política y Relaciones Internacionales",
  "Psicología",
  // Otro
  "Otro programa / Doble titulación"
]

export const OCCUPATION_OPTIONS = [
  { id: 'estudiante', label: 'Estudiante' },
  { id: 'empleado', label: 'Empleado' },
  { id: 'independiente', label: 'Independiente' },
]

export const TECHNICAL_AREAS = [
  { id: 'prog', label: 'Programación / Desarrollo (Unity, Godot, Unreal, Web, etc.)' },
  { id: 'art2d', label: 'Arte 2D / Ilustración / Concept Art / Pixel Art' },
  { id: 'art3d', label: 'Modelado 3D / Animación / Texturizado' },
  { id: 'gamedesign', label: 'Game Design / Diseño de Niveles / Mecánicas' },
  { id: 'audio', label: 'Audio / Música / Efectos de Sonido (SFX)' },
  { id: 'narrative', label: 'Narrativa / Guion / Lore' },
  { id: 'production', label: 'Producción / Gestión de Proyecto / QA Testing' },
]

export const GGJ_OFFICIAL_URL = "https://globalgamejam.org/jam-sites/2027/ggj27-bogota-codevco"
export const GGJ_POLICIES_URL = "https://globalgamejam.org/policies"
export const LEY_1581_URL = "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981"

export const capitalizeFirstOnly = (text) => {
  if (!text) return ''
  const trimmed = text.trim()
  if (!trimmed) return ''
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
}

export const formatFirstUpperRestLowerLive = (rawValue) => {
  if (!rawValue) return ''
  return rawValue.charAt(0).toUpperCase() + rawValue.slice(1).toLowerCase()
}
