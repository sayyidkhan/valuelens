import { build } from "esbuild";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.join(here,"public");
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});await cp(path.join(here,"assets"),out,{recursive:true});
await build({absWorkingDir:here,entryPoints:["owner-source.js"],outfile:path.join(out,"owner.js"),bundle:true,minify:true,format:"esm",platform:"browser",target:"es2022",define:{"process.env.NODE_ENV":'"production"'}});
await cp(path.join(here,"node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),path.join(out,"pdf.worker.min.mjs"));
await writeFile(path.join(out,"_headers"),"/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'\n");
