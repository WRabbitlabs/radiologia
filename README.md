# Experiencia interactiva para un centro de diagnóstico por imágenes

Una propuesta que se recorre y se usa. Muestra cómo sería reunir pacientes, estudios, usuarios, inventario y respaldos de un centro de radiología en un solo sistema.

**Publicada en** <https://wrabbitlabs.github.io/radiologia/>

## Qué es real y qué es simulación

| Funciona de verdad | Es simulación |
|---|---|
| El recorrido, el modelo 3D y las placas que se mueven | Los pacientes, médicos, citas y resultados: son inventados |
| La demostración: buscar, registrar, cambiar permisos, mover inventario, importar una hoja | Nada se guarda en un servidor: al reiniciar la demostración vuelve al comienzo |
| La hoja de inversión, el enlace con sus datos y la impresión | El portal del paciente y los tres incidentes de seguridad |
| El mensaje de WhatsApp y el de correo | No hay conexión con equipos médicos, DICOM ni PACS |

No es un sistema médico ni está certificado para guardar información clínica.

## Correrla en el computador

Necesita Node.js 24 o superior.

```powershell
npm install
npm run dev
```

Queda en <http://localhost:4321/radiologia/>.

| Comando | Qué hace |
|---|---|
| `npm run build` | Revisa los tipos y construye el sitio en `dist/` |
| `npm run preview` | Abre lo que quedó en `dist/` |
| `npm run pruebas` | Recorre el sitio construido como lo haría una persona (necesita Google Chrome) |
| `npm run imagenes` | Vuelve a dibujar las radiografías y demás imágenes (con `npm run dev` abierto) |

## Personalizarla para una reunión

El nombre del centro no está en el código. Viaja en el enlace, después del `#`, y el navegador no manda esa parte a ningún servidor:

```
https://wrabbitlabs.github.io/radiologia/#centro=Nombre+del+centro
```

Los valores de la inversión funcionan igual: se escriben en la página y el botón «Copiar enlace con estos datos» los incluye. Por eso **un enlace con valores se comparte solo con el cliente**.

En el índice de la página hay dos ajustes: reducir el movimiento y modo ligero, sin 3D. El modo ligero se activa solo en computadores modestos.

## Cómo está organizada

| Carpeta | Contenido |
|---|---|
| `src/contenido/` | Los textos de cada parte. Para cambiar una frase, se empieza aquí |
| `src/secciones/` | Las once partes del recorrido |
| `src/guiones/` | Lo que se mueve o responde en cada parte |
| `src/escena/` | El motor 3D que calcula las radiografías |
| `src/demo/` | La demostración navegable |
| `src/portal/` | El portal del paciente |
| `herramientas/` | Páginas y guiones que dibujan las imágenes. No se publican |
| `pruebas/` | Los recorridos que comprueban que todo responde |

Los modelos anatómicos con los que se dibujan las imágenes están en `herramientas/modelos/`, ya reducidos. Para rehacerlos desde la fuente original, las instrucciones están al comienzo de `herramientas/anatomia/procesar.mjs`.

## Publicar un cambio

Todo lo que llega a la rama `publicacion` se construye y se publica solo, con GitHub Actions.

Créditos y licencias en [CREDITOS.md](CREDITOS.md).
