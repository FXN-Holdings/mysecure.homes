/**
 * The contact form's server side: settings, checks, limits and sending (through Google Workspace's SMTP relay).
 *
 * Settings, from the environment or .env.local (read per request, so a change needs no rebuild or restart):
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS   the mail server and its login (port 587 when not given)
 *   CONTACT_FROM_EMAIL                           sender, on a domain that login may send for
 *   CONTACT_TO_EMAIL                             inbox that receives the messages
 * While any of them is missing the page shows its email links instead of the form.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

const KEYS = [
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "CONTACT_FROM_EMAIL",
  "CONTACT_TO_EMAIL",
] as const;
type Settings = Record<(typeof KEYS)[number], string> & { port: number };

export function contactSettings(): Settings | null {
  let file: NodeJS.Dict<string> = {};
  try {
    file = parseEnv(readFileSync(resolve(".env.local"), "utf8"));
  } catch {
    // No file: the environment alone decides.
  }
  const read = (key: string) => (process.env[key] || file[key] || "").trim();
  const values = KEYS.map((key) => [key, read(key)] as const);
  if (!values.every(([, value]) => value)) return null;
  return {
    ...(Object.fromEntries(values) as Record<(typeof KEYS)[number], string>),
    port: Number(read("SMTP_PORT")) || 587,
  };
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
  const transport = nodemailer.createTransport({
    host: settings.SMTP_HOST,
    port: settings.port,
    secure: settings.port === 465,
    requireTLS: settings.port !== 465,
    // The relay looks at this name; the machine's own means nothing to it.
    name: new URL(siteConfig.siteUrl).hostname,
    auth: { user: settings.SMTP_USER, pass: settings.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  try {
    await transport.sendMail({
      from: settings.CONTACT_FROM_EMAIL,
      to: settings.CONTACT_TO_EMAIL,
      replyTo: { name: values.name, address: values.email },
      subject: `[${siteConfig.name}] ${subject}`,
      text: `From: ${values.name} <${values.email}>\nSubject: ${subject}\n\n${values.message}\n\n--\nSent with the contact form on ${siteConfig.name}`,
    });
    return true;
  } catch (error) {
    // Codes only: the log must not collect what people wrote.
    const { code, responseCode } = error as { code?: string; responseCode?: number };
    console.error(`[contact] mail not sent: ${code ?? "error"} ${responseCode ?? ""}`.trim());
    return false;
  } finally {
    transport.close();
  }
}
