export interface Team { name: string; members: number; capacityH: number; allocatedH: number; shiftsCovered: number; shiftsNeeded: number; onCall: number }
export const DEMO: Team[] = [
  { name: "Platform", members: 6, capacityH: 240, allocatedH: 262, shiftsCovered: 14, shiftsNeeded: 14, onCall: 2 },
  { name: "Product", members: 8, capacityH: 320, allocatedH: 288, shiftsCovered: 10, shiftsNeeded: 10, onCall: 1 },
  { name: "Support AM", members: 5, capacityH: 200, allocatedH: 196, shiftsCovered: 15, shiftsNeeded: 15, onCall: 3 },
  { name: "Support PM", members: 4, capacityH: 160, allocatedH: 118, shiftsCovered: 11, shiftsNeeded: 15, onCall: 1 },
  { name: "Data", members: 4, capacityH: 160, allocatedH: 171, shiftsCovered: 8, shiftsNeeded: 10, onCall: 2 },
  { name: "Design", members: 3, capacityH: 120, allocatedH: 84, shiftsCovered: 5, shiftsNeeded: 5, onCall: 0 },
];
function num(t: any, k: string, lo: number, hi: number): number {
  const v = t?.[k];
  if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) throw new Error(`${t?.name ?? "?"}: ${k} must be ${lo}..${hi}`);
  return v;
}
export function analyze(teams: any) {
  if (!Array.isArray(teams) || teams.length === 0) throw new Error("teams must be a non-empty array");
  const items = teams.map((t: any) => {
    if (!t || typeof t.name !== "string" || !t.name.trim()) throw new Error("each team needs a name");
    const members = num(t, "members", 1, 10000), cap = num(t, "capacityH", 1, 100000), alloc = num(t, "allocatedH", 0, 100000);
    const covered = num(t, "shiftsCovered", 0, 1000), needed = num(t, "shiftsNeeded", 0, 1000), onCall = num(t, "onCall", 0, 1000);
    const util = Math.round((alloc / cap) * 1000) / 10;
    const coverage = needed === 0 ? 100 : Math.round((covered / needed) * 1000) / 10;
    const flags: string[] = [];
    if (util > 100) flags.push(`overloaded by ${Math.round(alloc - cap)}h`);
    else if (util < 65) flags.push(`${Math.round(cap - alloc)}h idle capacity`);
    if (coverage < 100) flags.push(`${needed - covered} shifts uncovered`);
    if (onCall === 0) flags.push("nobody on call");
    const status = util > 100 || coverage < 85 ? "attention" : "ok";
    return { name: t.name, score: util, status, members, capacityH: cap, allocatedH: alloc, coveragePct: coverage,
      detail: `${members} people · ${alloc}/${cap}h · shifts ${covered}/${needed} (${coverage}%) · on call ${onCall}` + (flags.length ? " · " + flags.join("; ") : " · balanced") };
  });
  const people = items.reduce((s, i) => s + i.members, 0);
  const avg = Math.round((items.reduce((s, i) => s + i.score, 0) / items.length) * 10) / 10;
  const overloaded = items.filter((i) => i.score > 100).map((i) => i.name);
  return { items, stats: [String(items.length), String(people), avg + "%", String(overloaded.length)],
    summary: { teams: items.length, people, avgUtilizationPct: avg, overloaded } };
}
export function demo() { return analyze(DEMO.map((t) => ({ ...t }))); }
export function graficoSvg(r: any = demo()): string {
  let bars = "";
  r.items.forEach((it: any, i: number) => {
    const y = 70 + i * 44, w = Math.round(Math.min(it.score, 130) * 4.4 * 10) / 10;
    bars += `<text x="30" y="${y + 18}" fill="#f4f1ea" font-size="16">${it.name}</text><rect x="190" y="${y}" width="${w}" height="24" rx="8" fill="#5eead4"/><text x="${200 + w}" y="${y + 18}" fill="#5eead4" font-size="16">${it.score}%</text>\n`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 ${90 + r.items.length * 44}"><rect width="100%" height="100%" fill="#071a17"/><text x="30" y="40" fill="#5eead4" font-size="24" font-weight="bold">ARA 1265 · Utilization by team</text>\n${bars}</svg>\n`;
}
export function parseInput(text: string) {
  const data = JSON.parse(text);
  return analyze(Array.isArray(data) ? data : data.teams);
}
