// Textos de «Hoy» y «El cambio». Las posiciones están en decímetros de la mesa,
// con el origen en el centro y la y hacia arriba (ver herramientas/mesa).

export interface Observacion {
  titulo: string;
  texto: string;
  /** Lo que dice el pie de la placa. */
  equipo: string;
  ancho: [number, number];
  alto: [number, number];
}

export const OBSERVACIONES: Observacion[] = [
  {
    titulo: 'Los estudios están repartidos',
    texto: 'Radiografías y ecografías en varios discos y computadores, cada uno con su propio orden.',
    equipo: 'Disco externo «RX 2019 - 2021»',
    ancho: [1.9, -2.35],
    alto: [-2.75, -1.95],
  },
  {
    titulo: 'Encontrar un estudio anterior toma tiempo',
    texto: 'Hay que recordar en qué equipo quedó, con qué nombre se guardó y de qué paciente era.',
    equipo: 'Disco externo «Ecos»',
    ancho: [-1.8, -2.55],
    alto: [-2.95, -3.75],
  },
  {
    titulo: 'Los archivos pesados frenan los equipos',
    texto: 'El mismo computador que atiende el día a día también guarda años de imágenes.',
    equipo: 'Computador «No apagar»',
    ancho: [4.6, 1.7],
    alto: [1.75, 3.2],
  },
  {
    titulo: 'La información vive en hojas de Excel',
    texto: 'Pacientes, estudios y entregas en archivos separados, sin una vista completa del centro.',
    equipo: 'Portátil con las hojas de cálculo',
    ancho: [0.5, 1.1],
    alto: [-2.3, 2.15],
  },
  {
    titulo: 'El papel no se puede consultar',
    texto: 'En rayos X, de una planilla solo se ve el gancho. Para un sistema pasa lo mismo con lo escrito a mano.',
    equipo: 'Planilla de entrega de estudios',
    ancho: [5.45, -1.75],
    alto: [2.75, -1.45],
  },
  {
    titulo: 'Compartir es entregar una memoria',
    texto: 'No queda registro de quién recibió el estudio ni de qué pasó después con él.',
    equipo: 'Memoria USB',
    ancho: [3.45, -0.9],
    alto: [0.75, 0.35],
  },
  {
    titulo: 'Una copia suelta no es un respaldo',
    texto: 'Dos discos con la misma etiqueta y ninguna certeza de cuál está completo. Si uno falla, no se sabe qué se perdió.',
    equipo: '«RX 2021» y «RX 2021 copia»',
    ancho: [-0.32, -2.65],
    alto: [-0.55, -2.1],
  },
];

/** Áreas del muro, en el mismo orden que las filas del atlas. */
export const AREAS = [
  { nombre: 'Pacientes', texto: 'Una sola ficha por persona, con toda su historia en el centro.' },
  { nombre: 'Estudios', texto: 'Radiografías y ecografías unidas a su paciente y fáciles de encontrar.' },
  { nombre: 'Médicos y personal', texto: 'Cada quien entra con su cuenta y ve lo que le corresponde.' },
  { nombre: 'Inventario', texto: 'Lo que hay, lo que falta y quién hizo cada movimiento.' },
  { nombre: 'Administración', texto: 'La operación completa en un solo tablero.' },
  { nombre: 'Almacenamiento y respaldo', texto: 'Los archivos en un solo lugar y sus copias en otro.' },
];

/** De qué equipos sale cada área: índices de EQUIPOS. */
export const EQUIPOS: { ancho: [number, number]; alto: [number, number] }[] = [
  { ancho: [1.95, -2.35], alto: [-2.75, -1.95] },
  { ancho: [-0.45, -2.0], alto: [-0.35, -1.2] },
  { ancho: [-0.2, -3.3], alto: [-0.75, -3.0] },
  { ancho: [-1.85, -2.6], alto: [-2.95, -3.75] },
  { ancho: [4.6, 1.6], alto: [1.75, 3.2] },
  { ancho: [0.45, 1.35], alto: [-2.3, 2.15] },
  { ancho: [5.35, -2.35], alto: [2.7, -2.05] },
  { ancho: [3.45, -0.86], alto: [0.75, 0.35] },
];
