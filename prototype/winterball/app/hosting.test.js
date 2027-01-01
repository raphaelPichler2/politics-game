// What the internet does to the server: odd requests, restarts, the invitation link. node --test app/hosting.test.js
const test = require("node:test"), assert = require("node:assert"), os = require("os"), path = require("path"), fs = require("fs"), http = require("http");
const { spawn } = require("child_process");
const PORT = 18000 + process.pid % 2000, base = `http://localhost:${PORT}`;
const start = async () => { // a real process with an empty disk, like a fresh start on Render
  const p = spawn(process.execPath, [path.join(__dirname, "server.js"), String(PORT)], { env: { ...process.env, DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), "wb-")), HOST_PIN: "123456", INVITE: "schnee 42", RENDER_EXTERNAL_URL: "", KEEP_AWAKE_URL: "" }, stdio: ["ignore", "pipe", "ignore"] });
  await new Promise((ok, no) => { p.stdout.once("data", ok); p.once("exit", () => no(new Error("server did not start"))); }); return p;
};
const stop = p => new Promise(r => { if (p.exitCode !== null || p.signalCode) return r(); p.once("exit", r); p.kill(); });
const raw = p => new Promise((ok, no) => http.get({ port: PORT, host: "localhost", path: p, agent: false }, r => { r.resume(); ok(r.statusCode); }).on("error", no)); // fetch would tidy up the path
const post = async (p, b) => { const r = await fetch(base + p, { method: "POST", body: JSON.stringify(b) }); return { ...(await r.json()), http: r.status }; };

test("odd addresses get an error and the server keeps running", async () => {
  const p = await start();
  try {
    for (const x of ["/fonts", "/fonts/", "//", "///", "/a//", "/%", "/../server.js"]) { const c = await raw(x); assert.ok(c >= 400 && c < 500, `${x}: ${c}`); }
    assert.strictEqual(await raw("/"), 200); assert.strictEqual(await raw("/host"), 200);
  } finally { await stop(p); }
});

test("the host gets the invitation word for the guests' link", async () => {
  const p = await start();
  try {
    assert.strictEqual((await post("/api/join", { name: "Ohne" })).http, 400);
    assert.strictEqual((await post("/api/host", { pin: "123456" })).invite, "schnee 42");
    assert.strictEqual((await post("/api/join", { name: "Mit", invite: "schnee 42" })).http, 200);
  } finally { await stop(p); }
});

test("after a restart the game has another id; the restored copy brings back the id and the phones' keys", async () => {
  let p = await start();
  try {
    const g = await post("/api/join", { name: "Gast1", invite: "schnee 42" }), id = (await post("/api/host", { pin: "123456" })).gameId;
    const copy = await post("/api/host/backup", { pin: "123456" }); delete copy.http;
    assert.ok(id); assert.strictEqual(copy.gameId, id);
    await stop(p); p = await start();
    assert.strictEqual((await post("/api/me", { key: g.key })).http, 401);
    assert.notStrictEqual((await post("/api/host", { pin: "123456" })).gameId, id);
    assert.strictEqual((await post("/api/host/restore", { pin: "123456", state: copy })).gameId, id);
    assert.strictEqual((await post("/api/me", { key: g.key })).name, "Gast1");
  } finally { await stop(p); }
});

test("a late save for the old role doesn't land in the new role's envelope", async () => {
  const p = await start();
  try {
    const g = await post("/api/join", { name: "Gast1", invite: "schnee 42" }), h = await post("/api/host", { pin: "123456" }), gid = h.guests[0].gid;
    await post("/api/host/pin", { pin: "123456", gid, role: "waiter" });
    const ok = await post("/api/envelope", { key: g.key, role: "waiter", envelope: { back: "p" } }); assert.strictEqual(ok.envelope.back, "p");
    await post("/api/host/pin", { pin: "123456", gid, role: "senator" });
    const late = await post("/api/envelope", { key: g.key, role: "waiter", envelope: { back: "p" } });
    assert.strictEqual(late.role, "senator"); assert.strictEqual(late.envelope, null);
  } finally { await stop(p); }
});
