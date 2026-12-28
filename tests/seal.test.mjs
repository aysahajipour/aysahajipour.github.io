// Runs the real sealing script against a stand-in for Supabase: nothing leaves this machine.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const SECRET = "sb_secret_test";

async function seal({ leaky = false } = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "seal-"));
  const out = path.join(dir, "out/showcase");
  await cp("public/showcase", out, { recursive: true, filter: from => !from.includes("previews") });
  // The build takes the comments out; one of them names the placeholders.
  await writeFile(path.join(out, "loader.js"), (await readFile(path.join(out, "loader.js"), "utf8")).replace(/^\/\*[\s\S]*?\*\//, ""));
  const stored = new Map(), users = new Set();
  const server = createServer((q, r) => {
    const parts = [];
    q.on("data", d => parts.push(d)).on("end", () => {
      const name = q.url.split("/").pop(), answer = (code, body = "{}") => { r.writeHead(code); r.end(body); };
      if (q.url.startsWith("/storage/v1/bucket")) return answer(q.headers.apikey === SECRET ? 200 : 403);
      if (q.url.includes("/object/authenticated/")) return leaky || q.headers.authorization === "Bearer member" ? answer(200, stored.get(name)) : answer(400);
      if (q.url.includes("/object/public/")) return answer(400);
      if (q.url.startsWith("/storage/v1/object/demos/")) { stored.set(name, Buffer.concat(parts).toString()); return answer(200); }
      if (q.url.startsWith("/auth/v1/admin/users")) { if (q.method === "DELETE") users.delete(name); else users.add("u1"); return answer(200, '{"id":"u1"}'); }
      if (q.url.startsWith("/auth/v1/token")) return answer(200, '{"access_token":"member"}');
      answer(404);
    });
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  const env = { PATH: process.env.PATH, NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${server.address().port}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_test", SUPABASE_SERVICE_ROLE_KEY: SECRET };
  const code = await new Promise(done => spawn(process.execPath, [path.resolve("scripts/seal-demos.mjs")], { cwd: dir, env }).on("close", done));
  server.close();
  const files = (await readdir(out, { recursive: true })).map(f => f.replaceAll("\\", "/"));
  const pages = await Promise.all(files.filter(f => /^[a-z-]+\/index\.html$/.test(f)).map(f => readFile(path.join(out, f), "utf8")));
  await rm(dir, { recursive: true });
  return { code, files, pages, stored, users };
}

test("sealed samples leave only the loader on the site", async () => {
  const { code, files, pages, stored, users } = await seal();
  assert.equal(code, 0);
  assert.equal(pages.length, 40, "ten samples in four languages");
  assert.equal(stored.size, 40);
  assert.equal(users.size, 0, "the test user is removed again");
  assert.deepEqual(files.filter(f => /^[a-z-]+\/(app\.js|style\.css|look-\d\.css)$/.test(f)), []);
  for (const page of pages) { assert.match(page, /data-demo-file="[a-z-]+\.[0-9a-f]{12}\.html"/); assert.ok(!page.includes(SECRET)); }
});

test("the release stops when a sample can be read without an account", async () => {
  const { code, pages } = await seal({ leaky: true });
  assert.equal(code, 1);
  assert.ok(pages.every(p => !p.includes("data-demo-file")), "nothing was swapped");
});
