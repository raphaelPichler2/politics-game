// Shared by the three pages: talking to the server and a very small Markdown renderer.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
function md(text) {
  const out = []; let list = false;
  for (const raw of String(text || "").split("\n")) {
    const l = raw.trimEnd();
    if (/^\s*[-*] /.test(l)) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`); continue; }
    if (list) { out.push("</ul>"); list = false; }
    if (/^#{1,4} /.test(l)) { const n = Math.min(4, l.match(/^#+/)[0].length + 1); out.push(`<h${n}>${inline(l.replace(/^#+ /, ""))}</h${n}>`); }
    else if (/^\|/.test(l)) { if (!/^\|[\s:-]+\|/.test(l)) out.push(`<div class="trow">${l.split("|").slice(1, -1).map(c => `<span>${inline(c.trim())}</span>`).join("")}</div>`); }
    else if (l.trim()) out.push(`<p>${inline(l)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("");
}
async function call(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({ error: "Keine Antwort vom Server." }));
  if (!r.ok) { const e = new Error(j.error || "Fehler"); e.status = r.status; throw e; }
  return j;
}
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };

// Icons and the strength medal from the design (winterball-html, Komponenten).
const svg = (d, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0">${d}</svg>`;
const ICON = {
  vote: '<path d="M4 13h16v7H4z"></path><path d="M8 16h8"></path><path d="M8 13V4h8v9"></path><path d="M10.2 8.2l1.4 1.4 2.4-2.8"></path>',
  me: '<rect x="5" y="3" width="14" height="18"></rect><circle cx="12" cy="9.5" r="2.5"></circle><path d="M8.5 17c.6-2.2 1.9-3.2 3.5-3.2s2.9 1 3.5 3.2"></path>',
  guests: '<circle cx="9" cy="8" r="3"></circle><path d="M3.5 19c.5-3.6 2.6-5.5 5.5-5.5s5 1.9 5.5 5.5"></path><path d="M15 5.3a3 3 0 0 1 0 5.4M17 14c2 .7 3.2 2.4 3.5 5"></path>',
  env: '<rect x="3" y="6" width="18" height="13"></rect><path d="M3 7l9 7 9-7"></path>',
  rules: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v14.5"></path>',
  dawn: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v3M4.9 8.9l2 2M19.1 8.9l-2 2"></path>',
  hide: '<path d="M4 4l16 16M9.5 5.8A9.5 9.5 0 0 1 21 12a13 13 0 0 1-2.5 3.4M6.3 7.7A12.5 12.5 0 0 0 3 12c2 3.8 5.2 6 9 6 1.3 0 2.5-.3 3.6-.7"></path>',
  eye: '<path d="M3 12c2-3.8 5.2-6 9-6s7 2.2 9 6c-2 3.8-5.2 6-9 6s-7-2.2-9-6z"></path><circle cx="12" cy="12" r="2.6"></circle>',
  star: '<path d="M12 3l2.6 5.7 6.2.7-4.6 4.2 1.3 6.1L12 16.6l-5.5 3.1 1.3-6.1-4.6-4.2 6.2-.7z"></path>',
  next: '<path d="M9 5l7 7-7 7"></path>', back: '<path d="M15 5l-7 7 7 7"></path>',
};
const icon = (k, s) => svg(ICON[k], s);
// kind: "own" (paper), "mine" (gold, only you know), "unknown" (dashed ?)
function medal(n, kind = "own", size = 104) {
  if (n === null || n === undefined || kind === "unknown")
    return `<svg width="${size}" height="${size}" viewBox="0 0 104 104" role="img" aria-label="Stärke unbekannt" style="flex-shrink:0"><circle cx="52" cy="52" r="42" fill="#0E1B18" stroke="#5F8073" stroke-width="2.5" stroke-dasharray="7 6.194"></circle><text x="52" y="67" text-anchor="middle" font-family="'Yeseva One', Georgia, serif" font-size="44" fill="#B9CBC1">?</text></svg>`;
  const c = kind === "mine" ? "#F0C566" : "#F1F3EA";
  return `<svg width="${size}" height="${size}" viewBox="0 0 104 104" role="img" aria-label="Stärke ${n}" style="flex-shrink:0"><circle cx="52" cy="52" r="42" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 10.995"></circle><circle cx="52" cy="52" r="40" fill="${c}"></circle><circle cx="52" cy="52" r="35" fill="none" stroke="#17332C" stroke-width="1"></circle><text x="52" y="67" text-anchor="middle" font-family="'Yeseva One', Georgia, serif" font-size="44" fill="#0E1B18">${n}</text></svg>`;
}
const SEAL = `<svg width="290" height="196" viewBox="0 0 280 190" role="img" aria-label="Versiegelter Umschlag" style="max-width:100%;height:auto"><rect x="2" y="2" width="276" height="186" fill="#F1F3EA"></rect><path d="M2 188L112 98M278 188L168 98" stroke="#A9B8AC" stroke-width="2"></path><path d="M2 2L140 122L278 2Z" fill="#DDE3D6" stroke="#A9B8AC" stroke-width="2"></path><g transform="translate(80 56)"><g class="stamp"><path d="M112.8 48.3Q117.0 60.0 114.6 72.6Q112.2 85.1 104.3 95.4Q96.4 105.6 84.8 111.8Q73.2 118.0 60.2 117.2Q47.1 116.4 35.1 111.4Q23.0 106.4 17.9 94.5Q12.9 82.7 8.6 71.3Q4.3 60.0 5.3 47.1Q6.4 34.2 15.4 24.7Q24.4 15.3 35.6 8.8Q46.8 2.3 59.3 5.4Q71.8 8.4 83.3 12.4Q94.8 16.4 101.7 26.5Q108.7 36.6 112.8 48.3Z" fill="#B9342A"></path><circle cx="60" cy="60" r="38" fill="#A02A21"></circle><circle cx="60" cy="60" r="38" fill="none" stroke="#DB5D50" stroke-width="2"></circle><text x="60" y="76" text-anchor="middle" font-family="'Yeseva One', Georgia, serif" font-size="44" fill="#FFE3DC">W</text></g></g></svg>`;
const CANDLE = `<svg width="110" height="159" viewBox="0 0 120 174" aria-hidden="true"><path d="M60 60c-9-9 9-15 0-25s8-14 1-25" fill="none" stroke="#5F8073" stroke-width="3" stroke-linecap="round"></path><path d="M60 62v13" stroke="#0E1B18" stroke-width="3" stroke-linecap="round"></path><path d="M43 78q17-8 34 0v68H43z" fill="#8FA69A"></path><path d="M22 146h76l-10 18H32z" fill="#3B5A4F"></path></svg>`;
