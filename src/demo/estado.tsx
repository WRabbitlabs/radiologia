import { createContext } from 'preact';
import { useContext, useRef, useState } from 'preact/hooks';
import { ahora, datosIniciales, type Modulo, type Perfil, type Permiso, type Usuario } from './datos';
import { filasIniciales, type Fila } from './migracion';

export const MODULOS: { id: Modulo; nombre: string; permiso?: Permiso }[] = [
  { id: 'panel', nombre: 'Panel' },
  { id: 'pacientes', nombre: 'Pacientes', permiso: 'verPacientes' },
  { id: 'estudios', nombre: 'Estudios', permiso: 'verEstudios' },
  { id: 'inventario', nombre: 'Inventario', permiso: 'verInventario' },
  { id: 'usuarios', nombre: 'Médicos y usuarios', permiso: 'gestionarUsuarios' },
  { id: 'administracion', nombre: 'Administración', permiso: 'verReportes' },
  { id: 'datos', nombre: 'Bases de datos', permiso: 'importar' },
];

export interface Ruta {
  modulo: Modulo;
  id: string | null;
}

const inicial = () => ({
  ...datosIniciales(),
  perfil: 'administrador' as Perfil,
  ruta: { modulo: 'panel', id: null } as Ruta,
  previas: [] as Ruta[],
  filas: filasIniciales() as Fila[],
  /** Último aviso al usuario; `n` cambia para que se vuelva a anunciar. */
  dicho: { n: 0, texto: '' },
  version: 0,
});
export type Estado = ReturnType<typeof inicial>;

export function useCrearDemo(base: string) {
  const [e, poner] = useState(inicial);
  const memoria = useRef(new Map<string, unknown>()).current;
  const alguien = (p: Perfil): Usuario | undefined => e.usuarios.find((u) => u.perfil === p && u.activo);
  const yo = alguien(e.perfil) ?? e.usuarios[0];
  const puede = (p: Permiso, perfil: Perfil = e.perfil) => e.permisos[perfil].includes(p);
  const abierto = (m: Modulo, perfil: Perfil = e.perfil) => {
    const permiso = MODULOS.find((x) => x.id === m)?.permiso;
    return !permiso || puede(permiso, perfil);
  };

  return {
    e,
    base,
    memoria,
    yo,
    puede,
    abierto,
    /** Quien entra con ese perfil, si hay alguien activo. */
    alguien,
    ir: (modulo: Modulo, id: string | null = null) => poner((v) => ({ ...v, ruta: { modulo, id }, previas: id ? [...v.previas, v.ruta].slice(-8) : [] })),
    volver: () => poner((v) => ({ ...v, ruta: v.previas.at(-1) ?? { modulo: v.ruta.modulo, id: null }, previas: v.previas.slice(0, -1) })),
    /** Cambia los datos. Con `texto`, queda anotado quién lo hizo y se confirma en pantalla. */
    cambiar: (parte: (v: Estado) => Partial<Estado>, texto?: string) =>
      poner((v) => {
        const n = { ...v, ...parte(v) };
        if (!texto) return n;
        return {
          ...n,
          actividad: [{ id: `s${v.dicho.n}-${v.version}`, cuando: ahora(), quien: yo.nombre, texto, modulo: v.ruta.modulo }, ...n.actividad],
          dicho: { n: v.dicho.n + 1, texto },
        };
      }),
    /** Cambia de perfil; si el módulo abierto no le corresponde, vuelve al panel. */
    entrarComo: (perfil: Perfil, texto: string, modulo?: Modulo) =>
      poner((v) => ({
        ...v,
        perfil,
        ruta: modulo ? { modulo, id: null } : abierto(v.ruta.modulo, perfil) ? v.ruta : { modulo: 'panel', id: null },
        previas: [],
        dicho: { n: v.dicho.n + 1, texto },
      })),
    reiniciar: () => {
      memoria.clear();
      poner((v) => ({ ...inicial(), version: v.version + 1, dicho: { n: v.dicho.n + 1, texto: 'La demostración volvió al punto de partida' } }));
    },
  };
}

export const Contexto = createContext<ReturnType<typeof useCrearDemo> | null>(null);
export const useDemo = () => useContext(Contexto)!;

/** Estado de una vista que sobrevive al salir de ella y volver (filtros, búsquedas, páginas). */
export function useRecordado<T>(clave: string, primero: T): [T, (v: T) => void] {
  const { memoria } = useDemo();
  const [v, poner] = useState<T>(() => (memoria.has(clave) ? (memoria.get(clave) as T) : primero));
  return [
    v,
    (n) => {
      memoria.set(clave, n);
      poner(() => n);
    },
  ];
}
