import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

// Páginas que dibujan las imágenes sintéticas. Solo existen en desarrollo.
const laboratorio = {
  name: 'laboratorio',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/laboratorio', entrypoint: './herramientas/estudios/laboratorio.astro' });
      injectRoute({ pattern: '/mesa', entrypoint: './herramientas/mesa/mesa.astro' });
      injectRoute({ pattern: '/poster', entrypoint: './herramientas/poster/poster.astro' });
      injectRoute({ pattern: '/demo', entrypoint: './herramientas/demo.astro' });
      injectRoute({ pattern: '/muro-atlas', entrypoint: './herramientas/muro/muro-atlas.astro' });
    },
  },
};

export default defineConfig({
  site: 'https://wrabbitlabs.github.io',
  base: '/radiologia',
  trailingSlash: 'ignore',
  integrations: [preact(), laboratorio],
  // En Astro 7 el valor por defecto se come los espacios entre texto y enlaces.
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
