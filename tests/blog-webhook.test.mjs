import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanMarkdown,
  internalSlug,
  isAuthorized,
  receiveArticle,
} from "../src/lib/blog-webhook.ts";

const settings = { secret: "s3cret", token: "strapi-token", url: "https://strapi.test" };
const article = {
  id: 1,
  title: "Door Sensors",
  slug: "door-sensors",
  metaDescription: "How to choose one.",
  content_markdown: "# Door Sensors\n\nIntro.\n\n## Fit it\n\nText.",
  heroImageUrl: "https://cdn.test/hero.jpg",
  heroImageAlt: "A sensor",
  keywords: "door sensor",
};

function strapi({ draft = [], published = [], create = 201, image = 200 } = {}) {
  const calls = [];
  const http = async (address, init = {}) => {
    const url = new URL(address);
    calls.push({ url, init });
    if (url.host === "cdn.test")
      return new Response("jpg", { status: image, headers: { "content-type": "image/jpeg" } });
    assert.equal(init.headers.Authorization, "Bearer strapi-token");
    if (url.pathname === "/api/channels") return Response.json({ data: [{ documentId: "chan" }] });
    if (url.pathname === "/api/upload") return Response.json([{ id: 7, url: "/uploads/h.jpg" }]);
    if (init.method === "POST") {
      if (create !== 201) return new Response("no", { status: create });
      draft = [{ documentId: "new" }];
      return Response.json({ data: { documentId: "new", publishedAt: null } }, { status: 201 });
    }
    return Response.json({
      data: url.searchParams.get("status") === "draft" ? draft : published,
    });
  };
  const writes = () =>
    calls.filter((c) => c.url.pathname === "/api/articles" && c.init.method === "POST");
  return { http, calls, writes };
}

test("accepts the token in either header and nothing else", () => {
  const ok = (headers) => isAuthorized(new Headers(headers), "s3cret");
  assert.ok(ok({ authorization: "Bearer s3cret" }));
  assert.ok(ok({ "x-api-key": "s3cret" }));
  assert.ok(!ok({}));
  assert.ok(!ok({ authorization: "Bearer other" }));
  assert.ok(!isAuthorized(new Headers(), ""));
});

test("removes the repeated title and script tags only", () => {
  assert.equal(
    cleanMarkdown('<script type="application/ld+json">{}</script>\n# T\n\nA\n\n## B'),
    "A\n\n## B",
  );
  assert.equal(cleanMarkdown("## First\n\nA"), "## First\n\nA");
});

test("saves a draft on the website's channel, with its cover", async () => {
  const s = strapi();
  const result = await receiveArticle(article, settings, s.http);
  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  const [write] = s.writes();
  assert.equal(write.url.searchParams.get("status"), "draft");
  const { data } = JSON.parse(write.init.body);
  assert.deepEqual(data.channels, { set: ["chan"] });
  assert.equal(data.publicSlug, "door-sensors");
  assert.equal(data.slug, internalSlug("door-sensors"));
  assert.equal(data.contentMarkdown, "Intro.\n\n## Fit it\n\nText.");
  assert.equal(data.cover, 7);
  assert.equal(data.coverUrl, "https://strapi.test/uploads/h.jpg");
  // The Strapi token stays with Strapi.
  const image = s.calls.find((c) => c.url.host === "cdn.test");
  assert.equal(image.init.headers, undefined);
});

test("never writes over a draft or a published article", async () => {
  for (const state of [{ draft: [{ documentId: "a" }] }, { published: [{ documentId: "a" }] }]) {
    const s = strapi(state);
    assert.equal((await receiveArticle(article, settings, s.http)).body.success, true);
    assert.equal(s.writes().length, 0);
  }
});

test("the same article twice at once makes one draft", async () => {
  const s = strapi();
  await Promise.all([1, 2].map(() => receiveArticle(article, settings, s.http)));
  assert.equal(s.writes().length, 1);
});

test("a missing cover does not stop the draft", async () => {
  const s = strapi({ image: 404 });
  assert.equal((await receiveArticle(article, settings, s.http)).body.success, true);
  assert.equal("cover" in JSON.parse(s.writes()[0].init.body).data, false);
});

test("reports a bad article and a Strapi refusal", async () => {
  const s = strapi();
  for (const bad of [null, {}, { ...article, slug: "../x" }, { ...article, content_markdown: "" }])
    assert.equal((await receiveArticle(bad, settings, s.http)).status, 400);
  assert.equal(s.calls.length, 0);
  const refused = await receiveArticle(article, settings, strapi({ create: 403 }).http);
  assert.equal(refused.status, 502);
  assert.match(refused.body.error, /403/);
});
