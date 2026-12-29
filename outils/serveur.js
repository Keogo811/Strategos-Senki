// Petit serveur local, sans bibliothèque : npm start
// Nécessaire car le navigateur refuse les modules ouverts par un double-clic.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = normalize(join(fileURLToPath(import.meta.url), "..", ".."));
const PORT = Number(process.env.PORT) || 8080;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".ttf": "font/ttf",
  ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg", ".svg": "image/svg+xml",
};

createServer(async (demande, reponse) => {
  try {
    const chemin = decodeURIComponent(new URL(demande.url, "http://localhost").pathname);
    const fichier = normalize(join(RACINE, chemin === "/" ? "index.html" : chemin));
    if (!fichier.startsWith(RACINE.endsWith(sep) ? RACINE : RACINE + sep)) throw new Error("hors du projet");
    const contenu = await readFile(fichier);
    reponse.writeHead(200, { "Content-Type": TYPES[extname(fichier)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    reponse.end(contenu);
  } catch {
    reponse.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    reponse.end("Introuvable");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Strategos Senki : http://localhost:${PORT}`));
