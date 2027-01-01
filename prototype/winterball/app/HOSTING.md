# Hosting the Winter Ball app on the internet (free)

Goal: guests can open the app from home the day before and at the party, with one fixed link.

## Setup on Render (free, no card)
1. Sign in at render.com with the GitHub account that owns the repository.
2. New → Blueprint → choose this repository and the branch `feat/tokens-forger-personas`. Render reads `render.yaml`.
3. Fill in the two secret values when asked:
   - `HOST_PIN`: the host code (digits only), e.g. 6 digits.
   - `INVITE`: a word for the invitation link, e.g. `schnee42`. Without it nobody can join.
4. Wait for the first deploy. The app is at `https://<name>.onrender.com`.

## Links
- Guests: `https://<name>.onrender.com/?einladung=<INVITE>` (send this one, or a QR code of it).
- Host: `https://<name>.onrender.com/host`, then the host code.

## Keep it awake
A free Render service sleeps after 15 minutes without visitors, and its disk is emptied on every restart,
which would lose the game. The app calls itself through its public address every 10 minutes
(`RENDER_EXTERNAL_URL`, set by Render), so it stays awake. As a second safety net you can add a free
monitor at uptimerobot.com (HTTP, every 5 minutes) on `https://<name>.onrender.com/`.
Don't deploy new code during the event (a deploy restarts the app).

## If the app restarts anyway
The host page stores a copy of the game in the host's browser every few seconds. After a restart, open
`/host` on the same device and press "Kopie aus diesem Browser wiederherstellen".

## Protection built in
- Joining needs the invitation link (`INVITE`).
- At most 10 wrong host codes or wrong recovery codes per address in 10 minutes, then a 10-minute pause.
