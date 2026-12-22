import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'

// Páginas del sitio: cada una genera un HTML estático con URL limpia (p. ej. /privacidad/).
const PAGES = {
  root: 'index.html',
  main: 'marketing-genial/index.html',
  privacidad: 'privacidad/index.html',
  terminos: 'terminos/index.html',
  login: 'login/index.html',
  planes: 'planes-comerciales/index.html',
  tareas: 'tareas/index.html',
  salvus: 'salvus/index.html',
  salvusPanel: 'salvus/panel/index.html',
  // Direcciones antiguas de SALVUS: solo reenvían a las nuevas.
  petCareOld: 'pet-care/index.html',
  petCarePanelOld: 'pet-care/panel/index.html',
  notFound: '404.html',
}
const SITEMAP_PATHS = ['/marketing-genial/', '/privacidad/', '/terminos/']

/**
 * Sello de versión para SALVUS: cada build tiene un id. Las páginas de SALVUS lo comparan con
 * /build.json (que el navegador no guarda en caché) y, si cambió, borran la caché y recargan.
 */
function buildStamp() {
  const id = Date.now().toString(36)
  return {
    name: 'build-stamp',
    transformIndexHtml: (html) => html.replaceAll('__BUILD_ID__', id),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'build.json', source: JSON.stringify({ id }) })
    },
  }
}

/** Inyecta la URL del sitio en el HTML y genera sitemap.xml y robots.txt en el build. */
function siteMeta(siteUrl) {
  const today = new Date().toISOString().slice(0, 10)
  return {
    name: 'site-meta',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    generateBundle() {
      const urls = SITEMAP_PATHS.map(
        (p) => `  <url><loc>${siteUrl}${p}</loc><lastmod>${today}</lastmod></url>`,
      ).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /login/\nDisallow: /planes-comerciales/\nDisallow: /tareas/\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || 'https://www.aiduoficial.com').replace(/\/+$/, '')
  return {
    plugins: [react(), siteMeta(siteUrl), buildStamp()],
    build: {
      rollupOptions: {
        input: Object.fromEntries(Object.entries(PAGES).map(([k, f]) => [k, resolve(import.meta.dirname, f)])),
      },
    },
  }
})
