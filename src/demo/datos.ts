// Datos ficticios de la demostración. Todo se genera a partir de la fecha de hoy,
// con una semilla fija: cada visita ve lo mismo y nada corresponde a personas reales.

import { minuscula, proximoDia, unidades } from './util';

export type Modulo = 'panel' | 'pacientes' | 'estudios' | 'usuarios' | 'inventario' | 'administracion' | 'datos';
export type Perfil = 'administrador' | 'medico' | 'tecnico' | 'recepcion';
export type Modalidad = 'RX' | 'ECO';
export type EstadoEstudio = 'programado' | 'recibido' | 'en-lectura' | 'leido' | 'entregado';
export type Permiso =
  | 'verPacientes'
  | 'registrarPacientes'
  | 'verEstudios'
  | 'recibirEstudios'
  | 'leerEstudios'
  | 'entregar'
  | 'verInventario'
  | 'moverInventario'
  | 'verReportes'
  | 'exportar'
  | 'importar'
  | 'gestionarUsuarios';

export interface Paciente {
  id: string;
  nombre: string;
  documento: string;
  nacimiento: string;
  telefono: string;
  correo: string;
  registrado: number;
  origen: 'recepción' | 'migración';
}
export interface Paso {
  cuando: number;
  quien: string;
  que: string;
}
export interface Estudio {
  id: string;
  paciente: string;
  tipo: TipoEstudio;
  fecha: number;
  sala: string;
  estado: EstadoEstudio;
  medico: string;
  traza: Paso[];
}
export interface Usuario {
  id: string;
  nombre: string;
  perfil: Perfil;
  documento: string;
  activo: boolean;
}
export interface Insumo {
  id: string;
  nombre: string;
  unidad: string;
  existencias: number;
  minimo: number;
}
export interface Movimiento {
  id: string;
  insumo: string;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
  cuando: number;
  quien: string;
}
export interface Suceso {
  id: string;
  cuando: number;
  quien: string;
  texto: string;
  modulo: Modulo;
}

export const TIPOS = {
  'torax-pa': { modalidad: 'RX', nombre: 'Tórax, de frente', razon: 1000 / 1100 },
  mano: { modalidad: 'RX', nombre: 'Mano, de frente', razon: 1000 / 1320 },
  rodilla: { modalidad: 'RX', nombre: 'Rodilla, de frente', razon: 1000 / 1320 },
  lumbar: { modalidad: 'RX', nombre: 'Columna lumbar, de frente', razon: 900 / 1320 },
  pelvis: { modalidad: 'RX', nombre: 'Pelvis, de frente', razon: 1320 / 1060 },
  'eco-abdomen': { modalidad: 'ECO', nombre: 'Abdomen superior', razon: 1.2 },
  'eco-tiroides': { modalidad: 'ECO', nombre: 'Tiroides', razon: 1.2 },
  'eco-hombro': { modalidad: 'ECO', nombre: 'Hombro', razon: 1.2 },
} as const satisfies Record<string, { modalidad: Modalidad; nombre: string; razon: number }>;
export type TipoEstudio = keyof typeof TIPOS;

export const MODALIDADES: Record<Modalidad, string> = { RX: 'Rayos X', ECO: 'Ecografía' };
export const PERFILES: Record<Perfil, string> = { administrador: 'Administrador', medico: 'Médico', tecnico: 'Técnico', recepcion: 'Recepción' };
export const ESTADOS: { id: EstadoEstudio; nombre: string }[] = [
  { id: 'programado', nombre: 'Programado' },
  { id: 'recibido', nombre: 'Por leer' },
  { id: 'en-lectura', nombre: 'En lectura' },
  { id: 'leido', nombre: 'Leído' },
  { id: 'entregado', nombre: 'Entregado' },
];
export const PERMISOS: { id: Permiso; nombre: string }[] = [
  { id: 'verPacientes', nombre: 'Ver pacientes' },
  { id: 'registrarPacientes', nombre: 'Registrar pacientes y programar estudios' },
  { id: 'verEstudios', nombre: 'Ver estudios e imágenes' },
  { id: 'recibirEstudios', nombre: 'Registrar la llegada de estudios' },
  { id: 'leerEstudios', nombre: 'Leer estudios' },
  { id: 'entregar', nombre: 'Entregar estudios al paciente' },
  { id: 'verInventario', nombre: 'Ver el inventario' },
  { id: 'moverInventario', nombre: 'Registrar entradas y salidas' },
  { id: 'verReportes', nombre: 'Ver reportes' },
  { id: 'exportar', nombre: 'Exportar datos' },
  { id: 'importar', nombre: 'Importar planillas' },
  { id: 'gestionarUsuarios', nombre: 'Administrar usuarios y permisos' },
];

