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
