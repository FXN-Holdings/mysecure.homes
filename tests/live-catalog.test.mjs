import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

test("deploys retain live prices and failed publication restores the catalog and chart", (t) => {
  const root = mkdtempSync(tmpdir() + "/catalog-");
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ["scripts", "src/lib", "data", "bin"])
    mkdirSync(root + "/" + dir, { recursive: true });
  const script = "scripts/publish-live-catalog.sh";
  for (const name of [script, "src/lib/price-history-build.mjs"])
    copyFileSync(new URL("../" + name, import.meta.url), root + "/" + name);
  writeFileSync(root + "/bin/curl", '#!/bin/sh\nexit "$RESULT"\n', { mode: 0o755 });
  const catalog = (price) =>
    JSON.stringify({
      products: [{ id: 1, slug: "lock" }],
      direct_links: [
        {
          product_id: 1,
          retailer: "eBay",
          checked_at: new Date().toISOString().slice(0, 10),
          price,
        },
      ],
    });
  const publish = (result, ...args) =>
    spawnSync("bash", [script, ...args], {
      cwd: root,
      env: { ...process.env, PATH: root + "/bin:" + process.env.PATH, RESULT: String(result) },
    }).status;
  const live = root + "/data/catalog.live.json";
  writeFileSync(root + "/data/catalog.json", catalog(30));
  assert.equal(publish(0), 0);
  writeFileSync(root + "/approved", catalog(29));
  assert.equal(publish(0, "--from", "approved"), 0);
  assert.equal(publish(0), 0);
  writeFileSync(root + "/approved", catalog(28));
  assert.equal(publish(1, "--from", "approved"), 1);
  assert.equal(readFileSync(live, "utf8"), catalog(29));
  assert.equal(JSON.parse(readFileSync(live + ".history")).lock[0].price, 29);
});
