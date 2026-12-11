import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/* Une las partes del HTML: <!-- @include src/sitio/partes/x.html --> se reemplaza por el archivo (rutas desde la raíz). */
function incluirPartes() {
  const re = /<!--\s*@include\s+(\S+)\s*-->/g;
  const expandir = (html, n = 0) => {
    if (n > 5) throw new Error('@include demasiado anidado');
    return html.replace(re, (_, f) => expandir(fs.readFileSync(path.resolve(process.cwd(), f), 'utf8'), n + 1));
  };
  return {
    name: 'incluir-partes',
    transformIndexHtml: { order: 'pre', handler: html => expandir(html) },
    handleHotUpdate({ file, server }) {
      if (file.replace(/\\/g, '/').includes('/src/sitio/partes/')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [incluirPartes()],
  build: { outDir: 'dist', target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  /* .trycloudflare.com: enlace temporal para ver el sitio desde fuera (cloudflared tunnel --url http://localhost:4173) */
  server: { host: true, port: 5173, allowedHosts: ['.trycloudflare.com'] },
  preview: { host: true, port: 4173, allowedHosts: ['.trycloudflare.com'] },
});
