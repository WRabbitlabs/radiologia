// Portal del paciente: un celular que funciona y, al lado, lo que ve el equipo del centro.
// Todo ocurre en esta página. Los nombres, las citas y los resultados son inventados.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ICONOS, type NombreIcono } from '../componentes/iconos';
import './portal.css';

const Icono = ({ n }: { n: NombreIcono }) => <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />;

type Vista = 'citas' | 'resultados' | 'resultado' | 'avisos';
interface Suceso {
  hora: string;
  texto: string;
}

const CODIGO = '482913';
const PACIENTE = 'Domitila Cámbulo';
const RECEPCION = 'Crispina Vallesol';

const hora = () => new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
const dia = (desde: number, n: number, h = 8, m = 30) => {
  const d = new Date(desde);
  d.setDate(d.getDate() + n);
  // Sin domingos: el centro de la demostración no abre ese día.
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  d.setHours(h, m, 0, 0);
  return d;
};
const fecha = (d: Date) => d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
const reloj = (d: Date) => d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });

export default function Portal({ base }: { base: string }) {
  const [hoy, setHoy] = useState(0);
  const [centro, setCentro] = useState('');
  const [autorizado, setAutorizado] = useState(false);
  const [registro, setRegistro] = useState<Suceso[]>([]);
  const [avisos, setAvisos] = useState<Suceso[]>([]);
  const [globo, setGlobo] = useState<{ texto: string; codigo?: boolean } | null>(null);

  const [dentro, setDentro] = useState(false);
  const [pedido, setPedido] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [vista, setVista] = useState<Vista>('citas');
  const [sinLeer, setSinLeer] = useState(0);

  const [cita, setCita] = useState(2);
  const [confirmada, setConfirmada] = useState(false);
  const [cambiando, setCambiando] = useState(false);
  const [compartido, setCompartido] = useState('');
  const pantalla = useRef<HTMLDivElement>(null);
  const reloj1 = useRef(0);

  // Las fechas se calculan en el navegador del visitante, no al publicar la página.
  useEffect(() => {
    setHoy(Date.now());
    setRegistro([{ hora: hora(), texto: 'El estudio está leído y espera autorización' }]);
    void import('../guiones/centro').then((m) => setCentro(m.centro));
    return () => clearTimeout(reloj1.current);
  }, []);
  useEffect(() => {
    pantalla.current?.scrollTo({ top: 0 });
  }, [vista, dentro]);

  const anotar = (texto: string) => setRegistro((r) => [{ hora: hora(), texto }, ...r].slice(0, 5));
  const avisar = (texto: string, codigoAdjunto = false) => {
    setGlobo({ texto, codigo: codigoAdjunto });
    clearTimeout(reloj1.current);
    if (!codigoAdjunto) reloj1.current = window.setTimeout(() => setGlobo(null), 5200);
  };

  function autorizar(si: boolean): void {
    setAutorizado(si);
    setCompartido('');
    if (si) {
      anotar(`${RECEPCION} autorizó la entrega`);
      setAvisos((a) => [{ hora: hora(), texto: 'Su radiografía de tórax ya está disponible.' }, ...a]);
      setSinLeer((n) => n + 1);
      avisar('Su radiografía de tórax ya está disponible.');
    } else {
      anotar(`${RECEPCION} retiró el acceso`);
      setAvisos((a) => [{ hora: hora(), texto: 'El centro retiró el acceso a su radiografía de tórax.' }, ...a]);
      setSinLeer((n) => n + 1);
      if (vista === 'resultado') {
        setVista('resultados');
        avisar('El centro retiró el acceso a este resultado.');
      }
    }
  }
  function entrar(ev: Event): void {
    ev.preventDefault();
    if (!pedido) {
      setPedido(true);
      avisar(`Su código para entrar es ${CODIGO}`, true);
      return;
    }
    if (codigo.replace(/\D/g, '') !== CODIGO) {
      setError('El código no coincide. Está en el mensaje de arriba.');
      avisar(`Su código para entrar es ${CODIGO}`, true);
      return;
    }
    setError('');
    setGlobo(null);
    setDentro(true);
    anotar('La paciente entró con documento y código');
  }
  function salir(): void {
    setDentro(false);
    setPedido(false);
    setCodigo('');
    setVista('citas');
    setGlobo(null);
  }
  function irA(v: Vista): void {
    setVista(v);
    if (v === 'avisos') setSinLeer(0);
  }

  const cuando = hoy ? dia(hoy, cita, cita === 2 ? 8 : cita === 4 ? 10 : 14, cita === 4 ? 0 : 30) : null;

  return (
    <>
      <div class="po-equipo">
        <p class="po-equipo-titulo">Del lado de su equipo</p>
        <div class="po-estudio">
          <img src={`${base}/estudios/torax-pa-mini.webp`} alt="" width="220" height="242" loading="lazy" />
          <p>
            <b>{PACIENTE}</b>
            <span>Radiografía de tórax, leída</span>
          </p>
        </div>
        <label class="po-llave">
          <input type="checkbox" role="switch" checked={autorizado} onChange={(e) => autorizar(e.currentTarget.checked)} data-prueba="portal-autorizar" />
          <i aria-hidden="true" />
          <span>Autorizar la entrega</span>
        </label>
        <ul class="po-registro" aria-label="Registro de actividad">
          {registro.map((s, i) => (
            <li key={`${registro.length - i}-${s.texto}`}>
              <time>{s.hora}</time>
              {s.texto}
            </li>
          ))}
        </ul>
      </div>

      <div class="po-celular">
        <img class="po-mano" src={`${base}/portal/mano.webp`} alt="" width="1500" height="1800" loading="lazy" decoding="async" />
        <div class="po-marco" role="group" aria-label="Celular del paciente, demostración">
          <div class={`po-globo ${globo ? 'po-globo-visible' : ''}`} role="status">
            {globo && (
              <>
                <Icono n={globo.codigo ? 'chat' : 'campana'} />
                <p>
                  <b>{globo.codigo ? 'Mensaje de texto' : 'Aviso del centro'}</b>
                  {globo.texto}
                </p>
                {globo.codigo && (
                  <button
                    type="button"
                    data-prueba="portal-usar-codigo"
                    onClick={() => {
                      setCodigo(CODIGO);
                      setError('');
                      setGlobo(null);
                    }}
                  >
                    Usar
                  </button>
                )}
              </>
            )}
          </div>

          <div class="po-pantalla" ref={pantalla}>
            {!dentro ? (
              <form class="po-entrar" onSubmit={entrar}>
                <p class="po-centro">{centro || 'Su centro'}</p>
                <p class="po-h">Sus citas y resultados</p>
                <label>
                  Documento
                  <input value="DEMO-1004" readOnly />
                </label>
                {pedido && (
                  <label>
                    Código de seis números
                    <input
                      value={codigo}
                      inputMode="numeric"
                      autocomplete="off"
                      maxLength={7}
                      aria-invalid={error ? 'true' : undefined}
                      onInput={(e) => setCodigo(e.currentTarget.value)}
                      data-prueba="portal-codigo"
                    />
                  </label>
                )}
                {error && (
                  <p class="po-error" role="alert">
                    {error}
                  </p>
                )}
                <button class="po-boton" data-prueba="portal-entrar">
                  {pedido ? 'Entrar' : 'Recibir un código'}
                </button>
                <p class="po-nota">El documento dice quién es. El código confirma que es esa persona.</p>
              </form>
            ) : vista === 'citas' ? (
              <div class="po-vista">
                <p class="po-h">Hola, Domitila</p>
                <p class="po-sub">Su próxima cita</p>
                <div class="po-cita">
                  <p class="po-cita-que">Ecografía de abdomen</p>
                  <p>{cuando && `${fecha(cuando)}, ${reloj(cuando)}`}</p>
                  {cambiando ? (
                    <div class="po-fechas">
                      {[2, 4, 6].map((n) => {
                        const d = dia(hoy, n, n === 2 ? 8 : n === 4 ? 10 : 14, n === 4 ? 0 : 30);
                        return (
                          <button
                            type="button"
                            key={n}
                            aria-pressed={n === cita}
                            onClick={() => {
                              setCita(n);
                              setCambiando(false);
                              setConfirmada(false);
                              if (n !== cita) anotar(`La paciente cambió su cita para el ${fecha(d)}`);
                            }}
                          >
                            {fecha(d)}
                            <span>{reloj(d)}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div class="po-par">
                      <button
                        type="button"
                        class="po-boton"
                        disabled={confirmada}
                        data-prueba="portal-confirmar"
                        onClick={() => {
                          setConfirmada(true);
                          anotar('La paciente confirmó su asistencia');
                        }}
                      >
                        {confirmada ? 'Asistencia confirmada' : 'Confirmar'}
                      </button>
                      <button type="button" class="po-boton po-claro" onClick={() => setCambiando(true)}>
                        Cambiar fecha
                      </button>
                    </div>
                  )}
                </div>
                <p class="po-sub">Antes de venir</p>
                <ul class="po-lista">
                  <li>Siga la preparación que le indicó el centro.</li>
                  <li>Traiga su documento y la orden médica.</li>
                  <li>Llegue quince minutos antes.</li>
                </ul>
                <p class="po-nota">Texto de ejemplo: las instrucciones las escribe su centro.</p>
                <button type="button" class="po-salir" onClick={salir}>
                  Cerrar la sesión
                </button>
              </div>
            ) : vista === 'resultados' ? (
              <div class="po-vista">
                <p class="po-h">Resultados</p>
                <button type="button" class="po-fila" disabled={!autorizado} data-prueba="portal-resultado" onClick={() => (setVista('resultado'), anotar('La paciente abrió el resultado'))}>
                  <Icono n={autorizado ? 'documento' : 'candado'} />
                  <span>
                    <b>Radiografía de tórax</b>
                    {autorizado ? 'Disponible para usted' : 'El centro aún no autoriza la entrega'}
                  </span>
                  {autorizado && <Icono n="seguir" />}
                </button>
                {!autorizado && <p class="po-nota">Autorice la entrega del lado de su equipo y mire qué pasa aquí.</p>}
              </div>
            ) : vista === 'resultado' ? (
              <div class="po-vista">
                <button type="button" class="po-volver" onClick={() => setVista('resultados')}>
                  <Icono n="volver" />
                  Resultados
                </button>
                <p class="po-h">Radiografía de tórax</p>
                <img class="po-imagen" src={`${base}/estudios/torax-pa.webp`} alt="Radiografía de tórax sintética" width="1000" height="1100" />
                <p class="po-nota">Imagen sintética. No es un estudio real ni sirve para diagnóstico.</p>
                <p>Aquí la persona leería el informe firmado por su médico.</p>
                <div class="po-par">
                  <a class="po-boton" href={`${base}/estudios/torax-pa.webp`} download="imagen-sintetica-demostracion.webp" onClick={() => anotar('La paciente descargó la imagen')}>
                    Descargar
                  </a>
                  <button
                    type="button"
                    class="po-boton po-claro"
                    data-prueba="portal-compartir"
                    onClick={() => {
                      if (compartido) {
                        setCompartido('');
                        anotar('La paciente anuló el código para compartir');
                      } else {
                        setCompartido(`DEMO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                        anotar('La paciente creó un código para su médico');
                      }
                    }}
                  >
                    {compartido ? 'Anular código' : 'Compartir'}
                  </button>
                </div>
                {compartido && (
                  <p class="po-codigo" role="status">
                    <b>{compartido}</b>
                    Su médico lo escribe para ver este estudio. Vence en 24 horas.
                  </p>
                )}
              </div>
            ) : (
              <div class="po-vista">
                <p class="po-h">Avisos</p>
                {avisos.length ? (
                  <ul class="po-avisos">
                    {avisos.map((a, i) => (
                      <li key={avisos.length - i}>
                        {a.texto}
                        <time>{a.hora}</time>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No tiene avisos. Cuando el centro autorice un resultado, aparecerá aquí.</p>
                )}
              </div>
            )}
          </div>

          {dentro && (
            <nav class="po-nav" aria-label="Portal del paciente">
              <Pestana activa={vista === 'citas'} icono="calendario" al={() => irA('citas')}>
                Citas
              </Pestana>
              <Pestana activa={vista.startsWith('resultado')} icono="documento" al={() => irA('resultados')}>
                Resultados
              </Pestana>
              <Pestana activa={vista === 'avisos'} icono="campana" al={() => irA('avisos')}>
                Avisos{sinLeer > 0 && <i class="po-sinleer">{sinLeer}</i>}
              </Pestana>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}

function Pestana({ activa, icono, al, children }: { activa: boolean; icono: NombreIcono; al: () => void; children: ComponentChildren }) {
  return (
    <button type="button" aria-current={activa ? 'page' : undefined} onClick={al}>
      <Icono n={icono} />
      <span>{children}</span>
    </button>
  );
}
