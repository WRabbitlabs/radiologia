const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-CO', o);
const HORA = f({ hour: 'numeric', minute: '2-digit' });
const CORTA = f({ day: 'numeric', month: 'short' });
const CORTA_ANIO = f({ day: 'numeric', month: 'short', year: 'numeric' });
const LARGA = f({ weekday: 'long', day: 'numeric', month: 'long' });

const limpio = (s: string) => s.replace(/ de /g, ' ').replace(/\./g, '');

export const hora = (ms: number): string => HORA.format(ms);
export const diaLargo = (ms: number): string => LARGA.format(ms);
export const inicioDelDia = (atras = 0): number => {
  const d = new Date();
  d.setDate(d.getDate() - atras);
  return d.setHours(0, 0, 0, 0);
};
/** El próximo día de atención: mañana, o el lunes si mañana es domingo. */
export const proximoDia = (): number => (new Date(inicioDelDia(-1)).getDay() ? inicioDelDia(-1) : inicioDelDia(-2));
export function dia(ms: number): string {
  const cerca = [-1, 0, 1].findIndex((atras) => ms >= inicioDelDia(atras) && ms < inicioDelDia(atras - 1));
  if (cerca >= 0) return ['Mañana', 'Hoy', 'Ayer'][cerca];
  return limpio((new Date(ms).getFullYear() === new Date().getFullYear() ? CORTA : CORTA_ANIO).format(ms));
}
export const cuando = (ms: number): string => `${dia(ms).toLowerCase()}, ${hora(ms)}`;

export function edad(nacimiento: string): string {
  if (!nacimiento) return 'Sin dato';
  const [a, m, d] = nacimiento.split('-').map(Number);
  const hoy = new Date();
  const n = hoy.getFullYear() - a - (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d) ? 1 : 0);
  return `${n} ${n === 1 ? 'año' : 'años'}`;
}

/** Texto sin tildes, sin mayúsculas y sin espacios de más, para comparar y buscar. */
export const plano = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const cuenta = (n: number, uno: string, varios: string): string => `${n.toLocaleString('es-CO')} ${n === 1 ? uno : varios}`;

/** Descarga un archivo CSV que Excel abre con tildes correctas. */
export function descargarCsv(nombre: string, filas: (string | number)[][]): void {
  const celda = (v: string | number) => {
    const t = String(v);
    return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const url = URL.createObjectURL(new Blob(['﻿' + filas.map((x) => x.map(celda).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** «3 cajas», «1 caja». Las unidades se guardan en plural. */
export const unidades = (n: number, unidad: string): string => `${n.toLocaleString('es-CO')} ${n === 1 ? unidad.replace(/(d)es$|s$/, '$1') : unidad}`;
export const minuscula = (s: string): string => s[0].toLowerCase() + s.slice(1);
