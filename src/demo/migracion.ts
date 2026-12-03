// Revisión de una planilla de pacientes: qué está mal, qué se arregla solo y qué necesita a una persona.
import { PLANILLA, type FilaPlanilla, type Paciente } from './datos';
import { plano } from './util';

export type Campo = 'nombre' | 'documento' | 'nacimiento' | 'telefono';
export interface Fila extends FilaPlanilla {
  suerte: 'pendiente' | 'importada' | 'unida' | 'descartada';
  /** Lo que se encontró y lo que se hizo, en orden. */
  historia: string[];
}
export interface Problema {
  campo: Campo;
  texto: string;
  /** Impide importar la fila hasta resolverse. */
  impide: boolean;
  /** Valor corregido, cuando el arreglo no admite dudas. */
  arreglo?: string;
  /** La fila repite a otra fila (número) o a un paciente registrado (su identificador). */
  repite?: number | string;
}

export const filasIniciales = (): Fila[] => PLANILLA.map((f) => ({ ...f, suerte: 'pendiente', historia: [] }));

const digitos = (s: string) => s.replace(/\D/g, '');
export const documentoLimpio = (s: string): string => (digitos(s) ? `DEMO-${digitos(s)}` : '');
const telefonoLimpio = (s: string): string => digitos(s).replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
export function nombreLimpio(s: string): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t === t.toLowerCase() || t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase()) : t;
}

const MESES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
/** Entiende varias formas de escribir una fecha. Devuelve año-mes-día, o nada si no existe en el calendario. */
export function leerFecha(s: string): string | null {
  let [a, b, c] = plano(s).split(/[-./ ]+/);
  if (!c) return null;
  if (a.length === 4) [a, c] = [c, a];
  const m = MESES.indexOf(b.slice(0, 3)) + 1 || Number(b);
  const anio = Number(c) + (c.length === 2 ? 1900 : 0);
  const d = new Date(anio, m - 1, Number(a));
  if (d.getFullYear() !== anio || d.getMonth() !== m - 1) return null;
  return `${anio}-${String(m).padStart(2, '0')}-${a.padStart(2, '0')}`;
}
export const fechaComun = (iso: string): string => iso.split('-').reverse().join('/');

export function revisar(f: Fila, filas: Fila[], pacientes: Paciente[]): Problema[] {
  const doc = documentoLimpio(f.documento);
  const ficha = pacientes.find((p) => p.documento === doc);
  const gemela = doc ? filas.find((o) => o.fila < f.fila && o.suerte === 'pendiente' && documentoLimpio(o.documento) === doc) : undefined;
  if (ficha) return [{ campo: 'documento', texto: `Ya existe la ficha de ${ficha.nombre}`, impide: true, repite: ficha.id }];
  if (gemela) return [{ campo: 'documento', texto: `Es la misma persona de la fila ${gemela.fila}`, impide: true, repite: gemela.fila }];

  const r: Problema[] = [];
  const formato = (campo: Campo, limpio: string, texto: string) => {
    if (limpio !== f[campo]) r.push({ campo, texto, impide: true, arreglo: limpio });
  };
  formato('nombre', nombreLimpio(f.nombre), 'Nombre escrito distinto');
  if (doc) formato('documento', doc, 'Documento con otro formato');
  else r.push({ campo: 'documento', texto: 'Falta el documento', impide: true });
  const fecha = leerFecha(f.nacimiento);
  if (fecha) formato('nacimiento', fechaComun(fecha), 'Fecha con otro formato');
  else if (f.nacimiento) r.push({ campo: 'nacimiento', texto: 'Esa fecha no existe', impide: true });
  else r.push({ campo: 'nacimiento', texto: 'Sin fecha de nacimiento: queda pendiente en la ficha', impide: false });
  if (f.telefono) formato('telefono', telefonoLimpio(f.telefono), 'Teléfono con otro formato');
  else r.push({ campo: 'telefono', texto: 'Sin teléfono: queda pendiente en la ficha', impide: false });
  return r;
}
