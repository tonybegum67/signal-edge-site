"use server";

import { createClient } from "@/lib/supabase/server";
import { prepNoticeEmail, type PrepAnswers } from "@/lib/emails/prep-notice";
import { prepThanksEmail } from "@/lib/emails/prep-thanks";
import { mailConfigured, ownerAddress, sendMail } from "@/lib/mail";
import { site } from "@/lib/site";
import { passedTurnstile } from "@/lib/turnstile";

export type FormState = { status: "idle" | "done" | "error"; message?: string; already?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AI = new Set(["claude", "chatgpt", "free", "none"]);
const LAPTOP = new Set(["mac", "win", "unsure"]);
const FILES = new Set(["google", "dropbox", "onedrive", "computer", "mix"]);
const ROLES = new Set(["Agent", "Team lead or broker", "Operations or admin", "Business owner", "Other"]);

const NOT_ON = "Forms aren't switched on yet. Check back soon.";
const FAILED = "Something went wrong on our side. Give it another try in a minute.";
const CHECK = "Please finish the quick human check above the button, then send again.";

function humanToken(formData: FormData): string {
  return String(formData.get("cf-turnstile-response") ?? "").slice(0, 4096);
}

function text(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

// Fastest a person can fill in each form, in seconds.
const MIN_SECONDS = { newsletter: 2, prep: 5 } as const;
const DAY_MS = 24 * 60 * 60 * 1000;

// Bots fill every field (people never see "website"), or send the form back faster than
// anyone could type it. "started" is set by the page once it loads; a missing or odd value
// means the form wasn't filled in on our page.
function isBot(formData: FormData, form: keyof typeof MIN_SECONDS): boolean {
  if (text(formData, "website", 200) !== "") return true;
  const started = Number(text(formData, "started", 20));
  const elapsed = Date.now() - started;
  if (!Number.isFinite(started) || started <= 0) return true;
  return elapsed < MIN_SECONDS[form] * 1000 || elapsed > DAY_MS;
}

type Db = NonNullable<Awaited<ReturnType<typeof createClient>>>;

// Adds the email to Clear Signal. Returns "already" when it's on the list.
async function addSubscriber(supabase: Db, email: string, source: string): Promise<"added" | "already" | "failed"> {
  const { error } = await supabase.from("newsletter_subscribers").insert({ email, source });
  if (!error) return "added";
  if (error.code === "23505") return "already";
  console.error("newsletter insert failed", error.code, error.message);
  return "failed";
}

// Sends the thank-you email once per address. A mail problem never fails the form.
async function sendPrepThanks(supabase: Db, email: string, firstName: string) {
  if (!mailConfigured) return;
  const { error } = await supabase.from("prep_thanks_sent").insert({ email });
  if (error) {
    if (error.code !== "23505") console.error("thank-you record failed", error.code, error.message);
    return; // 23505: this address already got it
  }
  try {
    await sendMail({ to: email, ...prepThanksEmail(firstName) });
  } catch (e) {
    console.error("thank-you email failed", e instanceof Error ? e.message : e);
  }
}

// Tells Tony someone signed up. Goes to the site's own mailbox only; a mail problem never fails the form.
async function sendPrepNotice(answers: PrepAnswers) {
  if (!mailConfigured) return;
  try {
    await sendMail({ to: ownerAddress, replyTo: answers.email, ...prepNoticeEmail(answers) });
  } catch (e) {
    console.error("sign-up notice failed", e instanceof Error ? e.message : e);
  }
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email", 254).toLowerCase();
  if (!EMAIL.test(email)) return { status: "error", message: "Add an email address like name@company.com." };
  if (isBot(formData, "newsletter")) return { status: "done" };
  if (!(await passedTurnstile(humanToken(formData)))) return { status: "error", message: CHECK };

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_ON };

  const result = await addSubscriber(supabase, email, "newsletter_form");
  if (result === "failed") return { status: "error", message: FAILED };
  return { status: "done", already: result === "already" };
}

export async function sendPrep(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = text(formData, "name", 120);
  const email = text(formData, "email", 254).toLowerCase();
  if (!name) return { status: "error", message: "Add your name so we know who is coming." };
  if (!EMAIL.test(email)) return { status: "error", message: "Add an email address like name@company.com." };
  if (isBot(formData, "prep")) return { status: "done" };
  if (!(await passedTurnstile(humanToken(formData)))) return { status: "error", message: CHECK };

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_ON };

  const role = text(formData, "role", 60);
  const ai = text(formData, "ai", 20);
  const laptop = text(formData, "laptop", 20);
  const files = text(formData, "files", 20);
  const comfort = Number(text(formData, "comfort", 1));
  const optIn = formData.get("optin") === "on";
  const { data } = await supabase.auth.getUser();

  const answers: PrepAnswers = {
    name,
    email,
    company: text(formData, "company", 160) || null,
    role: ROLES.has(role) ? role : null,
    aiTool: AI.has(ai) ? ai : null,
    laptop: LAPTOP.has(laptop) ? laptop : null,
    filesLocation: FILES.has(files) ? files : null,
    crm: text(formData, "crm", 120) || null,
    aiComfort: comfort >= 1 && comfort <= 5 ? comfort : null,
    timeSink: text(formData, "timeSink", 500) || null,
    remember: text(formData, "remember", 1000) || null,
    newsletterOptIn: optIn,
  };

  const { error } = await supabase.from("prep_responses").insert({
    name,
    email,
    company: answers.company,
    role: answers.role,
    ai_tool: answers.aiTool,
    laptop: answers.laptop,
    time_sink: answers.timeSink,
    files_location: answers.filesLocation,
    crm: answers.crm,
    ai_comfort: answers.aiComfort,
    remember: answers.remember,
    newsletter_opt_in: optIn,
    user_id: data.user?.id ?? null,
  });
  if (error) {
    console.error("prep insert failed", error.code, error.message);
    return { status: "error", message: FAILED };
  }

  // The prep answers are saved; a list hiccup shouldn't undo that.
  if (optIn) await addSubscriber(supabase, email, "prep_form");

  const first = name.split(" ")[0];
  await Promise.all([sendPrepThanks(supabase, email, first), sendPrepNotice(answers)]);

  return { status: "done", message: `Thanks, ${first}. You're set for the session${optIn ? ` and on ${site.newsletterName}` : ""}.` };
}
