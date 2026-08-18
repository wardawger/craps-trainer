# 3-Point Molly Craps Trainer — Design

## Purpose

A single-player, browser-based practice tool for the 3-Point Molly craps strategy: Pass Line + odds, plus two Come bets + odds, so three numbers are always working with maximum odds behind them. The user wants reps that build muscle memory for where and how much to bet, reinforced by an optional step-by-step tutorial.

## Scope

- Client-side only. No backend, no accounts, no persistence across page loads.
- Single strategy: 3-Point Molly, using 3-4-5x odds (3x on 4/10, 4x on 5/9, 5x on 6/8).
- One active session at a time; bankroll and stats reset on reload.

## Stack

- React + Vite + Tailwind, matching the conventions used in this workspace's `gridiron-glory` project.
- New project folder: `craps-trainer/`.
- Vitest for unit testing the rules/tutorial engines.
- No routing, no backend, no auth.

## Architecture

Two pure, UI-independent modules drive all game logic, so they can be unit tested without rendering anything:

1. **Craps engine** — resolves dice rolls against current bet/phase state and returns the new state (wins, losses, phase transitions).
2. **Tutorial engine** — given the current game/bet state, returns the next recommended instruction (or `null` if fully working).

React components consume these modules and handle rendering, input, and animation only.

### Components

- `SetupScreen` — collects starting bankroll and base bet unit before the first shooter.
- `Table` — renders the cropped table background image with absolutely-positioned, semi-transparent clickable overlay regions for Pass Line, Come, and the 4/5/6/8/9/10 number boxes.
- `ChipTray` — chip denomination selector; selecting a chip arms it for placement on the next spot tap.
- `Dice` — roll button + tumble animation; on completion, feeds the result into the craps engine.
- `TutorialBanner` — shows the current recommended action (or the "fully working" / mismatch-correction message) when the tutorial toggle is on.
- `StatsBar` — bankroll, current bet total, last roll, tutorial toggle.

## Game State Model

**Phases:** `SETUP` → `COME_OUT` → `POINT_ON` → (point made → back to `COME_OUT`) or (seven-out → new shooter → `COME_OUT`).

**Bet state:**
- Pass Line: `{ amount, odds }` or unset.
- Come bets: up to two, each independently tracked as either "on the come line" (no number yet) or "moved to a number" with its own `{ amount, odds, number }`.

**Roll resolution rules:**
- **Come-out roll:** 7 or 11 → Pass Line wins; 2, 3, or 12 → Pass Line loses; 4/5/6/8/9/10 → that number becomes the point, phase moves to `POINT_ON`.
- **Point on:**
  - Roll equals the point → Pass Line + its odds win; phase returns to `COME_OUT` (bet must be replaced next round).
  - Roll is 7 → seven-out: Pass Line and all Come bets (with odds) lose; new shooter begins at `COME_OUT`.
  - Roll matches an active Come bet's number → that Come bet + its odds win.
  - Roll is one of the six point numbers and a Come bet is still "on the come line" → that Come bet moves to that number (no resolution yet; triggers the odds tutorial step).
  - Any other roll → no bet resolves; roll again.

**Odds sizing:** derived from the base unit using 3-4-5x — 3x on 4/10, 4x on 5/9, 5x on 6/8.

## Tutorial Engine

Evaluated after every state change; returns the single next instruction:

1. No Pass Line bet on come-out → "Place $[unit] on Pass Line."
2. Point just set, Pass Line odds not yet placed → "Add $[3-4-5x amount] odds behind Pass Line [point]."
3. Point on, fewer than two Come bets working (including any still on the come line) → "Place $[unit] on Come."
4. A Come bet just moved to a number, its odds not yet placed → "Add $[odds] odds behind Come [number]."
5. Pass Line + both Come bets are all placed with odds → "You're fully set — roll away."
6. Seven-out → brief win/loss summary for the shooter, then restart at step 1.

**Mismatch handling:** if the user places a different spot/amount than recommended, the bet is still allowed (real tables don't block mistakes), but the tutorial banner shows a small inline correction, e.g. "Molly calls for $50 odds here, not $30."

**Insufficient bankroll:** if the recommended amount exceeds remaining bankroll, the instruction adjusts to state the max affordable amount instead of the full recommended amount, rather than blocking play.

## UI Mechanics

- **Bet placement:** select a chip denomination, then tap a bet spot to place that chip's value there; repeatable to stack chips. A Clear/Undo control removes the current round's un-resolved bets before rolling.
- **Dice roll:** click the dice/roll control, brief tumble animation plays, then the craps engine resolves the roll and state/UI update.
- **Tutorial toggle:** defaults ON; visible near the stats bar; session-only (no persistence).
- **Session flow:** on seven-out, a brief summary appears, bankroll carries over, and a new shooter's come-out begins (auto or on next click — auto per the approved design).

## Visual Design

- Background: the user's own Gemini-generated wood-rail table image, cropped to the player-side half (removes the mirrored second half and the prop-bet cluster Molly doesn't use).
- Interactive regions (Pass Line, Come, 4/5/6/8/9/10) are our own absolutely-positioned, semi-transparent gold-highlighted overlays on top of the image — not baked into the image itself. Positions are approximate in the brainstorming mockup and will be pixel-tuned against the actual image during implementation.
- Chip tray: colored circular chips (denominations to be finalized in implementation, e.g. $1/$5/$10/$25/$100).
- Tutorial banner: floating message box over/near the table, styled consistently with the felt/gold palette.

## Testing Plan

- **Unit tests (Vitest):** every come-out/point/seven-out transition and payout calculation in the craps engine; every branch of the tutorial recommendation function; odds-sizing math (3-4-5x) for all six point numbers; insufficient-bankroll adjustment logic.
- **Manual browser verification:** click accuracy on the table overlay regions against the real cropped background image, chip stacking behavior, dice roll animation, tutorial toggle on/off behavior, full shooter cycle including seven-out and bankroll carry-over.

## Out of Scope (v1)

- Other strategies (Iron Cross, Place betting, etc.) — Molly only.
- Persistent history/accounts/backend.
- Configurable odds multiples or table rules (locked to 3-4-5x).
- Real-money anything — this is a practice/training tool only.
