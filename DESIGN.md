---
name: talhaahmad.me
description: The Sketch That Ships. A dark page, one orange, and drawings that turn ideas into working things.
colors:
  page: "#0d1117"
  orange: "#fca311"
  orange-hover: "#ffb83d"
  gold: "#ffc53a"
  on-orange: "#191712"
  text: "#f2f0ea"
  text-soft: "#aeb4bd"
  text-muted: "#8b919d"
  text-role: "#a6a8ac"
  dialog: "#101724"
  panel: "#161c25"
  panel-head: "#1d2531"
  canvas: "#0a0e14"
  paper: "#fffdf6"
  track: "#33456e"
  frame: "#2a3a5e"
  outline: "#4a5565"
  panel-outline: "#333c49"
  hairline: "#e5e5e526"
  cobalt: "#1f4fd8"
  sky: "#86b6ff"
  mint: "#6fd694"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(46px, 7.2vw, 108px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(36px, 5.4vw, 68px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  statement:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(28px, 3.5vw, 52px)"
    fontWeight: 560
    lineHeight: 1.16
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(27px, 3.1vw, 48px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  hand:
    fontFamily: "Patrick Hand, cursive"
    fontSize: "clamp(23px, 1.8vw, 27px)"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  xs: "4px"
  sm: "6px"
  md: "12px"
  lg: "14px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "26px"
  lg: "32px"
  gutter: "clamp(18px, 4vw, 64px)"
  section: "clamp(80px, 10vw, 150px)"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.on-orange}"
    rounded: "{rounded.sm}"
    padding: "13px 22px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.orange-hover}"
  button-secondary:
    backgroundColor: "#0d111780"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "13px 22px"
    height: "52px"
  speech-bubble:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.on-orange}"
    rounded: "{rounded.lg}"
    padding: "11px 17px 12px"
  chat-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    width: "404px"
  case-panel:
    backgroundColor: "{colors.dialog}"
    textColor: "{colors.text-soft}"
    width: "800px"
---

# Design System: talhaahmad.me

This is the approved redesign. It is not what the current site looks like. The source of truth is the approved preview.

**The approved preview wins over Impeccable's advice.** Where Impeccable, a lint rule of taste or a general guideline disagrees with the preview, follow the preview. The known differences below, and accessibility requirements raised with Talha, are the only exceptions.

## Known differences from the preview

1. **Section order.** The preview shows Experience before Work. Build Hero, Work, Experience, About, Recognition, Courses, Contact. The header links follow the same order.
2. **No typing box.** The preview's chat has a text field. Build set questions with ready-made answers only.
3. **The chat labels its answers.** The preview calls itself an AI and says its answers come from notes. Say plainly that the answers are written in advance.
4. **Dots and reduced motion.** In the preview the score dots still move away from the cursor. With reduced motion they stay put.
5. **Dimmed tools and projects.** The preview dims the unselected ones to 34% opacity. Build 50%, so they meet AA.
6. **Header opacity.** The preview's header is about 65% opaque. Build 80%, keeping the blur, so links stay readable when a white screenshot passes under it.
7. **Clock and links row.** The preview uses the soft text colour. Build `text`, which is far easier to read over the smoke.
8. **Shadow over the smoke.** The greeting, role, sentence and clock and links row have a soft shadow in the page colour (`text-shadow-over-smoke`), so they stay readable over bright smoke. The name and buttons do not.
9. **The blink.** The preview holds the eyes shut for 2.7s between blinks. Build a quick blink (0.07s to close, 0.07s to open), then 2.7s with the eyes open, starting with the wait.
10. **The rocket's flight.** The preview's rocket rises 1500 units in 1.25s and, on phones, stops over the buttons. Build 5000 units in 1.867s: the same launch, and it leaves the screen.
11. **No pause control.** The hero's looping motion has no pause control, so it does not meet WCAG 2.2.2. This is a design choice. Reduced motion still stops it.
12. **Opening a case study by touch.** In the preview one tap on a project name can open its panel on a wide screen. Build two taps: the first picks, the second opens. A mouse click or Enter opens at once, and on narrow screens a name never opens the panel.
13. **Timeline labels.** The preview's labels are placed by hand. Build labels that never leave their lane: one that would run past the right edge moves left until it fits, and one longer than the lane ends with "…".

## Overview

**Creative North Star: "The Sketch That Ships"**

In the hero, one line leaves the laptop and becomes a dashed sketch, then a real app, then an AI feature, then a launch. The whole page follows that: hand-drawn hints and live drawings around plain, confident text about finished work.

The page is dark, wide and open. One orange does the pointing. Sections are separated by space and type, not by boxes. Parts answer the visitor: letters swell near the cursor, a tool lights up the projects that used it, dots step aside.

**Key Characteristics:**

- Very large, heavy headings against quiet body text
- A handwritten voice for greetings and hints only
- Drawings made live in SVG, in the site's own colours
- Lists and hairlines instead of card grids
- One friendly character (the avatar) and one helper (the bot)

## Colors

A near-black blue page, warm off-white text and a single orange.

### Primary

- **Orange** (`orange`): the accent. Primary button, selected item, links on hover, score numbers, focus ring, lit dots, text selection.
- **Orange hover** (`orange-hover`): the primary button on hover.
- **Gold** (`gold`): drawings, the bot's face and the chat's note links.

### Neutral

- **Page** (`page`), **Canvas** (`canvas`, behind project loops), **Dialog** (`dialog`), **Panel** and **Panel head** (`panel`, `panel-head`, chat).
- **Text** (`text`), **Soft text** (`text-soft`, body), **Muted** (`text-muted`, unselected project names, score totals), **Role grey** (`text-role`, the typewriter line).
- **Track** (`track`, timeline bars, unlit dots), **Frame** (`frame`), **Outline** and **Panel outline**, **Hairline**.

### Drawing colours

- Shared: orange, gold, text, soft text, track, on-orange, cobalt, sky, mint, paper.
- Avatar only: hoodie `#1d4f97`, seam `#153c76`, laptop `#0c2a52` with edge `#2f64ad`, hair and outline `#04152d`, skin `#dda06f`, skin shade `#b9835a`, mouth `#d9764f`, teeth `#f1ecd0`.
- Small greys: `#e5e5e5`, `#d9dde5`, `#c9c5ba`; bot shades `#dcd8ca`, `#173ca6`.

### Contrast against WCAG 2.2 AA

Text needs 4.5:1, or 3:1 when large (24px, or 18.66px bold).

| Text on background | Ratio |
| --- | --- |
| text on page / dialog / panel / panel head | 16.6 / 15.8 / 15.0 / 13.5 |
| text-soft on the same | 9.1 / 8.6 / 8.2 / 7.4 |
| orange on page / dialog / canvas | 9.4 / 8.9 / 9.6 |
| gold on page / panel / canvas | 12.0 / 10.8 / 12.3 |
| text-muted on page | 6.0 |
| text-role on page | 8.0 |
| on-orange on orange / orange-hover / gold / mint | 8.9 / 10.4 / 11.3 / 10.0 |
| on-orange on paper / text | 17.6 / 15.7 |
| text on cobalt / track / canvas | 5.8 / 8.3 / 17.0 |

All solid text passes. So does dimmed text:

| Dimmed text on page | Ratio |
| --- | --- |
| Unselected tools and projects (`text` at 50%) | 4.8 |
| Inactive timeline labels (`text` at 70%) | 8.4 |

**The Dimming Rule.** Never dim text below 50% opacity. Only `text` is dimmed; a softer colour at the same opacity would fail.

Below 3:1 for non-text parts: `track` on page (2.0, timeline bars and unlit dots) and `outline` on page (2.5, button borders). The buttons and timeline also carry text, so keep that text.

Not measured: text over the moving smoke and under the see-through header. Check in the browser.

## Typography

**Headings and body:** Schibsted Grotesk. **Handwriting:** Patrick Hand. Both bundled through `next/font`.

- **Display** (`display`): the name in the hero, on one line.
- **Headline** (`headline`): section headings, balanced wrapping.
- **Statement** (`statement`): the About paragraph. In the bio, text between two asterisks, *like this*, is orange and the asterisks are dropped, also anywhere else the bio is shown or sent out. The contact sentence is the same voice, `clamp(27px, 3.7vw, 58px)` at line height 1.42.
- **Title** (`title`): project names. Tool names are weight 600, `clamp(25px, 2.7vw, 42px)`.
- **Lead** (`lead`), **Body** (`body`).
- **Hand** (`hand`): "Hi, my name is" (`clamp(27px, 2.5vw, 38px)`), short hints, labels in drawings and the bot's bubble.

Scores are `clamp(64px, 8.6vw, 136px)` with tabular figures.

**The Handwriting Rule.** Patrick Hand is for greetings, hints and labels, never for reading matter.

A system monospace font appears only inside the terminal drawing of LLM Project Generator.

## Layout

- Content is at most 1400px wide, with `gutter` at the sides and `section` above and below.
- The header is fixed, 72px high. Anchors leave 88px above.
- Two columns: hero about 1.18 to 1; Work equal halves with the preview sticky; Experience and About 8 to 4; Recognition 5 to 7.
- The hero fills the screen.
- At 1020px the hero stacks. At 820px all columns stack, the project preview moves under the picked name, the year detail moves above the timeline, and the header keeps Work and Contact. At 760px the bot shrinks. At 520px the chat fills the screen.
- Touch targets are at least 44px high.

## Elevation & Depth

Mostly flat. Depth comes from layers: the smoke behind everything, a faint 64px grid in the hero, then content, header, chat and bot.

- Header: the page colour at about 65% with a 10px backdrop blur and a hairline.
- Chat: `0 24px 70px #000a`. It is the only real shadow.
- Case study panel: a `#0009` backdrop and a `frame` border on its left.

## Shapes

Small radii: 4px for notes and the focus ring, 6px for buttons and chips, 12px for chat messages, 14px for the drawing frame, chat panel and speech bubble. Circles for the close button and dots. Lists are divided by hairlines, not boxed.

Focus ring: 3px solid orange, 4px outside the part.

## Components

- **Header:** logo and name, then text links that turn orange on hover.
- **Buttons:** solid orange for the main action ("Hire me"), outlined for the second ("See my work"). The outline turns orange on hover.
- **Hero:** greeting, name, typewriter role (Full-Stack, Next.js, Frontend, Backend Developer), one line of what Talha does, two buttons, then Karachi time with GitHub and LinkedIn. To the side, the avatar at the laptop with no border and the smoke behind. No visible hands, no wave.
- **Work list:** large project names between hairlines, muted until hovered or picked. The picked one gets an orange bar and shifts right. Beside it: a 4:3 framed loop, one sentence, the tools and one link. A project without its own loop uses a picture uploaded in the admin panel.
- **Case study:** a panel from the right, up to 800px, with a sticky close button. Title, lead sentence, a row of steps topped by orange rules, short sections, then a facts list. The same component renders `/projects/[slug]`.
- **Timeline:** months across the top, one lane per role or event, an orange playhead, and a plain list of what was happening that month. It works by drag, touch and arrow keys. When more than one year has entries, a small row of year buttons switches between them.
- **Tools and projects:** tool names as large text beside a list of projects. Picking one lights the other in orange and dims the rest to 50%, and a sentence names the link.
- **Recognition:** a huge orange score, the event and one short story, beside one dot for every point.
  - The heading counts first places in words ("Two first places") only when every award shown has a stored placement of 1st place. Otherwise it is "Recognition" and each story starts with the award's placement. No awards, no section.
  - Both score numbers: the huge score, its total and the dots. Only the older score text: that text, large, with no dots or counting. Neither: title and story.
  - Dots: up to 100 points, 10 columns on the left. More: centred in the 8 to 5 shape (40 columns for 1,000). Over 1,000 points: 1,000 dots, lit in proportion. Touch does not move them.
- **Courses:** a heading in the smaller heading style and one sentence from the published certificates, in their admin order: "Four on Udemy: React, CSS, …". The number is a word up to ten. Mixed issuers: "Five courses: React (Udemy), … and …". Each name is its short name (or the name up to the first " – ", " - " or " (") and links to its certificate page, underlined in orange. No certificates, no section. The anchor is `#certifications`.
- **Contact:** the last part of the page, with a hairline on top and a darker background. "Tell me what you need", then a sentence with three choices underlined in orange; the options are in `lib/public/contact.ts`. "Open this as an email" is a plain mailto link that matches the choices; before scripts load it holds the address only. Under it: "Copy" with the address, the social links from the site settings (GitHub and LinkedIn if there are none) and a small "Resume" link beside GitHub. Copying shows "Copied" for 1.8s; if the browser refuses, the address is shown to select. With scripts off the address is a mailto link. No copyright line.
- **Cursor smoke:** the existing look. It draws nothing until the pointer moves, and stops once the smoke has faded, 8 seconds after the last movement.
- **Resume, certificate and 404 pages:** the case study page's look. Sections divided by hairlines, no cards, badges, icons or uppercase labels, no smoke and no animation. Text is 16px or larger, links and buttons 44px high.
  - **Resume (`/cv`):** 1000px at most. "← Back to home", the name, headline, location, email, social links and one solid "Download the PDF" (only with a resume file). Then Summary (the bio, or the hero subtitle if there is none), Experience, Projects, Recognition, Education, Skills and Courses; an empty section is left out. Experience and Education are rows with dates on the left, on top on narrow screens. Each project has one link and never one to a live site. It prints black on white, without header, buttons or back link.
  - **Certificate:** "← Back to Courses", the name, the issuer and date, the description, then the picture whole in the drawing frame, with "Open the full image" and, for a web address, "Check it with <issuer>". A PDF has a solid "Open the certificate (PDF)" and no picture. Kept out of search.
  - **404:** "This page doesn't exist", one line, then "Go to the home page" (solid) and "See my work" (outline), under the header.
  - **Error:** "Something went wrong", "Try again in a moment, or email me at" the address, then "Try again" (solid) and "Go to the home page" (outline). If the layout itself fails, the same words on a plain dark page with no site fonts or styles.
- **Share image:** `public/share-image.png`, 1200×630, for every public page with no picture of its own, unless the admin sets one under SEO.
- **Bot:** not in the first launch. When built: bottom right, 128px wide (92px on phones). Its speech bubble says short lines such as "Ask me about Talha". The chat has a header, the messages, and set questions as outlined chips. Each answer is labelled as written in advance and can show the note it came from.

## Motion

GSAP for the drawings, plain CSS for the rest. Loops pause when off screen.

| Part | Timing |
| --- | --- |
| Hero story | About 15s, repeating. Line 0.8s, sketch 0.9s, app wipe 0.8s, pops 0.45s with a small overshoot, rocket 1.867s ease in |
| Avatar | Gentle typing bob (0.14 to 0.55s), blink about every 3s, laughs at the launch and when clicked |
| Name | Letters near the cursor thin from 800 to 420, lift slightly and turn orange, easing toward the target |
| Typewriter | 60ms to type, 35ms to delete, 2s hold, 0.4s pause |
| Project loops | 8 to 9s each, repeating. A new loop wipes in from the top in 0.55s |
| Timeline | One sweep of 2.4s when first seen. Any touch stops it |
| Scores | Count up in about 1.25s when first seen; dots spring away from the cursor |
| Hover and picking | Colour 0.16 to 0.18s, indent 0.35s |
| Case study panel | Slides and fades in, 0.38s, `cubic-bezier(0.16, 1, 0.3, 1)` |
| Bot | Floats 3.6s, blinks 4.8s, eyes follow the cursor. Speaks after 1.6s, then every 6s on the first screen and every 21s lower down, for 4s at a time, never while the chat is open |
| Chat | Opens in 0.28s from the bot; a 1.1s thinking face before an answer |

## Reduced motion

Nothing is lost: every word, link and control is there and works.

- No smoke, typewriter (the first role is shown), moving letters or smooth scrolling.
- No CSS animations or transitions; panels and chat appear at once.
- Drawings stand still at a clear moment: the hero with the app built and the chat answered; each project loop at the frame that explains it.
- No timeline sweep, no count-up (final scores shown), dots stay put.
- The bot does not speak unprompted and its eyes stay still. Its label shows without popping in.

## Do's and Don'ts

### Do:

- **Do** use orange for one thing at a time.
- **Do** write headings as plain sentences, such as "Things I've built".
- **Do** send every heading, list and case study as real text from the server, so it is there with scripts off.
- **Do** give every drawing a text description.
- **Do** keep every image at 150 KB or less.

### Don't:

- **Don't** use "01 // EXPERIENCE" style labels, tiny monospace capitals, "2 RECORD(S)" or "INTERACTIVE DOSSIER".
- **Don't** put a bordered box around everything or a badge on every line.
- **Don't** write "Initiate Connection" or similar filler.
- **Don't** bring back the profile card, the rotating project carousel or grids of skill boxes.
- **Don't** give the avatar visible hands or a wave.
- **Don't** add mini-games, a film that plays on scroll or a film showing through the smoke.
- **Don't** add gradients. The only two uses are the lines of the hero grid and the bar beside the picked project.
- **Don't** load outside fonts or scripts.
