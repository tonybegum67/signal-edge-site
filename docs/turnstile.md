# Form human check (Cloudflare Turnstile)

The prep form and the Clear Signal signup box can carry Cloudflare Turnstile, a free check that
stops scripted sign-ups before anything is saved or any email goes out. Most people never see a
puzzle; Turnstile decides in the background.

It stays off until both keys exist. With no keys, the forms work exactly as before.

## Switch it on (about 10 minutes, one time)

1. Sign in to Cloudflare (a free account is fine) and open **Turnstile**, then **Add widget**.
   - Widget name: Signal-Edge forms
   - Hostnames: `signal-edge.ai` (add the Cloud Run `*.run.app` address too if you test there)
   - Widget mode: Managed
   Cloudflare shows a **site key** (public) and a **secret key** (private).
2. In Google Cloud Secret Manager for the site's project, create a secret named
   `turnstile-secret` holding the secret key. The deploy account already reads secrets there.
   Create the secret before step 3, or the next deploy fails.
3. In GitHub, repo Settings, Secrets and variables, Actions, **Variables**: add
   `TURNSTILE_SITE_KEY` with the site key.
4. Re-run the latest "Deploy to Cloud Run" workflow (or merge any change). The check appears
   above the send buttons.

To switch it off, delete the `TURNSTILE_SITE_KEY` variable and deploy again.

## How it works

- `app/components/HumanCheck.tsx` loads Cloudflare's script and adds a hidden
  `cf-turnstile-response` field to the form.
- `lib/turnstile.ts` checks that token with Cloudflare on the server. A failed check returns a
  friendly "finish the quick human check" message instead of saving anything.
- The hidden `website` field and the fill-time check (`FormTimer`) still run first.
