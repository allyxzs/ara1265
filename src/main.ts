import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { demo, graficoSvg, parseInput } from "./core.ts";
import { PAGE } from "./pagina.ts";
const PORT = 12650;
function report(r: any): string {
  const lines = ["ARA 1265 Team Manager — demo (fictional teams) (2026-12-17)",
    `Teams: ${r.summary.teams} · People: ${r.summary.people} · Avg utilization: ${r.summary.avgUtilizationPct}% · Overloaded: ${r.summary.overloaded.join(", ") || "none"}`, ""];
  for (const i of r.items) lines.push(`  ${i.name.padEnd(12)} ${String(i.score).padStart(5)}%  ${i.status.padEnd(9)} ${i.detail}`);
  return lines.join("\n");
}
const [cmd, arg] = process.argv.slice(2);
if (!cmd || cmd === "demo") console.log(report(demo()));
else if (cmd === "--version") console.log("ara1265 1.0.0");
else if (cmd === "grafico") { const svg = graficoSvg(); if (arg) writeFileSync(arg, svg); else process.stdout.write(svg); }
else if (cmd === "analyze") {
  if (!arg) { console.error("usage: ara1265 analyze <teams.json> [--json]"); process.exit(2); }
  try { const r = parseInput(readFileSync(arg, "utf8")); console.log(process.argv.includes("--json") ? JSON.stringify(r, null, 2) : report(r)); }
  catch (e: any) { console.error("error: " + e.message); process.exit(1); }
} else if (cmd === "serve") {
  createServer((req, res) => {
    const send = (code: number, body: string, ct = "application/json") => { res.writeHead(code, { "Content-Type": ct }); res.end(body); };
    if (req.method === "GET" && req.url === "/") return send(200, PAGE, "text/html; charset=utf-8");
    if (req.method === "GET" && req.url === "/api/health") return send(200, JSON.stringify({ ok: true, agente: "ara1265", porta: PORT }));
    if (req.method === "GET" && req.url === "/api/demo") return send(200, JSON.stringify(demo()));
    if (req.method === "POST" && req.url === "/api/analyze") {
      let body = ""; req.on("data", (c) => (body += c)); req.on("end", () => {
        try { send(200, JSON.stringify(parseInput(body))); } catch (e: any) { send(400, JSON.stringify({ error: e.message })); }
      }); return;
    }
    send(404, JSON.stringify({ error: "not found" }));
  }).listen(PORT, "127.0.0.1", () => console.log(`ARA 1265 at http://127.0.0.1:${PORT}/`));
} else { console.error("unknown command: " + cmd); process.exit(2); }
