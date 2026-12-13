#!/usr/bin/env node
/**
 * Genera blog/carlos-gutierrez-blog.pdf a partir de blog/index.html
 * usando Chromium en modo headless y el protocolo DevTools.
 *
 * Uso:
 *   node tools/build-pdf.mjs
 *   CHROME=/usr/bin/google-chrome node tools/build-pdf.mjs
 */

import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(ROOT, "blog", "carlos-gutierrez-blog.pdf");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

function findChrome() {
  const candidates = [
    process.env.CHROME,
    "chromium",
    "chromium-browser",
    "google-chrome",
    "google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (candidate.includes("/")) {
      if (existsSync(candidate)) return candidate;
    } else {
      return candidate; // se resuelve con PATH al lanzar
    }
  }
  throw new Error("No encontré Chromium. Instálalo o define la variable CHROME.");
}

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      let path = decodeURIComponent(url.pathname);
      if (path.endsWith("/")) path += "index.html";
      const filePath = join(ROOT, path);
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      const body = await readFile(filePath);
      res.writeHead(200, {
        "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  });
  return new Promise((resolveServer, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolveServer({ server, port });
    });
  });
}

function launchChrome(binary, port, profileDir) {
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--hide-scrollbars",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "about:blank",
  ];
  const child = spawn(binary, args, { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
    if (stderr.length > 4000) stderr = stderr.slice(-4000);
  });
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`Chromium terminó con código ${code}.\n${stderr}`);
    }
  });
  return child;
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return res.json();
    } catch {
      /* todavía no está listo */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Chromium no abrió el puerto de depuración a tiempo.");
}

function connect(wsUrl) {
  return new Promise((resolveSocket, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.addEventListener("open", () => resolveSocket(ws));
    ws.addEventListener("error", reject);
  });
}

let messageId = 0;
function send(ws, method, params = {}) {
  return new Promise((resolveMessage, reject) => {
    const id = ++messageId;
    const onMessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id !== id) return;
      ws.removeEventListener("message", onMessage);
      if (data.error) reject(new Error(JSON.stringify(data.error)));
      else resolveMessage(data.result);
    };
    ws.addEventListener("message", onMessage);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const binary = findChrome();
  const { server, port: httpPort } = await startServer();
  const debugPort = 9300 + Math.floor(Math.random() * 300);
  const profileDir = await mkdtemp(join(tmpdir(), "cg-pdf-"));
  const chrome = launchChrome(binary, debugPort, profileDir);

  try {
    const version = await waitForDevTools(debugPort);
    const pageUrl = `http://127.0.0.1:${httpPort}/blog/`;
    const target = await (
      await fetch(
        `http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(pageUrl)}`,
        { method: "PUT" },
      )
    ).json();

    const ws = await connect(target.webSocketDebuggerUrl);
    await send(ws, "Page.enable");
    await send(ws, "Runtime.enable");

    const loaded = new Promise((resolveLoad) => {
      const onMessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.method === "Page.loadEventFired") {
          ws.removeEventListener("message", onMessage);
          resolveLoad();
        }
      };
      ws.addEventListener("message", onMessage);
    });

    await send(ws, "Emulation.setEmulatedMedia", {
      media: "print",
      features: [{ name: "prefers-color-scheme", value: "light" }],
    });
    await send(ws, "Page.navigate", { url: pageUrl });
    await loaded;
    await send(ws, "Runtime.evaluate", {
      expression: "document.fonts.ready.then(() => true)",
      awaitPromise: true,
    });
    await wait(600);
    await send(ws, "Emulation.setEmulatedMedia", { media: "" });

    const pdf = await send(ws, "Page.printToPDF", {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      transferMode: "ReturnAsBase64",
    });

    await writeFile(OUTPUT, Buffer.from(pdf.data, "base64"));
    ws.close();
    await fetch(`http://127.0.0.1:${debugPort}/json/close/${target.id}`);

    const { size } = await import("node:fs").then((fs) =>
      fs.promises.stat(OUTPUT),
    );
    console.log(`PDF generado: ${OUTPUT}`);
    console.log(`Tamaño: ${(size / 1024).toFixed(0)} KB`);
    console.log(`Navegador: ${version.Browser ?? binary}`);
  } finally {
    chrome.kill("SIGTERM");
    server.close();
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
