// Cloudflare Turnstile: a free, mostly invisible "are you human" check on the public forms.
// It switches on only when both keys exist (see docs/turnstile.md). Without them the forms
// work exactly as before, so the site never breaks while the keys are being set up.

const secret = process.env.TURNSTILE_SECRET_KEY ?? "";
export const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const turnstileOn = Boolean(secret && turnstileSiteKey);

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// True when the visitor passed the check, or when Turnstile isn't switched on.
export async function passedTurnstile(token: string): Promise<boolean> {
  if (!turnstileOn) return true;
  if (!token) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (e) {
    console.error("turnstile check failed", e instanceof Error ? e.message : e);
    return false;
  }
}
