import { bindings, defineConfig } from "cf/config";
export default defineConfig({
 worker: {
  name: "valuelens",
  entrypoint: "./worker.mjs",
  compatibilityDate: "2026-11-28",
  workersDev: true,
  previewUrls: false,
  assets: { htmlHandling: "none", notFoundHandling: "none", runWorkerFirst: ["/", "/owner", "/owner/*", "/owner.html", "/api/*"] },
  env: {
   ASSETS: bindings.assets(),
   DB: bindings.d1({name:"valuelens",id:"667506aa-6e0c-492a-b150-eb2cf73baf73"}),
   ACCESS_ISSUER: bindings.text("https://sayyidkhan92.cloudflareaccess.com"),
   ACCESS_AUD: bindings.text("8ca8aa616b1cfad4d98d9b21ee3e7684a1db2450e62d06deaa01e58d84aa84dc")
  }
 }
});
