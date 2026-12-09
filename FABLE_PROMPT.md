You're building a hand-drawn web photobooth for my iPad. The full spec is in `PLAN.md` in this folder
(`C:\Users\bengu\Projects\photobooth`). Read all of it before doing anything, then work through it phase by phase.
PLAN.md is the source of truth; this prompt only sets how we work.

**Goal:** a Vite + React + Tailwind static site in the sketchy "line boil" style (3 rough.js variants per drawing,
cycled on a shared ~160 ms ticker). It always takes 4 photos with the front camera and composes a 600×1800-ratio strip
in a custom frame. It has a pull lever, a b&w/color switch, an eye-level arrow, a "$0 = 4pics" sticker and instructions.
Strips auto-save to IndexedDB, and a Share button opens the iPad share sheet ("Save Image" → Photos). It goes live at
https://photobooth.benkeeley.dev via GitHub → Vercel auto-deploy.

**Rules:**
- **All art is original.** Match the *style* of mysketchbooth.com, but never copy, download or hotlink its drawings,
  photos, name or credits.
- **Start with phase 1** (PLAN.md §9), including the hosting setup in §8.
  - Before you `git init` and add `photobooth/` to the parent `C:\Users\bengu\Projects\.gitignore`, ask me first:
    it changes the parent repo.
  - Ask me whether `benkeeley9/photobooth` should be **public or private** before `gh repo create`.
  - Vercel team is "Ben Keeley's projects" (`team_Abl71T7UY49eNfwcSFxH9o9r`), and the GitHub app is already installed
    for `benkeeley9`. Use the Vercel connector to create the project (framework Vite, output `dist`, Node 24.x) and add
    the domain `photobooth.benkeeley.dev`. It's on Vercel DNS, so it needs no DNS records. Leave deployment protection
    at its default.
- **Git:** work on feature branches. Stage files by name only (no `git add -A` / `.`). Commit per feature in the repo's
  style. **Don't push or merge to `main` without my OK**, because merging to `main` publishes to production.
- **End of each phase:** stop and give me the preview URL to try on the iPad, a short list of what to test (from
  PLAN.md §10), and anything you couldn't verify yourself. You can't use the iPad camera, so say so instead of claiming
  it works.
- I'm newer to frontend (strong in Python and data). Add a brief comment the first time a React or browser concept
  shows up (hooks, refs, blob URLs, IndexedDB, getUserMedia, the share sheet), and explain anything in your messages
  that I'll need to act on.
- Out of scope (§11): social, analytics, ads, accounts, a backend.

Begin by reading PLAN.md and posting your phase 1 task list, then start building.
