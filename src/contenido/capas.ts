// Arquitectura conceptual, de lo que se ve a lo que nadie ve. Los dibujos son planos en 260 × 170.
export interface Capa {
  nombre: string;
  texto: string;
  tecnica: string;
  /** Solo si todavía es una opción por estudiar. */
  opcion?: string;
  dibujo: string;
}

const peliculas = (x0: number, y0: number, n: number, m: number, w: number, h: number, g: number) =>
  Array.from({ length: n * m }, (_, k) => `<rect x="${x0 + (k % n) * (w + g)}" y="${y0 + Math.floor(k / n) * (h + g)}" width="${w}" height="${h}" rx="2"/>`).join('');

export const CAPAS: Capa[] = [
  {
    nombre: 'La pantalla',
    texto: 'Lo que usa su equipo todos los días. Se abre en el navegador, sin instalar nada en cada computador.',
    tecnica: 'Aplicación web',
    dibujo:
      '<rect x="16" y="14" width="228" height="142" rx="6"/><path d="M16 36H244M62 36V156M26 52h24M26 66h24M26 80h16M76 98h156M76 112h156M76 126h156M76 140h110"/><circle cx="27" cy="25" r="2.5"/><circle cx="37" cy="25" r="2.5"/><rect x="76" y="50" width="46" height="32" rx="3"/><rect x="131" y="50" width="46" height="32" rx="3"/><rect x="186" y="50" width="46" height="32" rx="3"/>',
  },
  {
    nombre: 'El visor de imágenes',
    texto: 'Abre el estudio en el mismo navegador, con herramientas para acercar, medir y comparar.',
    tecnica: 'Visor web',
    opcion: 'Por evaluar: OHIF Viewer',
    dibujo:
      '<rect x="60" y="12" width="140" height="146" rx="6"/><path d="M130 18v14M130 138v14M66 85h14M180 85h14M130 42v84M130 54c-24-9-42 4-44 28M130 54c24-9 42 4 44 28M130 70c-21-7-36 6-38 26M130 70c21-7 36 6 38 26M130 86c-17-5-30 6-32 22M130 86c17-5 30 6 32 22M220 26v118M22 40h22M22 60h22M22 80h22"/><circle cx="220" cy="70" r="6"/>',
  },
  {
    nombre: 'Las reglas del centro',
    texto: 'Reciben cada solicitud, revisan si la persona tiene permiso y solo entonces responden.',
    tecnica: 'Servidor de aplicación y API',
    dibujo:
      '<rect x="16" y="68" width="50" height="34" rx="4"/><path d="M66 85h30M96 85l26-26 26 26-26 26zM148 85h34M122 59V35h60M122 111v24h60M112 85l7 7 13-14"/><rect x="182" y="68" width="60" height="34" rx="4"/><rect x="182" y="18" width="60" height="34" rx="4"/><rect x="182" y="118" width="60" height="34" rx="4"/>',
  },
  {
    nombre: 'Los datos',
    texto: 'Pacientes, estudios, usuarios e inventario en tablas conectadas entre sí, sin archivos sueltos.',
    tecnica: 'Base de datos relacional',
    opcion: 'Candidata: PostgreSQL',
    dibujo:
      '<rect x="18" y="20" width="96" height="130" rx="4"/><path d="M18 42h96M18 64h96M18 86h96M18 108h96M18 130h96M50 42v108M152 62h92M152 82h92M152 102h92M184 62v70M114 75h19v17h19"/><rect x="152" y="42" width="92" height="90" rx="4"/>',
  },
  {
    nombre: 'Los archivos pesados',
    texto: 'Las imágenes se guardan aparte. La base de datos solo anota dónde está cada una, y por eso no se vuelve lenta.',
    tecnica: 'Almacenamiento de archivos con respaldo',
    dibujo: peliculas(20, 16, 6, 3, 30, 40, 8),
  },
  {
    nombre: 'La entrada de los equipos',
    texto: 'Recibe los estudios de rayos X y ecografía, si los equipos los exportan en un formato compatible como DICOM.',
    tecnica: 'Servidor de imágenes',
    opcion: 'Por evaluar: Orthanc',
    dibujo:
      '<rect x="122" y="22" width="114" height="34" rx="4"/><rect x="122" y="68" width="114" height="34" rx="4"/><rect x="122" y="114" width="114" height="34" rx="4"/><circle cx="138" cy="39" r="3"/><circle cx="138" cy="85" r="3"/><circle cx="138" cy="131" r="3"/><path d="M156 39h64M156 85h64M156 131h64M80 85h26M98 77l8 8-8 8M34 70h24M34 84h24M34 98h14"/><rect x="22" y="50" width="48" height="66" rx="3"/>',
  },
  {
    nombre: 'El registro de actividad',
    texto: 'Anota quién vio, cambió o entregó algo, en un lugar que los usuarios no pueden modificar.',
    tecnica: 'Auditoría',
    dibujo:
      '<path d="M20 34h220M20 60h220M20 86h220M20 112h220M20 138h220M20 24h30M66 24h92M20 50h30M66 50h120M20 76h30M66 76h74M20 102h30M66 102h108M20 128h30M66 128h86"/>',
  },
  {
    nombre: 'Las copias y la vigilancia',
    texto: 'Guardan otra versión en otro lugar y avisan cuando algo se sale de lo normal.',
    tecnica: 'Copias de seguridad y monitoreo',
    dibujo: '<rect x="20" y="44" width="84" height="96" rx="4"/><path d="M36 44V32a4 4 0 0 1 4-4h76a4 4 0 0 1 4 4v88a4 4 0 0 1-4 4h-12M142 92h18l9-34 15 62 12-44 7 16h37"/>',
  },
];

/** El viaje de un estudio: [capa, qué pasa ahí]. */
export const VIAJE: [number, string][] = [
  [5, 'El equipo entrega el estudio.'],
  [4, 'La imagen se guarda aparte, con su respaldo.'],
  [3, 'La base anota de quién es y dónde quedó.'],
  [2, 'Un médico lo pide y se revisa su permiso.'],
  [1, 'El visor lo abre en el navegador.'],
  [6, 'Queda escrito quién lo vio y a qué hora.'],
];
