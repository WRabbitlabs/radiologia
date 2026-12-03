import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { PERFILES, TIPOS, type Modulo, type Perfil } from './datos';
import { Contexto, MODULOS, useCrearDemo, useDemo } from './estado';
import { Icono, type NombreIcono } from './iconos';
import { plano } from './util';
import Administracion from './vistas/Administracion';
import Datos from './vistas/Datos';
import Estudios from './vistas/Estudios';
import Inventario from './vistas/Inventario';
import Pacientes, { coincide } from './vistas/Pacientes';
import Panel from './vistas/Panel';
import Usuarios from './vistas/Usuarios';
import './demo.css';

const VISTAS = { panel: Panel, pacientes: Pacientes, estudios: Estudios, inventario: Inventario, usuarios: Usuarios, administracion: Administracion, datos: Datos };

const AVISO = 'Entorno demostrativo: toda la información presentada es ficticia y las operaciones no afectan sistemas reales';

/** Los datos dependen de la fecha de quien visita: por eso el programa se arma en el navegador y no al publicar. */
export default function Demo({ base }: { base: string }) {
  const [montada, montar] = useState(false);
  useEffect(() => montar(true), []);
  return (
    <section class="dm" aria-label="Demostración del programa" data-prueba="demo">
      {montada ? (
        <Programa base={base} />
      ) : (
        <div class="dm-marco">
          <div class="dm-aviso">
            <p>{AVISO}</p>
          </div>
          <p class="dm-abriendo">Abriendo el programa</p>
        </div>
      )}
    </section>
  );
}

