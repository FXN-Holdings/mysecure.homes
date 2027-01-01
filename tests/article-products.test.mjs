import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "vite";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";

test("Strapi product markers use the article card and never leak into the page", async (t) => {
  const server = await createServer({
    configFile: false,
    resolve: { alias: { "@": process.cwd() + "/src" } },
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { placeArticleProducts, productSlot } = await server.ssrLoadModule(
    "/src/lib/article-products.ts",
  );
  const processor = await createMarkdownProcessor();
  const marker = "::product:ring-wired-doorbell-plus-with-2k-video::";
  const render = async (body) =>
    placeArticleProducts("chime-guide", (await processor.render(body)).code);
  const { html, products } = await render(
    ["## Chimes", "Check the model.", marker, marker, "Next step."].join("\n\n"),
  );
  assert.equal(products.length, 1);
  assert.match(products[0].title, /Ring Wired Doorbell Plus/i);
  assert.equal(html.split(productSlot).length, 2);
  assert.ok(html.indexOf("Check the model.") < html.indexOf(productSlot));
  assert.ok(html.indexOf(productSlot) < html.indexOf("Next step."));
  assert.ok(!html.includes("::product:"));
  for (const body of ["::product:unknown-item::", "## FAQs\n\n" + marker]) {
    const result = await render(body);
    assert.equal(result.products.length, 0);
    assert.ok(!result.html.includes("::product:"));
  }
});
