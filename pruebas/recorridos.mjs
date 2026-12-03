// Recorre el sitio como lo haría una persona. Necesita Google Chrome instalado.
//
//   npm run build && npm run pruebas
//
// Con SITIO=http://localhost:4321/radiologia se prueba el servidor de desarrollo.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let sitio = process.env.SITIO;
let servidor;
let navegador;

before(async () => {
  if (!sitio) {
    const { preview } = await import('astro');
    servidor = await preview({ root: fileURLToPath(new URL('..', import.meta.url)), server: { port: 4399 }, logLevel: 'error' });
    sitio = 'http://localhost:4399/radiologia';
  }
  navegador = await chromium.launch({ executablePath: CHROME, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
});
after(async () => {
  await navegador?.close();
  await servidor?.stop();
});

/** Abre la página y falla si algo se rompe en la consola o no carga. */
async function abrir(t, { ancho = 1440, alto = 900, movil = false, quieto = false, enlace = '' } = {}) {
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    hasTouch: movil,
    isMobile: movil,
    reducedMotion: quieto ? 'reduce' : 'no-preference',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const p = await contexto.newPage();
  const fallas = [];
  p.on('pageerror', (e) => fallas.push(e.message));
  p.on('console', (m) => m.type() === 'error' && fallas.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && fallas.push(`${r.status()} ${r.url()}`));
  await p.goto(`${sitio}/${enlace}`, { waitUntil: 'load' });
  t.after(async () => {
    await contexto.close();
    assert.deepEqual(fallas, [], 'la consola quedó limpia');
  });
  p.baja = async (s) => {
    await p.evaluate((x) => document.querySelector(x).scrollIntoView({ behavior: 'instant' }), s);
    // Las partes interactivas se activan al acercarse a ellas.
    await p.waitForFunction((x) => !document.querySelector(`${x} astro-island[ssr]`), s);
  };
  return p;
}
const texto = (p, s) => p.locator(s).first().innerText();

test('el índice lleva a las once partes', async (t) => {
  const p = await abrir(t);
  const partes = await p.locator('#indice a').evaluateAll((as) => as.map((a) => [a.hash, a.textContent]));
  assert.equal(partes.length, 11);
  for (const [hash, nombre] of partes) {
    await p.click('.barra-boton');
    await p.click(`#indice a[href="${hash}"]`);
    await p.waitForFunction((n) => document.querySelector('.barra-aqui').textContent === n, nombre, { timeout: 8000 });
  }
});

test('ninguna pantalla se desborda a lo ancho', async (t) => {
  for (const [ancho, alto, movil] of [[360, 740, true], [390, 844, true], [820, 1180, true], [1280, 720, false], [1920, 1080, false]]) {
    const p = await abrir(t, { ancho, alto, movil, quieto: true });
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.equal(sobra, 0, `${ancho} px de ancho`);
  }
});

test('las observaciones de «Hoy» se abren una por una', async (t) => {
  const p = await abrir(t, { quieto: true });
  await p.baja('#hoy');
  const puntos = p.locator('.hoy-punto');
  for (let i = 0; i < (await puntos.count()); i++) {
    await puntos.nth(i).click();
    await p.waitForFunction((k) => document.querySelectorAll('.hoy-punto')[k].getAttribute('aria-expanded') === 'true', i);
  }
});

test('cada módulo muestra lo suyo', async (t) => {
  const p = await abrir(t);
  await p.baja('#modulos');
  for (const nombre of ['Inventario', 'Pacientes', 'Bases de datos y migración']) {
    await p.getByRole('tab', { name: nombre }).click();
    await p.waitForFunction((n) => document.querySelector('#modulos [role=tabpanel]:not([hidden]) h3').textContent.trim() === n, nombre);
  }
});

test('el resultado solo llega al paciente cuando se autoriza', async (t) => {
  const p = await abrir(t);
  await p.baja('#pacientes');
  await p.click('[data-prueba=portal-entrar]');
  await p.click('[data-prueba=portal-usar-codigo]');
  await p.click('[data-prueba=portal-entrar]');
  await p.getByRole('button', { name: /Resultados/ }).first().click();
  const resultado = p.locator('[data-prueba=portal-resultado]');
  assert.ok(await resultado.isDisabled(), 'sin autorizar no se abre');
  await p.locator('[data-prueba=portal-autorizar]').check({ force: true });
  await resultado.click();
  await p.locator('.po-imagen').waitFor();
  await p.locator('[data-prueba=portal-autorizar]').uncheck({ force: true });
  assert.ok(await resultado.isDisabled(), 'al retirar el acceso se cierra');
});

test('los tres incidentes terminan recuperados', async (t) => {
  const p = await abrir(t, { quieto: true });
  await p.baja('#seguridad');
  const inicio = await texto(p, '.seg-cierre');
  for (const cual of ['servidor', 'borrado', 'copia']) {
    await p.click(`[data-incidente=${cual}]`);
    await p.waitForFunction((i) => !['Incidente simulado en curso.', i].includes(document.querySelector('.seg-cierre').textContent), inicio, { timeout: 20_000 });
    assert.equal(await p.locator('.seg-placas .velada, .seg-placas .ausente').count(), 0, cual);
  }
});

test('la arquitectura se corta capa por capa', async (t) => {
  const p = await abrir(t);
  await p.baja('#arquitectura');
  await p.locator('.arq-corte').focus();
  const antes = await texto(p, '#arquitectura [aria-live] h3, #arquitectura h3');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.waitForFunction((a) => ![...document.querySelectorAll('#arquitectura h3')].some((h) => h.checkVisibility() && h.textContent.trim() === a), antes);
});

test('la inversión suma, viaja en el enlace y se recupera', async (t) => {
  const p = await abrir(t, { enlace: '#centro=Centro+de+prueba' });
  assert.match(await texto(p, '.indice-para').catch(() => p.locator('.indice-para').textContent()), /Centro de prueba/);
  await p.baja('#inversion');
  const total = p.locator('[data-grupo] [data-total]').first();
  assert.equal(await total.innerText(), 'Por definir');
  await p.fill('#inv-implementacion', '100');
  await p.fill('#inv-migracion', '50');
  assert.equal((await total.innerText()).replace(/\s/g, ' '), '$ 150');
  await p.click('[data-fase=estudios]');
  await p.fill('[name=condiciones]', 'Por hablar');
  await p.click('[data-copiar]');
  const url = await p.evaluate(() => navigator.clipboard.readText());

  const otra = await abrir(t, { enlace: `#${url.split('#')[1]}` });
  assert.equal((await otra.inputValue('#inv-implementacion')).replace(/\s/g, ' '), '$ 100');
  assert.equal(await otra.getAttribute('[data-fase=estudios]', 'aria-pressed'), 'true');
  assert.equal(await otra.inputValue('[name=condiciones]'), 'Por hablar');
  await otra.baja('#inversion');
  await otra.click('[data-limpiar]');
  assert.equal(await otra.inputValue('#inv-implementacion'), '');
  await otra.click('[data-aviso] button');
  assert.equal((await otra.inputValue('#inv-implementacion')).replace(/\s/g, ' '), '$ 100');
});

test('las quince respuestas arman la radiografía y el mensaje', async (t) => {
  const p = await abrir(t);
  await p.baja('#siguiente');
  for (let i = 0; i < 15; i++) {
    await p.locator('.cierre fieldset:not([hidden]) label').nth(i % 3).click();
    if (i < 14) await p.click('[data-siguiente]');
  }
  assert.equal(await p.locator('.pieza.puesta').count(), 15);
  assert.match(await texto(p, '.cierre-cuenta'), /completa/);
  const mensaje = new URL(await p.getAttribute('[data-whatsapp]', 'href')).searchParams.get('text');
  assert.match(mensaje, /reunión de diagnóstico/);
  assert.equal(mensaje.split('\n').filter((l) => /^[^:]+: /.test(l)).length, 15);
});

/** Abre la página en la demostración del programa, ya encendida. */
async function programa(t, opciones) {
  const p = await abrir(t, opciones);
  await p.baja('#programa');
  await p.locator('[data-prueba=vista-panel]').waitFor();
  return p;
}
const prueba = (n) => `[data-prueba=${n}]`;

test('un paciente nuevo recorre todo el proceso, cada paso con quien le toca', async (t) => {
  const p = await programa(t);
  assert.equal(await texto(p, prueba('aviso')), 'Entorno demostrativo: toda la información presentada es ficticia y las operaciones no afectan sistemas reales');
  await p.click(prueba('modulo-pacientes'));
  await p.click(prueba('registrar-paciente'));

  await p.fill(prueba('campo-nombre'), 'fidelia guayacan');
  await p.locator(prueba('posible-duplicado')).waitFor();

  await p.click(prueba('llenar-ejemplo'));
  await p.click(prueba('guardar-paciente'));
  assert.match(await texto(p, prueba('ficha-paciente')), /Eduviges Palosanto/);

  await p.click(prueba('programar-estudio'));
  await p.click(prueba('guardar-programado'));
  await p.click('.dm-historial button');
  await p.click(prueba('avanzar-estudio'));
  await p.locator(prueba('visor')).waitFor();
  await p.getByRole('button', { name: 'Entrar como Médico' }).click();
  await p.click(prueba('avanzar-estudio'));
  await p.getByRole('button', { name: 'Marcar como leído' }).click();
  await p.getByRole('button', { name: 'Entrar como Recepción' }).click();
  await p.click(prueba('avanzar-estudio'));
  assert.equal(await p.locator('.dm-proceso .hecho').count(), 5);
  assert.match(await texto(p, prueba('proceso')), /Crispina Vallesol, hoy/);
});

test('el visor cambia la luz, acerca, compara y mide', async (t) => {
  const p = await programa(t);
  await p.locator(prueba('por-leer')).first().click();
  const placa = p.locator(`${prueba('pelicula')} img`);
  const antes = await placa.evaluate((i) => i.style.filter);
  await p.locator(prueba('visor-control-brillo')).fill('80');
  assert.notEqual(await placa.evaluate((i) => i.style.filter), antes);
  await p.click(prueba('visor-comparar'));
  await p.locator(prueba('pelicula-anterior')).waitFor();
  await p.click(prueba('visor-comparar'));
  await p.click(prueba('visor-medir'));
  const c = await p.locator(prueba('pelicula')).boundingBox();
  await p.mouse.move(c.x + c.width * 0.45, c.y + c.height * 0.4);
  await p.mouse.down();
  await p.mouse.move(c.x + c.width * 0.55, c.y + c.height * 0.6, { steps: 5 });
  await p.mouse.up();
  assert.match(await texto(p, '.dm-cota'), /^\d+ px sin calibrar$/);
});

test('el inventario suma, resta y no deja sacar lo que no hay', async (t) => {
  const p = await programa(t);
  await p.click(prueba('modulo-inventario'));
  const papel = p.locator(`${prueba('tabla-inventario')} tr`, { hasText: 'Papel térmico' }).locator('b');
  assert.equal(await papel.innerText(), '4');
  await p.fill(prueba('campo-cantidad'), '10');
  await p.click(prueba('guardar-movimiento'));
  assert.equal(await papel.innerText(), '14');
  await p.click(`${prueba('tipo-movimiento')} label:has([data-valor=salida])`);
  await p.fill(prueba('campo-cantidad'), '15');
  assert.ok(await p.locator(prueba('guardar-movimiento')).isDisabled());
  await p.click(prueba('reiniciar'));
  await p.click(prueba('modulo-inventario'));
  assert.equal(await papel.innerText(), '4', 'reiniciar devuelve todo');
});

test('quitar un permiso cierra el módulo a ese perfil', async (t) => {
  const p = await programa(t);
  await p.click(prueba('modulo-usuarios'));
  await p.click(`${prueba('partes-usuarios')} label:has([data-valor=permisos])`);
  await p.uncheck(prueba('permiso-tecnico-verInventario'));
  await p.selectOption(prueba('perfil'), 'tecnico');
  await p.locator(prueba('vista-panel')).waitFor();
  assert.equal(await p.locator(prueba('modulo-inventario')).count(), 0);
  assert.equal(await p.locator(prueba('modulo-usuarios')).count(), 0);
});

test('la planilla se corrige, se importa y queda en pacientes', async (t) => {
  const p = await programa(t);
  await p.click(prueba('modulo-datos'));
  await p.click(prueba('corregir-todo'));
  await p.click(prueba('importar'));
  await p.click(prueba('ver-importados'));
  await p.fill(prueba('buscar-paciente'), 'eustaquio roble');
  assert.match(await texto(p, prueba('tabla-pacientes')), /Eustaquio Roble/);
});

test('el portal y el programa cuentan la misma historia', async (t) => {
  const p = await programa(t);
  await p.click(prueba('modulo-pacientes'));
  await p.fill(prueba('buscar-paciente'), 'DEMO-1004');
  await p.locator(`${prueba('tabla-pacientes')} tbody button`).click();
  const ficha = await texto(p, prueba('ficha-paciente'));
  assert.match(ficha, /Domitila Cámbulo/);
  assert.match(ficha, /Abdomen superior[\s\S]*Programado[\s\S]*Tórax, de frente[\s\S]*Leído/);
});

test('las sugerencias y los módulos de la página abren el programa donde corresponde', async (t) => {
  const p = await abrir(t);
  await p.baja('#demostracion');
  const pedidos = p.locator('#demostracion [data-demo]');
  for (let i = 0; i < (await pedidos.count()); i++) {
    const modulo = await pedidos.nth(i).getAttribute('data-demo');
    await pedidos.nth(i).click();
    await p.locator(prueba(`vista-${modulo}`)).waitFor();
  }
  await p.baja('#modulos');
  await p.getByRole('tab', { name: 'Inventario' }).click();
  await p.locator('#modulos [role=tabpanel]:not([hidden]) [data-demo]').click();
  await p.locator(prueba('vista-inventario')).waitFor();
});
