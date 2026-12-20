import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

/**
 * Yerel geliştirmede Netlify Functions'ı doğrudan Vite içinde çalıştırır.
 * /.netlify/functions/<ad> ve netlify.toml'daki /api/<ad> yönlendirmeleri
 * netlify/functions/<ad>.js içindeki handler'a gider. Netlify CLI gerekmez.
 */
function netlifyFunctions() {
  const dir = path.resolve(__dirname, "netlify/functions");
  return {
    name: "local-netlify-functions",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        const m =
          url.pathname.match(/^\/\.netlify\/functions\/([\w-]+)\/?$/) ||
          url.pathname.match(/^\/api\/([\w-]+)\/?$/);
        if (!m) return next();
        const file = path.join(dir, `${m[1]}.js`);
        if (!fs.existsSync(file)) return next();

        try {
          const body = await new Promise((resolve) => {
            let data = "";
            req.on("data", (c) => (data += c));
            req.on("end", () => resolve(data || null));
          });
          const mod = await server.ssrLoadModule(file);
          const handler = mod.handler || mod.default;
          const result = (await handler(
            {
              httpMethod: req.method,
              path: url.pathname,
              headers: req.headers,
              queryStringParameters: Object.fromEntries(url.searchParams),
              body,
            },
            { callbackWaitsForEmptyEventLoop: false }
          )) || { statusCode: 204 };

          res.statusCode = result.statusCode || 200;
          for (const [k, v] of Object.entries(result.headers || {})) res.setHeader(k, v);
          res.end(result.isBase64Encoded ? Buffer.from(result.body, "base64") : result.body ?? "");
        } catch (err) {
          server.config.logger.error(`[functions] ${m[1]}: ${err.stack || err}`);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ success: false, error: String(err.message || err) }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // .env içindeki değişkenleri (ör. SHEETS_CSV_URL) fonksiyonlara aktar
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), netlifyFunctions()],
    server: {
      port: Number(process.env.PORT) || 5173,
      strictPort: true,
      // Büyük medya dosyaları kopyalanırken kilitli olabilir (EBUSY); izlemeye gerek yok
      watch: { ignored: ["**/public/assets/**/*.{mp3,mp4,wav,mov,webm,m4a}", "**/dist/**"] },
    },
    // Fonksiyonlar Node modülleri kullanıyor; SSR tarafında paketlenmesin
    ssr: { external: true },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