function Programa({ base }: { base: string }) {
  const d = useCrearDemo(base);
  const { e, memoria } = d;
  const ultimo = useRef(d);
  ultimo.current = d;
  const vista = useRef<HTMLDivElement>(null);
  const antes = useRef(e.ruta);
  const Vista = VISTAS[e.ruta.modulo];

  useEffect(() => {
    // El resto de la página puede pedir un módulo: con el evento, o dejándolo anotado si el programa no ha abierto.
    const w = window as Window & { __demoIr?: string };
    const abrir = (pedido?: string) => {
      delete w.__demoIr;
      if (!pedido || !(pedido in VISTAS)) return;
      const m = pedido as Modulo;
      const { abierto, ir, entrarComo } = ultimo.current;
      if (abierto(m)) ir(m);
      else entrarComo('administrador', 'Ese módulo es del administrador: ahora ve el programa con ese perfil', m);
    };
    const oir = (ev: Event) => abrir((ev as CustomEvent<{ modulo?: string }>).detail?.modulo);
    window.addEventListener('demo:ir', oir);
    abrir(w.__demoIr);
    return () => window.removeEventListener('demo:ir', oir);
  }, []);

  // Al abrir algo, el foco va a su título. Al volver, regresa al punto de partida.
  useLayoutEffect(() => {
    const v = vista.current!;
    const a = antes.current;
    antes.current = e.ruta;
    if (a === e.ruta) return;
    const titulo = e.ruta.id && v.querySelector<HTMLElement>('[data-titulo]');
    if (titulo) {
      titulo.focus({ preventScroll: true });
      const salto = titulo.getBoundingClientRect().top - v.getBoundingClientRect().top;
      if (salto < 0 || salto > v.clientHeight / 2) v.scrollTop += salto - 88;
      return;
    }
    v.scrollTop = a.id ? ((memoria.get(`alto.${e.ruta.modulo}`) as number) ?? 0) : 0;
    if (a.id) v.querySelector<HTMLElement>(`[data-id="${a.id}"]`)?.focus({ preventScroll: true });
  }, [e.ruta]);

  // Si lo que se pulsó desaparece o se apaga, el foco se queda en su sitio y no salta al principio de la página.
  const cuidarFoco = (ev: Event) => {
    const boton = (ev.target as HTMLElement).closest('button');
    const alrededor = ev.composedPath() as HTMLElement[];
    if (!boton) return;
    setTimeout(() => {
      if ((boton.isConnected && !boton.disabled) || ![document.body, boton].includes(document.activeElement as HTMLElement)) return;
      const sitio = alrededor.find((x) => x.isConnected && !x.closest('button'))!;
      sitio.tabIndex = -1;
      sitio.focus({ preventScroll: true });
    });
  };

  return (
    <Contexto.Provider value={d}>
      <div class="dm-marco" onClick={cuidarFoco}>
        <div class="dm-aviso">
          <p data-prueba="aviso">{AVISO}</p>
          <button type="button" onClick={d.reiniciar} data-prueba="reiniciar">
            <Icono n="reiniciar" />
            <span>Reiniciar demostración</span>
          </button>
        </div>
        <Modulos />
        <div class="dm-barra">
          <Buscador />
          <label class="dm-perfil">
            <span>Entrar como</span>
            <select value={e.perfil} data-prueba="perfil" onChange={(ev) => d.entrarComo(ev.currentTarget.value as Perfil, `Ahora ve el programa como ${PERFILES[ev.currentTarget.value as Perfil]}`)}>
              {(Object.keys(PERFILES) as Perfil[]).map((p) => (
                <option key={p} value={p} disabled={!d.alguien(p)}>
                  {PERFILES[p]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div ref={vista} class="dm-vista" data-prueba={`vista-${e.ruta.modulo}`} onScroll={(ev) => !e.ruta.id && memoria.set(`alto.${e.ruta.modulo}`, ev.currentTarget.scrollTop)}>
          <Vista key={`${e.version}${e.ruta.modulo}`} />
        </div>
        <Dicho {...e.dicho} />
      </div>
    </Contexto.Provider>
  );
}

function Modulos() {
  const { e, yo, abierto, ir } = useDemo();
  const tira = useRef<HTMLElement>(null);
  const pendientes: Partial<Record<Modulo, [number, string]>> = {
    estudios: [e.estudios.filter((s) => s.estado === 'recibido').length, 'Esperan lectura'],
    inventario: [e.insumos.filter((i) => i.existencias <= i.minimo).length, 'Por agotarse'],
  };
  useEffect(() => {
    const t = tira.current!;
    const a = t.querySelector<HTMLElement>('[aria-current]');
    if (a && t.scrollWidth > t.clientWidth) t.scrollTo({ left: a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2 });
  }, [e.ruta.modulo]);
  return (
    <nav ref={tira} class="dm-modulos" aria-label="Módulos del programa">
      {MODULOS.filter((m) => abierto(m.id)).map((m) => {
        const [cuantos, de] = pendientes[m.id] ?? [0, ''];
        return (
          <button key={m.id} type="button" aria-current={e.ruta.modulo === m.id ? 'page' : undefined} onClick={() => ir(m.id)} data-prueba={`modulo-${m.id}`}>
            <Icono n={m.id} />
            {m.nombre}
            {cuantos > 0 && <span title={de}>{cuantos}</span>}
          </button>
        );
      })}
      <p class="dm-yo">
        <Icono n="persona" />
        <span>
          {yo.nombre}
          <small>{PERFILES[e.perfil]}</small>
        </span>
      </p>
    </nav>
  );
}

/** Confirmación breve de lo que se acaba de hacer. */
function Dicho({ n, texto }: { n: number; texto: string }) {
  const [visto, ver] = useState(0);
  useEffect(() => {
    const t = setTimeout(ver, 4500, n);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div class="dm-dicho" role="status" data-prueba="confirmacion">
      {n > visto && (
        <p key={n}>
          <Icono n="listo" />
          {texto}
        </p>
      )}
    </div>
  );
}

interface Hallazgo {
  icono: NombreIcono;
  titulo: string;
  detalle: string;
  modulo: Modulo;
  id: string;
}

function Buscador() {
  const { e, abierto, ir } = useDemo();
  const [texto, escribir] = useState('');
  const [marcado, marcar] = useState(0);
  const [atento, atender] = useState(false);
  const id = useId();
  const t = plano(texto);
  const abierta = atento && t.length > 1;
  const todos: Hallazgo[] = [];
  if (abierta) {
    const nombres = new Map(e.pacientes.map((p) => [p.id, p.nombre]));
    if (abierto('pacientes')) for (const p of e.pacientes) if (coincide(p, texto)) todos.push({ icono: 'pacientes', titulo: p.nombre, detalle: p.documento, modulo: 'pacientes', id: p.id });
    todos.splice(5);
    const n = todos.length;
    if (abierto('estudios')) for (const s of e.estudios) if (plano(`${s.id} ${TIPOS[s.tipo].nombre} ${nombres.get(s.paciente)}`).includes(t)) todos.push({ icono: 'estudios', titulo: `${TIPOS[s.tipo].nombre}`, detalle: `${s.id}, ${nombres.get(s.paciente)}`, modulo: 'estudios', id: s.id });
    todos.splice(n + 4);
    const k = todos.length;
    if (abierto('inventario')) for (const i of e.insumos) if (plano(i.nombre).includes(t)) todos.push({ icono: 'inventario', titulo: i.nombre, detalle: `${i.existencias} ${i.unidad}`, modulo: 'inventario', id: i.id });
    todos.splice(k + 3);
  }
  const abrir = (h?: Hallazgo) => {
    if (!h) return;
    escribir('');
    ir(h.modulo, h.id);
  };
  return (
    <div class="dm-buscador" onFocusIn={() => atender(true)} onFocusOut={() => atender(false)}>
      <label class="dm-busca">
        <Icono n="buscar" />
        <input
          type="search"
          role="combobox"
          list={undefined}
          placeholder="Buscar"
          aria-label="Buscar pacientes, estudios e insumos"
          aria-expanded={abierta}
          aria-controls={id}
          aria-activedescendant={todos.length ? `${id}-${marcado}` : undefined}
          aria-autocomplete="list"
          autocomplete="off"
          value={texto}
          onInput={(ev) => (escribir(ev.currentTarget.value), marcar(0))}
          onKeyDown={(ev) => {
            const paso = { ArrowDown: 1, ArrowUp: -1 }[ev.key];
            if (paso && todos.length) {
              ev.preventDefault();
              marcar((marcado + paso + todos.length) % todos.length);
            }
            if (ev.key === 'Enter') abrir(todos[marcado]);
            if (ev.key === 'Escape') escribir('');
          }}
          data-prueba="buscar"
        />
      </label>
      {abierta && (
        <ul id={id} role="listbox" aria-label="Resultados">
          {todos.map((h, i) => (
            <li key={h.id} id={`${id}-${i}`} role="option" aria-selected={i === marcado} onPointerDown={(ev) => ev.preventDefault()} onPointerEnter={() => marcar(i)} onClick={() => abrir(h)}>
              <Icono n={h.icono} />
              <span>
                <strong>{h.titulo}</strong>
                <small>{h.detalle}</small>
              </span>
            </li>
          ))}
          {!todos.length && (
            <li class="nada" role="option" aria-disabled="true" aria-selected="false">
              Nada coincide con «{texto}»
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
