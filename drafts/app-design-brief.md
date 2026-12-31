# Design brief: "Der Winterball" party app

Paste everything below the line into the design tool.

---

Please design the phone UI (plus two small desktop screens) for a web app that runs a live party game. I will build it myself in plain HTML/CSS/JS, so please give me **static HTML/CSS mockups with sample data**, a short list of **design tokens** (colours, type, spacing, radii) and the **components** you used. No framework, no external fonts or CDNs (the app may run offline on a laptop in the party Wi-Fi); system fonts or a bundled font are fine. **All UI text in German.**

## The game in 30 seconds
"Der Winterball" is a social strategy game for 18–24 guests at a party in an imaginary country. It's the night of a state ball. Everyone gets a secret character (Präsident, General, Ärztin, Bankierin, Zensor, Sängerin …). All day the guests talk, make deals, lie and trade secrets face to face. The app carries no chat. At midnight everyone seals **one envelope** in the app (whom they back, one night action, maybe an accusation). Then the host reveals the night chapter by chapter, and the app shows who wins and who loses. The host doesn't play. Rule of the house: **nobody shows their phone to anybody.** You can tell someone a secret, and they decide whether to believe it.

Mood: an evening ball in a slightly dark, slightly absurd political world. Think candlelight, invitation cards, wax seals, dossiers. It should feel elegant but playful, not like a corporate dashboard. Fully original: no look borrowed from an existing game.

## Who uses it, and how
- Guests standing at a party with a drink in one hand: one-handed, quick glances, big tap targets, short texts, readable in dim light (dark theme preferred).
- They open it again and again all day: "What can I do? What do I know about her? What did I promise?"
- Privacy matters: someone may glance over a shoulder. Please add a quick **cover button** that hides the screen.

## Screens (phone)

**1. Join.** Field "Dein Name", button "Beitreten". Afterwards a 4-letter back-up code is shown once ("Falls dein Handy ausfällt: Name + Code"). A second link: "Ich habe schon einen Platz" (name + code).

**2. Waiting.** Before the host starts: "Warte auf den Start", the list of guests who joined. Late arrivals see "Du stehst auf der Warteliste".

**3. My character card (the heart of the app).** The guest's own card, everything open. Example: "Präsident Raffi" (with a male prefix title) or "Raffi, die Bankierin".
- Top: the name and role title, plus a **circle with the strength** (a number, e.g. 6).
- A short "who I am" text (2–3 sentences, the public picture).
- **3 abilities** (the night actions), each with a short name and one line of effect, e.g. "Verhaften: Ein Gast hat heute Nacht Stärke 0."
- **Siegbedingung** (victory condition), e.g. "Du gewinnst, wenn das Lager der Sprecherin regiert."
- **Geheimnis**, my own secret, which someone could publish against me, and what happens then.
- Below: "Was du über andere weißt", secrets and strengths of others that I know (each one links to that guest's card).

**4. Guests (the other cards).** A list or grid of all guests (18–24), each one a small card: name + role title. Tapping opens that guest's card in the **same layout** as mine, but every field I don't know shows a **"?"**. Most guests are unknown in most fields; I typically know the strength and abilities of 2–3 others and 1–2 secrets.
- **Info only I have** (e.g. her secret, her strength) needs its own look, e.g. a gold frame or a small eye icon, so I can see at a glance what's my private knowledge and what's public.
- Alternative to compare: a toggle at the top, "Was alle sehen" vs. "Was ich weiß". Please show both ideas side by side and recommend one.
- Nice to have: a private note field per guest ("Sie sagt, sie hat 4 Stärke"), stored only on my phone.

**5. Envelope.** The one decision of the game, only open in the evening. A short step-by-step form, but each role sees only its own fields (2–6 fields). Typical fields:
- **Wen du unterstützt** (back): one of 3 camps (Präsident / Sprecherin / General) or "Rebellen".
- **Aktion**: one of my 3 abilities, then an optional **Ziel** (target: pick a guest) or another follow-up choice.
- **Anklage** (optional): guest + charge, from a short list.
- Leaders only: **Versprechen**, pick exactly 3–4 guests from a list (who gets a seat in my team).
- Rebels: a **Zahl** (number 0–60).
- A summary at the end ("Du unterstützt …, du verhaftest …"), then a big **"Versiegeln"** button with a wax-seal moment. After that the state reads "Versiegelt", with a small "Wieder öffnen" until the host closes the envelopes. The server checks the envelope and may return a missing-field message, so please show an error state as well.

**6. Morning (the reveal).** The host reveals 7 chapters one by one ("Kapitel 3: Die Anklagen"). Each chapter is a short story text plus a list of what happened ("Die Zensorin verhaftet den Kellner: Stärke 0"). At the end comes a big personal result: **"Du gewinnst"** or **"Du verlierst"**, plus the final totals of the 3 camps.

**7. Glossary / rules.** All general rules, searchable or collapsible, in about 10 sections: Lage, Die drei Lager, Versprechen, Rebellen, Stärke, Abstimmung, Karst (a foreign threat), Anklagen, Was nachts passieren kann, Gerüchte. Inside the card texts, terms like "Stärke" or "Rebell" should link to their glossary entry.

**Navigation:** a bottom tab bar, roughly Ich · Gäste · Umschlag · Regeln, with Morgen appearing at the reveal. The envelope tab should signal its state (closed / open now / sealed).

## Desktop screens (simpler, functional)
**8. Host.** Phases (Lobby → Tag → Nacht → geschlossen → Morgen), guest table (rename, remove duplicates, assign a fixed role, give a seat to a waiting guest, new device), a big counter "17 von 22 versiegelt", buttons "Umschläge öffnen / schließen", "Nächstes Kapitel", backup/restore.

**9. Big screen (projector).** The app URL (room for a QR code), the counter of sealed envelopes, then the current reveal chapter in large type.

## What I need back
1. Phone mockups for screens 1–7 (my card, a stranger's card with "?", a half-known card, envelope steps, sealed, an error, reveal chapter, win, lose).
2. Host and big-screen mockups.
3. Design tokens + component list.
4. Your recommendation for marking "only I know this": the frame/icon or the toggle.
