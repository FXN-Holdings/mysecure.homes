/**
 * The contact form's server side: settings, checks, limits and sending (through Resend's HTTP API).
 *
 * Settings, from the environment or .env.local (read per request, so adding them needs no rebuild or restart):
 *   RESEND_API_KEY      a Resend key allowed to send from the address below
 *   CONTACT_FROM_EMAIL  sender on a domain verified in Resend
 *   CONTACT_TO_EMAIL    inbox that receives the messages
 * While any of them is missing the page shows its email links instead of the form.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { siteConfig } from "@/config/site";

const KEYS = ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL"] as const;
type Settings = Record<(typeof KEYS)[number], string>;

export function contactSettings(): Settings | null {
  let file: NodeJS.Dict<string> = {};
  try {
    file = parseEnv(readFileSync(resolve(".env.local"), "utf8"));
  } catch {
    // No file: the environment alone decides.
  }
  const values = KEYS.map((key) => [key, (process.env[key] || file[key] || "").trim()] as const);
  return values.every(([, value]) => value) ? (Object.fromEntries(values) as Settings) : null;
}

export const LIMITS = { name: 100, email: 254, message: 5000 } as const;

export interface ContactValues {
  topic: string;
  name: string;
  email: string;
  message: string;
}
export type ContactErrors = Partial<Record<keyof ContactValues | "form", string>>;

export function readContact(data: FormData): ContactValues {
  const text = (key: string) => {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    topic: text("topic"),
    name: text("name").replace(/\s+/g, " "),
    email: text("email"),
    message: text("message"),
  };
}

/** `template` is the text the form itself put in the message box; sending it back unchanged counts as empty. */
export function checkContact(
  values: ContactValues,
  topics: string[],
  template: string,
): ContactErrors {
  const errors: ContactErrors = {};
  const squash = (s: string) => s.replace(/\s+/g, "");
  if (!topics.includes(values.topic)) errors.topic = "Choose what your message is about.";
  if (!values.name) errors.name = "Enter your name.";
  else if (values.name.length > LIMITS.name)
    errors.name = `Use ${LIMITS.name} characters or fewer.`;
  if (!values.email) errors.email = "Enter your email address so we can reply.";
  else if (
    values.email.length > LIMITS.email ||
    !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(values.email)
  )
    errors.email = "Enter an email address like name@example.com.";
  if (!values.message || squash(values.message) === squash(template))
    errors.message = "Write your message.";
  else if (values.message.length > LIMITS.message)
    errors.message = `Shorten your message to ${LIMITS.message} characters. It has ${values.message.length}.`;
  return errors;
}

// Sends per visitor and for the whole site. Held in memory only, and forgotten after an hour.
const HOUR = 3_600_000;
const sent = new Map<string, number[]>();

function allowed(key: string, max: number, now: number) {
  const recent = (sent.get(key) ?? []).filter((time) => now - time < HOUR);
  sent.set(key, recent);
  return recent.length < max;
}

export function withinLimits(ip: string, now = Date.now()) {
  for (const [key, times] of sent) if (times.every((time) => now - time >= HOUR)) sent.delete(key);
  if (!allowed(`ip:${ip}`, 5, now) || !allowed("all", 60, now)) return false;
  sent.get(`ip:${ip}`)!.push(now);
  sent.get("all")!.push(now);
  return true;
}

export async function sendContact(values: ContactValues, subject: string, settings: Settings) {
  const base = process.env.RESEND_BASE_URL || "https://api.resend.com";
  try {
    const response = await fetch(`${base}/emails`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${settings.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: settings.CONTACT_FROM_EMAIL,
        to: [settings.CONTACT_TO_EMAIL],
        reply_to: values.email,
        subject: `[${siteConfig.name}] ${subject}`,
        text: `From: ${values.name} <${values.email}>\nSubject: ${subject}\n\n${values.message}\n\n--\nSent with the contact form on ${siteConfig.name}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    // Status only: the log must not collect what people wrote.
    if (!response.ok) console.error(`[contact] Resend answered ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error(`[contact] could not reach Resend: ${(error as Error).name}`);
    return false;
  }
}
