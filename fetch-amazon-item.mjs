#!/usr/bin/env node
// One-off lookup against Amazon's Creators API (the OAuth2 API that replaced PA-API 5) for a
// single ASIN, so product-page content can be checked against Amazon's own data instead of
// third-party listings. Not part of the AtroPIM export pipeline; run by hand.
//
//   node fetch-amazon-item.mjs B0DC91H3JK
//
// Needs AMAZON_CREATORS_CLIENT_ID, AMAZON_CREATORS_CLIENT_SECRET and AMAZON_PARTNER_TAG in
// .env.local (git-ignored). Credential "version" (3.1/3.2/3.3) only selects which regional
// token endpoint to call; the token itself works against any marketplace.
import { readFileSync } from "node:fs";

function loadEnvLocal() {
  try {
    const text = readFileSync(new URL("./.env.local", import.meta.url), "utf8");
    for (const line of text.split("\n")) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
    }
  } catch {
    // No .env.local yet; rely on the real environment.
  }
}
loadEnvLocal();

const TOKEN_URL = process.env.AMAZON_CREATORS_TOKEN_URL || "https://api.amazon.com/auth/o2/token";
const API_URL = "https://creatorsapi.amazon/catalog/v1/getItems";
const MARKETPLACE = process.env.AMAZON_MARKETPLACE || "www.amazon.com";

const clientId = process.env.AMAZON_CREATORS_CLIENT_ID;
const clientSecret = process.env.AMAZON_CREATORS_CLIENT_SECRET;
const partnerTag = process.env.AMAZON_PARTNER_TAG;

const asin = process.argv[2];
if (!asin) {
  console.error("Usage: node fetch-amazon-item.mjs <ASIN>");
  process.exit(1);
}
if (!clientId || !clientSecret || !partnerTag) {
  console.error(
    "Missing AMAZON_CREATORS_CLIENT_ID / AMAZON_CREATORS_CLIENT_SECRET / AMAZON_PARTNER_TAG in .env.local",
  );
  process.exit(1);
}

async function getAccessToken() {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
      scope: "creatorsapi::default",
    }),
  });
  const body = await res.json();
  if (!res.ok || !body.access_token) {
    throw new Error(`Token request failed (${res.status}): ${JSON.stringify(body)}`);
  }
  return body.access_token;
}

async function getItems(accessToken, itemIds) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "x-marketplace": MARKETPLACE,
    },
    body: JSON.stringify({
      itemIds,
      itemIdType: "ASIN",
      marketplace: MARKETPLACE,
      partnerTag,
      languagesOfPreference: ["en_US"],
      resources: [
        "itemInfo.title",
        "itemInfo.features",
        "itemInfo.productInfo",
        "itemInfo.byLineInfo",
        "itemInfo.classifications",
        "images.primary.large",
        "images.variants.large",
        "offersV2.listings.price",
        "offersV2.listings.availability",
      ],
    }),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response (${res.status}): ${text.slice(0, 500)}`);
  }
  if (!res.ok) {
    throw new Error(`GetItems failed (${res.status}): ${JSON.stringify(body)}`);
  }
  return body;
}

const accessToken = await getAccessToken();
const result = await getItems(accessToken, [asin]);
console.log(JSON.stringify(result, null, 2));
