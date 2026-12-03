// Las cinco etapas del proyecto, sobre las cinco vértebras lumbares.
// x e y son la posición del borde delantero de cada vértebra en la imagen
// «etapas/columna.webp», de 0 a 1.

export const ETAPAS = [
  {
    vertebra: 'L1',
    x: 0.578,
    y: 0.205,
    nombre: 'Descubrimiento y diagnóstico',
    texto: 'Nos reunimos con su equipo, hacemos el inventario de equipos y formatos, revisamos muestras y volumen, y anotamos procesos, usuarios y roles.',
    fin: 'sabemos qué hay, dónde está y quién lo usa.',
  },
  {
    vertebra: 'L2',
    x: 0.606,
    y: 0.322,
    nombre: 'Diseño funcional y arquitectura',
    texto: 'Definimos módulos, flujos, datos, permisos, almacenamiento y respaldo.',
    fin: 'su equipo valida un prototipo.',
  },
  {
    vertebra: 'L3',
    x: 0.615,
    y: 0.448,
    nombre: 'Desarrollo',
    texto: 'Construimos los módulos priorizados: pantallas, usuarios, seguridad y almacenamiento.',
    fin: 'los módulos de la primera fase funcionan.',
  },
  {
    vertebra: 'L4',
    x: 0.572,
    y: 0.568,
    nombre: 'Migración y pruebas',
    texto: 'Limpiamos los datos, los pasamos por partes y comprobamos que cada estudio llegue completo. Probamos las funciones, la seguridad y la recuperación de una copia.',
    fin: 'los estudios migrados quedan validados.',
  },
  {
    vertebra: 'L5',
    x: 0.505,
    y: 0.693,
    nombre: 'Capacitación y puesta en marcha',
    texto: 'Capacitamos por perfiles, empezamos de forma gradual y acompañamos: vigilamos, corregimos y ajustamos.',
    fin: 'su equipo trabaja con el sistema todos los días.',
  },
];
