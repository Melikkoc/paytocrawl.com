import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import { marketingRedirect } from './redirects.mjs';

export default defineConfig({
  site: 'https://paytocrawl.com',
  output: 'static',
  adapter: node({ mode: 'standalone', staticHeaders: true, bodySizeLimit: 8192 }),
  session: false,
  markdown: { syntaxHighlight: false },
  vite: {
    plugins: [{
      name: 'paytocrawl-marketing-redirects',
      configureServer(server) { server.middlewares.use(marketingRedirect); },
      configurePreviewServer(server) { server.middlewares.use(marketingRedirect); },
    }],
    server: {
      watch: { ignored: ['**/.data/**'] },
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/*.sqlite*'] },
    },
  },
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  server: { host: '127.0.0.1', port: 4321 },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self' data:"
      ]
    }
  }
});
