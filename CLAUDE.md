# CLAUDE.md

## Tech Stack

- Plain HTML, CSS, and JavaScript only.
- No frameworks and no build step.

## Project Structure

Update this list as files are added.

- `CLAUDE.md`: this file, at the top level
- `index.html`: the homepage
- `css/style.css`: styles and theme colours for all pages
- `fonts/`: the three fonts and their licences
- `js/theme.js`: the light/dark theme button for all pages
- `tools/analog-pwm/index.html`: the Analog and PWM converter page
- `tools/analog-pwm/converter.js`: the converter's calculations, pictures and code examples

When a CSS or JavaScript file changes, raise the version number in its links on every page (`?v=2` becomes `?v=3`). Otherwise browsers may keep using the old copy.

## Key Requirements

1. Every page must be responsive and work on desktop, tablet and phone.
2. Users can toggle between a light and a dark theme. The default is the light theme.
3. Text must stay easy to read, with good contrast, in both the light and the dark theme.

## Visual Design

The chosen design is **Breadboard**. Use its colours and fonts for every new page.

- **Colours:** named at the top of `css/style.css`, for both themes. Use the names, not new colour codes.
- **Meaning:** yellow is voltage, blue is an `analogRead` value, coral is an `analogWrite` (PWM) value.
- **Fonts:** Fredoka for headings, Nunito for text, DM Mono for code and numbers.

## Feature Plan

A web portal where students try out small web tools for learning the Arduino Uno.

### Portal structure

- **Homepage** (`index.html`): a short introduction and one card per tool.
- **Opening a tool:** click its card. Each tool has its own page.
- **Getting back:** every tool page has a "Back to all tools" link at the top.
- **Adding a tool later:** give it its own folder, `tools/<tool-name>/`, then add its card to the homepage.
- **Shared by all pages:** styles in `css/`, and the light/dark theme button in `js/`.

### Phase 1: the portal and its first tool

- [x] **Portal (done):** the homepage, the theme button, and a card that opens a tool, with a link back.
- [x] **First tool (done):** the **Analog and PWM converter**. Readings use 1024 steps (voltage = reading ÷ 1024 × 5).
  - **In:** a voltage (0-5 V), an `analogRead` value (0-1023) or an `analogWrite` value (0-255).
  - **Out:** the matching values, the working, a live picture, and Arduino code to copy.

### Phase 2: more tools (not decided yet)

- Add more Arduino Uno tools, one at a time. Ask which tool comes next.

## Rules for Claude

- Explain technical terms in plain language.
- Ask before making big changes.
- Ask rather than guess when something is unclear.