const PERMISOS_INICIALES: Record<Perfil, Permiso[]> = {
  // Leer un estudio es un acto médico: el administrador no lo trae por defecto.
  administrador: PERMISOS.map((p) => p.id).filter((p) => p !== 'leerEstudios'),
  medico: ['verPacientes', 'verEstudios', 'leerEstudios'],
  tecnico: ['verPacientes', 'verEstudios', 'recibirEstudios', 'verInventario', 'moverInventario'],
  recepcion: ['verPacientes', 'registrarPacientes', 'verEstudios', 'entregar'],
};

const NOMBRES =
  'Amaranta Belisario Celestina Domitila Eleuterio Fidelia Gaudencio Hortensia Ildefonso Jacinta Leocadia Macario Nicanor Otilia Primitivo Quintina Rómulo Saturnina Teodolinda Ubaldo Venancio Zoraida Anselmo Brígida Casilda Demetrio Edelmira Faustino Griselda Heliodoro Ifigenia Justiniano Librada Melquíades Olegario Remigio'.split(' ');
// Apellidos tomados de árboles y aves de Colombia: se reconocen como inventados.
const APELLIDOS =
  'Arrayán Balso Caracolí Cámbulo Ceiba Guayacán Colibrí Copetón Encenillo Frailejón Gualanday Guadual Laurel Moriche Nazareno Nogal Olivo Páramo Samán Saúco Tagua Tulipán Vainilla Yarumo Yopo Abarco Alcaraván Barranquero Cedrón Cardamomo Turpial Sietecueros Mochuelo Drago Aliso Manzanillo'.split(' ');

const HABITUAL: TipoEstudio[] = ['torax-pa', 'rodilla', 'eco-abdomen', 'torax-pa', 'mano', 'lumbar', 'eco-tiroides', 'torax-pa', 'eco-abdomen', 'rodilla', 'pelvis', 'eco-hombro'];

