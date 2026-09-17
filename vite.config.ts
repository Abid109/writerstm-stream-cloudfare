import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

function syncWebHtmlPlugin() {
  return {
    name: 'sync-web-html',
    closeBundle() {
      const distHtmlPath = path.resolve(__dirname, 'dist/index.html');
      const webHtmlPath = path.resolve(__dirname, 'web/index.html');
      if (fs.existsSync(distHtmlPath)) {
        if (!fs.existsSync(path.dirname(webHtmlPath))) {
          fs.mkdirSync(path.dirname(webHtmlPath), { recursive: true });
        }
        let html = fs.readFileSync(distHtmlPath, 'utf-8');
        // Crucial for Android local openers (content:// and file:///):
        // 1. Extract the main inline bundle script
        // 2. Remove type="module" and crossorigin attributes so mobile Chromium/Brave never blocks with CORS error on local origin null
        // 3. Move the script to right before </body> after <div id="root"> has loaded
        // IMPORTANT: In String.prototype.replace(), if replacement is a string, "$&" inserts the matched pattern ('</body>')!
        // Because minified JS contains things like "!$&&!N", passing a string corrupts the code into "!</body>&!N"!
        // Using a replacer function () => ... ensures no special replacement patterns are evaluated.
        const moduleScriptRegex = /<script\s+type="module"\s+crossorigin>([\s\S]*?)<\/script>/i;
        const match = html.match(moduleScriptRegex);
        if (match) {
          const scriptBody = match[1];
          html = html.replace(match[0], '');
          // Wrap in try/catch to guarantee any runtime crash displays visible error instead of pure black screen
          const safeScript = `<script>\ntry {\n${scriptBody}\n} catch(err) {\n  console.error('Fatal bundle error:', err);\n  var r = document.getElementById('root') || document.body;\n  if (r) {\n    var d = document.createElement('div');\n    d.style.padding = '24px';\n    d.style.color = '#ff4d4f';\n    d.style.background = '#141414';\n    d.style.fontFamily = 'monospace';\n    d.innerHTML = '<h3>App Initialization Error</h3><pre>' + String(err && err.stack ? err.stack : err) + '</pre>';\n    r.appendChild(d);\n  }\n}\n</script>`;
          html = html.replace('</body>', () => `${safeScript}\n</body>`);
        } else {
          html = html.replace(/<script\s+type="module"\s+crossorigin(?:="")?/gi, () => '<script');
          html = html.replace(/<script\s+type="module"/gi, () => '<script');
        }
        fs.writeFileSync(webHtmlPath, html, 'utf-8');
        const publicDir = path.resolve(__dirname, 'public');
        if (!fs.existsSync(publicDir)) {
          fs.mkdirSync(publicDir, { recursive: true });
        }
        fs.writeFileSync(path.resolve(publicDir, 'writerstm_stream.html'), html, 'utf-8');
        console.log('Synced single-file bundle to web/index.html and public/writerstm_stream.html');
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), syncWebHtmlPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
});