function semilla(a: number): () => number {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** La hora del programa. La jornada de muestra empieza a las 10:05: nunca va antes. */
export const ahora = (): number => Math.max(Date.now(), hace(0, 10, 5));

/** Fecha de hace `dias` días a una hora fija. */
function hace(dias: number, hora: number, minuto = 0): number {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  d.setHours(hora, minuto, 0, 0);
  return d.getTime();
}

export function datosIniciales() {
  const r = semilla(1895);

  const usuarios: Usuario[] = [
    { id: 'u1', nombre: 'Candelaria Umbría', perfil: 'administrador', documento: 'DEMO-0001', activo: true },
    { id: 'u2', nombre: 'Dra. Eulalia Carreto', perfil: 'medico', documento: 'DEMO-0002', activo: true },
    { id: 'u3', nombre: 'Dr. Casimiro Vendaval', perfil: 'medico', documento: 'DEMO-0003', activo: true },
    { id: 'u4', nombre: 'Evaristo Monteluna', perfil: 'tecnico', documento: 'DEMO-0004', activo: true },
    { id: 'u5', nombre: 'Crispina Vallesol', perfil: 'recepcion', documento: 'DEMO-0005', activo: true },
    { id: 'u6', nombre: 'Dra. Noemia Albariza', perfil: 'medico', documento: 'DEMO-0006', activo: false },
  ];
  const [admin, eulalia, casimiro, tecnico, recepcion] = usuarios.map((u) => u.nombre);

  const pacientes: Paciente[] = Array.from({ length: 144 }, (_, i) => {
    const pila = NOMBRES[i % 36];
    return {
      id: `p${i + 1}`,
      nombre: `${pila} ${APELLIDOS[(i + Math.floor(i / 36) * 7) % 36]}`,
      documento: `DEMO-${1001 + i}`,
      nacimiento: `${1944 + Math.floor(r() * 62)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-${String(1 + Math.floor(r() * 28)).padStart(2, '0')}`,
      telefono: `000 000 ${String(101 + i).padStart(4, '0')}`,
      correo: `${pila.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()}${i + 1}@ejemplo.test`,
      registrado: hace(1, 9),
      origen: 'recepción',
    };
  });

  // Cada paciente repite su tipo de estudio: así casi siempre hay uno anterior para comparar.
  const tipoDe = (i: number): TipoEstudio => HABITUAL[i % HABITUAL.length];
  const estudios: Estudio[] = [];
  let numero = 20480;

  const traza = (fecha: number, estado: EstadoEstudio, medico: string): Paso[] => {
    const m = 60_000;
    const n = ESTADOS.findIndex((x) => x.id === estado);
    return [
      { cuando: Math.min(fecha - 22 * 60 * m, hace(0, 8, 5)), quien: recepcion, que: 'Programó el estudio' },
      { cuando: fecha + 9 * m, quien: tecnico, que: 'Registró la llegada del estudio' },
      { cuando: fecha + 48 * m, quien: medico, que: 'Tomó para leer el estudio' },
      { cuando: fecha + 71 * m, quien: medico, que: 'Terminó de leer el estudio' },
      { cuando: fecha + 130 * m, quien: recepcion, que: 'Entregó al paciente el estudio' },
    ].slice(0, n + 1);
  };
  const agregar = (i: number, fecha: number, estado: EstadoEstudio, medico: string, tipo = tipoDe(i)): void => {
    const sala = TIPOS[tipo].modalidad === 'RX' ? (r() > 0.4 ? 'Sala 1 de rayos X' : 'Sala 2 de rayos X') : 'Consultorio de ecografía';
    estudios.push({ id: `E${numero++}`, paciente: pacientes[i].id, tipo, fecha, sala, estado, medico, traza: traza(fecha, estado, medico) });
  };

  // Los domingos no hay atención.
  const domingo = (dias: number) => new Date(hace(dias, 12)).getDay() === 0;
  for (let i = 131; i >= 0; i--) {
    const d = 120 + i * 6;
    agregar(i, hace(domingo(d) ? d + 1 : d, 8 + (i % 8), 20), 'entregado', i % 2 ? eulalia : casimiro);
  }

  // Cuatro semanas de operación.
  let turno = 13;
  for (let d = 27; d >= 1; d--) {
    if (domingo(d)) continue;
    const cuantos = domingo(d - 1) ? 3 : 5 + Math.floor(r() * 3);
    for (let k = 0; k < cuantos; k++) {
      const x = r();
      const estado: EstadoEstudio = d <= 2 ? (x > 0.7 ? 'recibido' : x > 0.45 ? 'leido' : 'entregado') : d <= 4 && x > 0.8 ? 'leido' : 'entregado';
      turno = (turno + 1) % pacientes.length;
      agregar(turno, hace(d, 7 + Math.floor((k * 8) / cuantos), 10 * Math.floor(r() * 6)), estado, r() > 0.45 ? eulalia : casimiro);
    }
  }

  // Hoy: cada estudio en un punto distinto del proceso.
  const hoy: [number, number, number, EstadoEstudio, string][] = [
    [4, 7, 10, 'entregado', casimiro],
    [3, 7, 40, 'leido', eulalia],
    [0, 8, 15, 'en-lectura', eulalia],
    [9, 8, 50, 'recibido', eulalia],
    [5, 9, 20, 'recibido', casimiro],
    [2, 9, 40, 'recibido', eulalia],
    [10, 11, 10, 'programado', casimiro],
    [6, 14, 30, 'programado', eulalia],
    [11, 15, 20, 'programado', casimiro],
  ];
  for (const [i, h, m, estado, medico] of hoy) {
    // Quien visita por la tarde ve lo pendiente en el próximo día de atención, no a una hora que ya pasó.
    const fecha = hace(0, h, m);
    agregar(i, estado === 'programado' && fecha < ahora() ? proximoDia() + fecha - hace(0, 0) : fecha, estado, medico);
  }
  // Domitila Cámbulo es la paciente del portal: tiene el tórax leído y vuelve en dos días por una ecografía.
  agregar(3, hace(domingo(-2) ? -3 : -2, 8, 30), 'programado', casimiro, 'eco-abdomen');
  // Cada persona quedó registrada cuando se programó su primer estudio.
  for (const p of pacientes) p.registrado = Math.min(p.registrado, ...estudios.filter((s) => s.paciente === p.id).map((s) => s.traza[0].cuando));

  const insumos: Insumo[] = [
    { id: 'i1', nombre: 'Gel conductor para ecografía', unidad: 'frascos', existencias: 14, minimo: 10 },
    { id: 'i2', nombre: 'Papel térmico para ecografía', unidad: 'rollos', existencias: 4, minimo: 6 },
    { id: 'i3', nombre: 'Guantes de nitrilo, talla M', unidad: 'cajas', existencias: 22, minimo: 12 },
    { id: 'i4', nombre: 'Guantes de nitrilo, talla S', unidad: 'cajas', existencias: 7, minimo: 8 },
    { id: 'i5', nombre: 'Batas desechables', unidad: 'unidades', existencias: 64, minimo: 40 },
    { id: 'i6', nombre: 'Sobres para entrega de estudios', unidad: 'unidades', existencias: 180, minimo: 100 },
    { id: 'i7', nombre: 'Toallas de papel', unidad: 'paquetes', existencias: 18, minimo: 10 },
    { id: 'i8', nombre: 'Alcohol antiséptico', unidad: 'litros', existencias: 5, minimo: 4 },
    { id: 'i9', nombre: 'Marcadores de plomo D e I', unidad: 'juegos', existencias: 5, minimo: 2 },
  ];
  const movimientos: Movimiento[] = [
    { id: 'm1', insumo: 'i2', tipo: 'salida', cantidad: 2, motivo: 'Consultorio de ecografía', cuando: hace(0, 7, 5), quien: tecnico },
    { id: 'm2', insumo: 'i3', tipo: 'salida', cantidad: 1, motivo: 'Sala 1 de rayos X', cuando: hace(1, 13, 30), quien: tecnico },
    { id: 'm3', insumo: 'i1', tipo: 'entrada', cantidad: 12, motivo: 'Pedido recibido', cuando: hace(2, 10, 15), quien: admin },
    { id: 'm4', insumo: 'i4', tipo: 'salida', cantidad: 3, motivo: 'Sala 2 de rayos X', cuando: hace(3, 8, 40), quien: tecnico },
    { id: 'm5', insumo: 'i6', tipo: 'entrada', cantidad: 100, motivo: 'Pedido recibido', cuando: hace(5, 11, 0), quien: admin },
  ];

  // La actividad reciente sale de la propia traza de los estudios.
  const actividad: Suceso[] = [
    ...estudios.flatMap((s) => s.traza.filter((t) => t.cuando > hace(1, 13)).map((t, i) => ({ id: `${s.id}-${i}`, cuando: t.cuando, quien: t.quien, texto: `${t.que} ${s.id}`, modulo: 'estudios' as const }))),
    ...movimientos.slice(0, 2).map((m) => ({ id: m.id, cuando: m.cuando, quien: m.quien, texto: `Registró la ${m.tipo} de ${unidades(m.cantidad, insumos.find((x) => x.id === m.insumo)!.unidad)} de ${minuscula(insumos.find((x) => x.id === m.insumo)!.nombre)}`, modulo: 'inventario' as const })),
  ].sort((a, b) => b.cuando - a.cuando);

  return {
    pacientes,
    estudios: estudios.sort((a, b) => b.fecha - a.fecha),
    usuarios,
    insumos,
    movimientos,
    actividad,
    permisos: structuredClone(PERMISOS_INICIALES),
  };
}

/** Planilla de muestra para el módulo de migración, con los errores de siempre. */
export interface FilaPlanilla {
  fila: number;
  nombre: string;
  documento: string;
  nacimiento: string;
  telefono: string;
}
export const PLANILLA: FilaPlanilla[] = [
  { fila: 2, nombre: 'Práxedes Urapán', documento: 'DEMO-2001', nacimiento: '02/11/1988', telefono: '000 000 0201' },
  { fila: 3, nombre: 'PRAXEDES  URAPAN', documento: 'demo 2001', nacimiento: '2 nov 88', telefono: '0000000201' },
  { fila: 4, nombre: 'guayacan fidelia', documento: 'DEMO 1006', nacimiento: '', telefono: '000 000 0106' },
  { fila: 5, nombre: 'eustaquio   roble', documento: 'DEMO-2004', nacimiento: '12-7-1965', telefono: '0000000204' },
  { fila: 6, nombre: 'Simeón Carbonero', documento: 'DEMO-2005', nacimiento: '31/02/1990', telefono: '000 000 0205' },
  { fila: 7, nombre: 'Ticiana Chicalá', documento: '', nacimiento: '1994/1/5', telefono: '000 000 0206' },
  { fila: 8, nombre: 'Wenceslao Mangle', documento: 'DEMO.2007', nacimiento: '1971-09-23', telefono: '0000000207' },
  { fila: 9, nombre: 'Ursulina Eucalipto', documento: 'DEMO-2008', nacimiento: '', telefono: '' },
];
