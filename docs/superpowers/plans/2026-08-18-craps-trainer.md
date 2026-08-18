# 3-Point Molly Craps Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-side React app that lets the user practice the 3-Point Molly craps strategy on a simulated table, with an optional tutorial that tells them exactly where and how much to bet before each action.

**Architecture:** Two pure, framework-free modules (`crapsEngine.ts` for dice-roll/bet-placement rules, `tutorialEngine.ts` for next-action recommendations) are unit tested in isolation. A single React hook (`useCrapsGame`) wires those modules to component state. Presentational components (`Table`, `ChipTray`, `Dice`, `TutorialBanner`, `StatsBar`, `SetupScreen`) consume the hook and render the UI, including a table built from a user-supplied background image with absolutely-positioned interactive overlays.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Vitest.

## Global Constraints

- Odds are always 3-4-5x (3x on 4/10, 4x on 5/9, 5x on 6/8) — no configurable odds multiples (spec: Scope).
- No backend, no accounts, no persistence across page loads — state resets on reload (spec: Scope).
- Strategy is 3-Point Molly only: Pass Line + odds, plus up to two Come bets + odds (spec: Scope).
- Table background is `craps-trainer/086bdaaa-64d3-4f2f-a3eb-af64446c44fc.jpg`, cropped to the player-side half; interactive regions are our own overlays, never baked into the image (spec: Visual Design).
- Mismatched bets (wrong spot/amount vs. tutorial) are allowed through, with a non-blocking inline correction note (spec: Tutorial Engine).
- If a recommended amount exceeds the bankroll, the instruction shows the max affordable amount instead of blocking play (spec: Tutorial Engine).

---

## File Structure

```
craps-trainer/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  tailwind.config.js
  postcss.config.js
  src/
    main.tsx
    App.tsx
    engine/
      types.ts
      odds.ts
      odds.test.ts
      crapsEngine.ts
      crapsEngine.test.ts
      tutorialEngine.ts
      tutorialEngine.test.ts
    hooks/
      useCrapsGame.ts
    components/
      SetupScreen.tsx
      Table.tsx
      ChipTray.tsx
      Dice.tsx
      TutorialBanner.tsx
      StatsBar.tsx
    assets/
      table-bg.jpg
```

---

### Task 1: Project scaffold

**Files:**
- Create: `craps-trainer/package.json`
- Create: `craps-trainer/tsconfig.json`
- Create: `craps-trainer/vite.config.ts`
- Create: `craps-trainer/tailwind.config.js`
- Create: `craps-trainer/postcss.config.js`
- Create: `craps-trainer/index.html`
- Create: `craps-trainer/src/main.tsx`
- Create: `craps-trainer/src/App.tsx`
- Create: `craps-trainer/src/index.css`

**Interfaces:**
- Produces: a working `npm run dev` (Vite dev server), `npm run build` (`tsc && vite build`), and `npm test` (`vitest run`) for every later task to build on.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "craps-trainer",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.41",
    "tailwindcss": "^3.4.10",
    "typescript": "^5.5.3",
    "vite": "^5.4.1",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Write `vite.config.ts`**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
  },
});
```

- [ ] **Step 4: Write `tailwind.config.js` and `postcss.config.js`**

`tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

`postcss.config.js`:

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 5: Write `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`**

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>3-Point Molly Trainer</title>
  </head>
  <body class="bg-neutral-900">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

`src/App.tsx`:

```tsx
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center text-white">
      <h1 className="text-2xl">3-Point Molly Trainer</h1>
    </div>
  );
}
```

- [ ] **Step 6: Install dependencies and verify the dev server builds**

Run: `cd craps-trainer && npm install`
Expected: installs without errors.

Run: `npm run build`
Expected: `tsc` and `vite build` both succeed, producing `dist/`.

- [ ] **Step 7: Commit**

```bash
cd craps-trainer
git add package.json package-lock.json tsconfig.json vite.config.ts tailwind.config.js postcss.config.js index.html src/main.tsx src/App.tsx src/index.css
git commit -m "chore: scaffold Vite + React + TypeScript + Tailwind project"
```

---

### Task 2: Shared types and odds calculation

**Files:**
- Create: `craps-trainer/src/engine/types.ts`
- Create: `craps-trainer/src/engine/odds.ts`
- Create: `craps-trainer/src/engine/odds.test.ts`

**Interfaces:**
- Produces: `PointNumber`, `GamePhase`, `PassLineBet`, `ComeBet`, `BetState`, `GameState` types; `maxOdds(point: PointNumber, baseUnit: number): number`; `ODDS_PAYOUT: Record<PointNumber, [number, number]>`.

- [ ] **Step 1: Write `src/engine/types.ts`**

```typescript
export type PointNumber = 4 | 5 | 6 | 8 | 9 | 10;

export type GamePhase = 'come_out' | 'point_on';

export interface PassLineBet {
  amount: number;
  odds: number;
}

export interface ComeBet {
  id: string;
  amount: number;
  odds: number;
  number: PointNumber | null;
}

export interface BetState {
  passLine: PassLineBet | null;
  comeBets: ComeBet[];
}

export interface GameState {
  phase: GamePhase;
  point: PointNumber | null;
  bankroll: number;
  baseUnit: number;
  bets: BetState;
  lastRoll: [number, number] | null;
}
```

- [ ] **Step 2: Write the failing test for odds sizing**

```typescript
// src/engine/odds.test.ts
import { describe, it, expect } from 'vitest';
import { maxOdds, ODDS_PAYOUT } from './odds';

describe('maxOdds', () => {
  it('uses 3x on 4 and 10', () => {
    expect(maxOdds(4, 10)).toBe(30);
    expect(maxOdds(10, 10)).toBe(30);
  });

  it('uses 4x on 5 and 9', () => {
    expect(maxOdds(5, 10)).toBe(40);
    expect(maxOdds(9, 10)).toBe(40);
  });

  it('uses 5x on 6 and 8', () => {
    expect(maxOdds(6, 10)).toBe(50);
    expect(maxOdds(8, 10)).toBe(50);
  });
});

describe('ODDS_PAYOUT', () => {
  it('pays true odds for every point number', () => {
    expect(ODDS_PAYOUT[4]).toEqual([2, 1]);
    expect(ODDS_PAYOUT[10]).toEqual([2, 1]);
    expect(ODDS_PAYOUT[5]).toEqual([3, 2]);
    expect(ODDS_PAYOUT[9]).toEqual([3, 2]);
    expect(ODDS_PAYOUT[6]).toEqual([6, 5]);
    expect(ODDS_PAYOUT[8]).toEqual([6, 5]);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd craps-trainer && npx vitest run src/engine/odds.test.ts`
Expected: FAIL — `./odds` has no exported member `maxOdds`/`ODDS_PAYOUT` (module doesn't exist yet).

- [ ] **Step 4: Write `src/engine/odds.ts`**

```typescript
import type { PointNumber } from './types';

const ODDS_MULTIPLE: Record<PointNumber, number> = {
  4: 3,
  10: 3,
  5: 4,
  9: 4,
  6: 5,
  8: 5,
};

export const ODDS_PAYOUT: Record<PointNumber, [number, number]> = {
  4: [2, 1],
  10: [2, 1],
  5: [3, 2],
  9: [3, 2],
  6: [6, 5],
  8: [6, 5],
};

export function maxOdds(point: PointNumber, baseUnit: number): number {
  return ODDS_MULTIPLE[point] * baseUnit;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/engine/odds.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 6: Commit**

```bash
git add src/engine/types.ts src/engine/odds.ts src/engine/odds.test.ts
git commit -m "feat: add craps engine types and 3-4-5x odds calculation"
```

---

### Task 3: Bet placement functions

**Files:**
- Create: `craps-trainer/src/engine/crapsEngine.ts` (placement functions only — roll resolution added in Task 4)
- Create: `craps-trainer/src/engine/crapsEngine.test.ts` (placement tests only — roll resolution tests added in Task 4)

**Interfaces:**
- Consumes: `PointNumber`, `BetState`, `ComeBet`, `PassLineBet` from `./types`.
- Produces: `placePassLine(bets: BetState, amount: number): BetState`, `placePassLineOdds(bets: BetState, amount: number): BetState`, `placeComeBet(bets: BetState, amount: number): BetState`, `placeComeOdds(bets: BetState, number: PointNumber, amount: number): BetState`.

- [ ] **Step 1: Write the failing tests**

```typescript
// src/engine/crapsEngine.test.ts
import { describe, it, expect } from 'vitest';
import {
  placePassLine,
  placePassLineOdds,
  placeComeBet,
  placeComeOdds,
} from './crapsEngine';
import type { BetState } from './types';

const emptyBets: BetState = { passLine: null, comeBets: [] };

describe('placePassLine', () => {
  it('places a pass line bet with zero odds', () => {
    const result = placePassLine(emptyBets, 10);
    expect(result.passLine).toEqual({ amount: 10, odds: 0 });
  });

  it('does not overwrite an existing pass line bet', () => {
    const withBet = placePassLine(emptyBets, 10);
    const result = placePassLine(withBet, 25);
    expect(result.passLine).toEqual({ amount: 10, odds: 0 });
  });
});

describe('placePassLineOdds', () => {
  it('adds odds to an existing pass line bet', () => {
    const withBet = placePassLine(emptyBets, 10);
    const result = placePassLineOdds(withBet, 50);
    expect(result.passLine).toEqual({ amount: 10, odds: 50 });
  });

  it('does nothing if there is no pass line bet', () => {
    const result = placePassLineOdds(emptyBets, 50);
    expect(result.passLine).toBeNull();
  });

  it('does not overwrite existing odds', () => {
    const withOdds = placePassLineOdds(placePassLine(emptyBets, 10), 50);
    const result = placePassLineOdds(withOdds, 999);
    expect(result.passLine?.odds).toBe(50);
  });
});

describe('placeComeBet', () => {
  it('places a come bet on the come line with no number yet', () => {
    const result = placeComeBet(emptyBets, 10);
    expect(result.comeBets).toHaveLength(1);
    expect(result.comeBets[0]).toMatchObject({ amount: 10, odds: 0, number: null });
  });

  it('allows a second come bet', () => {
    const withOne = placeComeBet(emptyBets, 10);
    const result = placeComeBet(withOne, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('refuses a third come bet', () => {
    const withTwo = placeComeBet(placeComeBet(emptyBets, 10), 10);
    const result = placeComeBet(withTwo, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('assigns each come bet a unique id', () => {
    const result = placeComeBet(placeComeBet(emptyBets, 10), 10);
    expect(result.comeBets[0].id).not.toBe(result.comeBets[1].id);
  });
});

describe('placeComeOdds', () => {
  it('adds odds to the come bet on the given number', () => {
    let bets = placeComeBet(emptyBets, 10);
    bets = {
      ...bets,
      comeBets: [{ ...bets.comeBets[0], number: 6 }],
    };
    const result = placeComeOdds(bets, 6, 50);
    expect(result.comeBets[0].odds).toBe(50);
  });

  it('does not affect come bets on a different number', () => {
    let bets = placeComeBet(emptyBets, 10);
    bets = {
      ...bets,
      comeBets: [{ ...bets.comeBets[0], number: 6 }],
    };
    const result = placeComeOdds(bets, 8, 40);
    expect(result.comeBets[0].odds).toBe(0);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/engine/crapsEngine.test.ts`
Expected: FAIL — `./crapsEngine` module doesn't exist yet.

- [ ] **Step 3: Write `src/engine/crapsEngine.ts` (placement functions)**

```typescript
import type { BetState, PointNumber } from './types';

export function placePassLine(bets: BetState, amount: number): BetState {
  if (bets.passLine) return bets;
  return { ...bets, passLine: { amount, odds: 0 } };
}

export function placePassLineOdds(bets: BetState, amount: number): BetState {
  if (!bets.passLine || bets.passLine.odds > 0) return bets;
  return { ...bets, passLine: { ...bets.passLine, odds: amount } };
}

export function placeComeBet(bets: BetState, amount: number): BetState {
  if (bets.comeBets.length >= 2) return bets;
  const id = `come-${bets.comeBets.length}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return { ...bets, comeBets: [...bets.comeBets, { id, amount, odds: 0, number: null }] };
}

export function placeComeOdds(bets: BetState, number: PointNumber, amount: number): BetState {
  return {
    ...bets,
    comeBets: bets.comeBets.map((cb) =>
      cb.number === number && cb.odds === 0 ? { ...cb, odds: amount } : cb
    ),
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/engine/crapsEngine.test.ts`
Expected: PASS (9 tests).

- [ ] **Step 5: Commit**

```bash
git add src/engine/crapsEngine.ts src/engine/crapsEngine.test.ts
git commit -m "feat: add pass line and come bet placement functions"
```

---

### Task 4: Roll resolution

**Files:**
- Modify: `craps-trainer/src/engine/crapsEngine.ts` (append `resolveRoll`)
- Modify: `craps-trainer/src/engine/crapsEngine.test.ts` (append roll resolution tests)

**Interfaces:**
- Consumes: `BetState`, `ComeBet`, `PointNumber`, `GamePhase` from `./types`; `ODDS_PAYOUT` from `./odds`.
- Produces:
  ```typescript
  export interface RollOutcome {
    roll: [number, number];
    total: number;
    passLineResult: 'win' | 'lose' | 'point_set' | 'none';
    comeBetResults: Array<{ id: string; result: 'win' | 'lose' | 'moved_to_number'; number?: PointNumber }>;
    sevenOut: boolean;
    pointMade: boolean;
  }
  export interface ResolveRollResult {
    outcome: RollOutcome;
    newBets: BetState;
    newPhase: GamePhase;
    newPoint: PointNumber | null;
    bankrollReturn: number;
  }
  export function resolveRoll(phase: GamePhase, point: PointNumber | null, bets: BetState, roll: [number, number]): ResolveRollResult
  ```
  `bankrollReturn` is the total cash to add back to the bankroll from this roll (original stakes + winnings for every bet that won this roll; `0` contribution from bets that lost, since their stake was already deducted from the bankroll at placement time).

- [ ] **Step 1: Write the failing tests**

Append to `src/engine/crapsEngine.test.ts`:

```typescript
import { resolveRoll } from './crapsEngine';

describe('resolveRoll — come-out phase', () => {
  it('wins the pass line on a come-out 7', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [4, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.bankrollReturn).toBe(20);
    expect(result.newBets.passLine).toBeNull();
    expect(result.newPhase).toBe('come_out');
  });

  it('wins the pass line on a come-out 11', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [5, 6]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.bankrollReturn).toBe(20);
  });

  it('loses the pass line on come-out 2, 3, or 12', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    for (const roll of [[1, 1], [1, 2], [6, 6]] as [number, number][]) {
      const result = resolveRoll('come_out', null, bets, roll);
      expect(result.outcome.passLineResult).toBe('lose');
      expect(result.bankrollReturn).toBe(0);
      expect(result.newBets.passLine).toBeNull();
    }
  });

  it('sets the point on 4/5/6/8/9/10 and moves to point_on', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [4, 2]);
    expect(result.outcome.passLineResult).toBe('point_set');
    expect(result.newPhase).toBe('point_on');
    expect(result.newPoint).toBe(6);
    expect(result.newBets.passLine).toEqual({ amount: 10, odds: 0 });
  });
});

describe('resolveRoll — point_on phase', () => {
  it('wins pass line + odds when the point repeats (point 6, 6:5 odds)', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 50 }, comeBets: [] };
    const result = resolveRoll('point_on', 6, bets, [3, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.outcome.pointMade).toBe(true);
    // stake back (20) + odds stake back and win (50 + 50*6/5 = 110) = 130
    expect(result.bankrollReturn).toBe(130);
    expect(result.newPhase).toBe('come_out');
    expect(result.newPoint).toBeNull();
  });

  it('sevens out, losing pass line and all come bets', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [
        { id: 'c1', amount: 10, odds: 40, number: 9 },
        { id: 'c2', amount: 10, odds: 0, number: null },
      ],
    };
    const result = resolveRoll('point_on', 6, bets, [4, 3]);
    expect(result.outcome.sevenOut).toBe(true);
    expect(result.outcome.passLineResult).toBe('lose');
    expect(result.outcome.comeBetResults).toEqual([
      { id: 'c1', result: 'lose' },
      { id: 'c2', result: 'lose' },
    ]);
    expect(result.bankrollReturn).toBe(0);
    expect(result.newBets).toEqual({ passLine: null, comeBets: [] });
    expect(result.newPhase).toBe('come_out');
    expect(result.newPoint).toBeNull();
  });

  it('wins a come bet whose number is rolled (number 9, 3:2 odds)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    const result = resolveRoll('point_on', 6, bets, [5, 4]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    // stake back (20) + odds stake back and win (40 + 40*3/2 = 100) = 120
    expect(result.bankrollReturn).toBe(120);
    expect(result.newBets.comeBets).toHaveLength(0);
  });

  it('moves a come bet on the come line to a number when a point number is rolled', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const result = resolveRoll('point_on', 6, bets, [5, 4]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'moved_to_number', number: 9 }]);
    expect(result.newBets.comeBets[0]).toEqual({ id: 'c1', amount: 10, odds: 0, number: 9 });
    expect(result.bankrollReturn).toBe(0);
  });

  it('leaves come bets already on a number untouched when a non-matching, non-7 total is rolled', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    // total 4 while come bet is on 9 and point is 6 — nothing resolves
    const result = resolveRoll('point_on', 6, bets, [1, 3]);
    expect(result.outcome.comeBetResults).toEqual([]);
    expect(result.newBets.comeBets[0]).toEqual({ id: 'c1', amount: 10, odds: 40, number: 9 });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/engine/crapsEngine.test.ts`
Expected: FAIL — `resolveRoll` is not exported yet.

- [ ] **Step 3: Append `resolveRoll` to `src/engine/crapsEngine.ts`**

```typescript
import { ODDS_PAYOUT } from './odds';
import type { GamePhase } from './types';

export interface RollOutcome {
  roll: [number, number];
  total: number;
  passLineResult: 'win' | 'lose' | 'point_set' | 'none';
  comeBetResults: Array<{ id: string; result: 'win' | 'lose' | 'moved_to_number'; number?: PointNumber }>;
  sevenOut: boolean;
  pointMade: boolean;
}

export interface ResolveRollResult {
  outcome: RollOutcome;
  newBets: BetState;
  newPhase: GamePhase;
  newPoint: PointNumber | null;
  bankrollReturn: number;
}

const POINT_NUMBERS: PointNumber[] = [4, 5, 6, 8, 9, 10];

export function resolveRoll(
  phase: GamePhase,
  point: PointNumber | null,
  bets: BetState,
  roll: [number, number]
): ResolveRollResult {
  const total = roll[0] + roll[1];
  let bankrollReturn = 0;
  let newPassLine = bets.passLine;
  let newComeBets = bets.comeBets;
  let passLineResult: RollOutcome['passLineResult'] = 'none';
  let sevenOut = false;
  let pointMade = false;
  let newPhase = phase;
  let newPoint = point;
  const comeBetResults: RollOutcome['comeBetResults'] = [];

  if (phase === 'come_out') {
    if (total === 7 || total === 11) {
      if (newPassLine) {
        bankrollReturn += newPassLine.amount * 2;
        passLineResult = 'win';
        newPassLine = null;
      }
    } else if (total === 2 || total === 3 || total === 12) {
      if (newPassLine) {
        passLineResult = 'lose';
        newPassLine = null;
      }
    } else {
      newPoint = total as PointNumber;
      newPhase = 'point_on';
      passLineResult = 'point_set';
    }
  } else {
    if (total === point) {
      if (newPassLine) {
        const [num, den] = ODDS_PAYOUT[point];
        const oddsWin = newPassLine.odds > 0 ? newPassLine.odds + (newPassLine.odds * num) / den : 0;
        bankrollReturn += newPassLine.amount * 2 + oddsWin;
        passLineResult = 'win';
        newPassLine = null;
      }
      pointMade = true;
      newPhase = 'come_out';
      newPoint = null;
    } else if (total === 7) {
      sevenOut = true;
      if (newPassLine) {
        passLineResult = 'lose';
        newPassLine = null;
      }
      comeBetResults.push(...bets.comeBets.map((cb) => ({ id: cb.id, result: 'lose' as const })));
      newComeBets = [];
      newPhase = 'come_out';
      newPoint = null;
    } else {
      const remaining: typeof bets.comeBets = [];
      for (const cb of bets.comeBets) {
        if (cb.number === total) {
          const [num, den] = ODDS_PAYOUT[total as PointNumber];
          const oddsWin = cb.odds > 0 ? cb.odds + (cb.odds * num) / den : 0;
          bankrollReturn += cb.amount * 2 + oddsWin;
          comeBetResults.push({ id: cb.id, result: 'win' });
        } else {
          remaining.push(cb);
        }
      }
      if ((POINT_NUMBERS as number[]).includes(total)) {
        newComeBets = remaining.map((cb) => {
          if (cb.number === null) {
            comeBetResults.push({ id: cb.id, result: 'moved_to_number', number: total as PointNumber });
            return { ...cb, number: total as PointNumber };
          }
          return cb;
        });
      } else {
        newComeBets = remaining;
      }
    }
  }

  return {
    outcome: { roll, total, passLineResult, comeBetResults, sevenOut, pointMade },
    newBets: { passLine: newPassLine, comeBets: newComeBets },
    newPhase,
    newPoint,
    bankrollReturn,
  };
}
```

Also add the `PointNumber` import at the top of `src/engine/crapsEngine.ts` if not already present:

```typescript
import type { BetState, PointNumber } from './types';
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/engine/crapsEngine.test.ts`
Expected: PASS (all placement + roll resolution tests, 16 total).

- [ ] **Step 5: Commit**

```bash
git add src/engine/crapsEngine.ts src/engine/crapsEngine.test.ts
git commit -m "feat: add craps roll resolution engine"
```

---

### Task 5: Tutorial recommendation engine

**Files:**
- Create: `craps-trainer/src/engine/tutorialEngine.ts`
- Create: `craps-trainer/src/engine/tutorialEngine.test.ts`

**Interfaces:**
- Consumes: `BetState`, `GamePhase`, `PointNumber` from `./types`; `maxOdds` from `./odds`.
- Produces:
  ```typescript
  export type BetSpot = 'pass_line' | 'come' | 'pass_line_odds' | 'come_odds';
  export interface TutorialInstruction {
    message: string;
    targetSpot: BetSpot | null;
    recommendedAmount: number;
    number?: PointNumber;
  }
  export function getInstruction(phase: GamePhase, point: PointNumber | null, bets: BetState, baseUnit: number, bankroll: number): TutorialInstruction | null
  export function checkMismatch(instruction: TutorialInstruction | null, placedSpot: BetSpot, placedAmount: number): string | null
  ```

- [ ] **Step 1: Write the failing tests**

```typescript
// src/engine/tutorialEngine.test.ts
import { describe, it, expect } from 'vitest';
import { getInstruction, checkMismatch } from './tutorialEngine';
import type { BetState } from './types';

const emptyBets: BetState = { passLine: null, comeBets: [] };

describe('getInstruction', () => {
  it('recommends the pass line bet on come-out with nothing placed', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500);
    expect(instruction).toEqual({
      message: 'Place $10 on Pass Line',
      targetSpot: 'pass_line',
      recommendedAmount: 10,
    });
  });

  it('recommends pass line odds once the point is set', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Add $50 odds behind Pass Line 6',
      targetSpot: 'pass_line_odds',
      recommendedAmount: 50,
    });
  });

  it('recommends a come bet once pass line odds are working and fewer than 2 come bets exist', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 50 }, comeBets: [] };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Place $10 on Come',
      targetSpot: 'come',
      recommendedAmount: 10,
    });
  });

  it('recommends odds for a come bet that has moved to a number', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: 9 }],
    };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Add $40 odds behind Come 9',
      targetSpot: 'come_odds',
      recommendedAmount: 40,
      number: 9,
    });
  });

  it('reports fully set once pass line + 2 come bets are all working with odds', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [
        { id: 'c1', amount: 10, odds: 40, number: 9 },
        { id: 'c2', amount: 10, odds: 30, number: 4 },
      ],
    };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: "You're fully set — roll away",
      targetSpot: null,
      recommendedAmount: 0,
    });
  });

  it('caps the recommended amount to the remaining bankroll', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 4);
    expect(instruction).toEqual({
      message: 'Place $4 on Pass Line',
      targetSpot: 'pass_line',
      recommendedAmount: 4,
    });
  });
});

describe('checkMismatch', () => {
  it('returns null when the placed bet matches the instruction', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'pass_line', 10)).toBeNull();
  });

  it('returns a correction message when the amount is wrong', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'pass_line', 25)).toBe(
      'Molly calls for $10 here, not $25'
    );
  });

  it('returns null when the placed spot is unrelated to the current instruction', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'come', 10)).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/engine/tutorialEngine.test.ts`
Expected: FAIL — `./tutorialEngine` module doesn't exist yet.

- [ ] **Step 3: Write `src/engine/tutorialEngine.ts`**

```typescript
import type { BetState, GamePhase, PointNumber } from './types';
import { maxOdds } from './odds';

export type BetSpot = 'pass_line' | 'come' | 'pass_line_odds' | 'come_odds';

export interface TutorialInstruction {
  message: string;
  targetSpot: BetSpot | null;
  recommendedAmount: number;
  number?: PointNumber;
}

export function getInstruction(
  phase: GamePhase,
  point: PointNumber | null,
  bets: BetState,
  baseUnit: number,
  bankroll: number
): TutorialInstruction | null {
  const cap = (amount: number) => Math.min(amount, bankroll);

  if (phase === 'come_out' && !bets.passLine) {
    return {
      message: `Place $${cap(baseUnit)} on Pass Line`,
      targetSpot: 'pass_line',
      recommendedAmount: cap(baseUnit),
    };
  }

  if (phase === 'point_on' && bets.passLine && bets.passLine.odds === 0) {
    const odds = maxOdds(point as PointNumber, baseUnit);
    return {
      message: `Add $${cap(odds)} odds behind Pass Line ${point}`,
      targetSpot: 'pass_line_odds',
      recommendedAmount: cap(odds),
    };
  }

  if (phase === 'point_on' && bets.comeBets.length < 2) {
    return {
      message: `Place $${cap(baseUnit)} on Come`,
      targetSpot: 'come',
      recommendedAmount: cap(baseUnit),
    };
  }

  const comeNeedingOdds = bets.comeBets.find((cb) => cb.number !== null && cb.odds === 0);
  if (comeNeedingOdds) {
    const odds = maxOdds(comeNeedingOdds.number as PointNumber, baseUnit);
    return {
      message: `Add $${cap(odds)} odds behind Come ${comeNeedingOdds.number}`,
      targetSpot: 'come_odds',
      recommendedAmount: cap(odds),
      number: comeNeedingOdds.number as PointNumber,
    };
  }

  if (phase === 'point_on') {
    return {
      message: "You're fully set — roll away",
      targetSpot: null,
      recommendedAmount: 0,
    };
  }

  return null;
}

export function checkMismatch(
  instruction: TutorialInstruction | null,
  placedSpot: BetSpot,
  placedAmount: number
): string | null {
  if (!instruction || instruction.targetSpot !== placedSpot) return null;
  if (placedAmount !== instruction.recommendedAmount) {
    return `Molly calls for $${instruction.recommendedAmount} here, not $${placedAmount}`;
  }
  return null;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/engine/tutorialEngine.test.ts`
Expected: PASS (9 tests).

- [ ] **Step 5: Commit**

```bash
git add src/engine/tutorialEngine.ts src/engine/tutorialEngine.test.ts
git commit -m "feat: add tutorial recommendation engine"
```

---

### Task 6: Game state hook

**Files:**
- Create: `craps-trainer/src/hooks/useCrapsGame.ts`

**Interfaces:**
- Consumes: `GameState`, `PointNumber` from `../engine/types`; `placePassLine`, `placePassLineOdds`, `placeComeBet`, `placeComeOdds`, `resolveRoll` from `../engine/crapsEngine`; `getInstruction`, `checkMismatch`, `BetSpot`, `TutorialInstruction` from `../engine/tutorialEngine`.
- Produces:
  ```typescript
  export interface UseCrapsGame {
    state: GameState;
    instruction: TutorialInstruction | null;
    mismatchNote: string | null;
    shooterSummary: string | null;
    tutorialOn: boolean;
    selectedChip: number | null;
    setTutorialOn: (on: boolean) => void;
    selectChip: (amount: number) => void;
    placeBetOnSpot: (spot: BetSpot, comeNumber?: PointNumber) => void;
    roll: () => void;
  }
  export function useCrapsGame(startingBankroll: number, baseUnit: number): UseCrapsGame
  ```
  This is the only place components read/mutate game state — no other file should call the engine functions directly.

This task has no dedicated unit test file: it's a thin React glue layer over the already-tested engine functions. It's exercised through manual browser verification once wired into `App` (Task 11).

- [ ] **Step 1: Write `src/hooks/useCrapsGame.ts`**

```typescript
import { useCallback, useState } from 'react';
import type { GameState, PointNumber } from '../engine/types';
import {
  placePassLine,
  placePassLineOdds,
  placeComeBet,
  placeComeOdds,
  resolveRoll,
} from '../engine/crapsEngine';
import {
  getInstruction,
  checkMismatch,
  type BetSpot,
  type TutorialInstruction,
} from '../engine/tutorialEngine';

export interface UseCrapsGame {
  state: GameState;
  instruction: TutorialInstruction | null;
  mismatchNote: string | null;
  shooterSummary: string | null;
  tutorialOn: boolean;
  selectedChip: number | null;
  setTutorialOn: (on: boolean) => void;
  selectChip: (amount: number) => void;
  placeBetOnSpot: (spot: BetSpot, comeNumber?: PointNumber) => void;
  roll: () => void;
}

export function useCrapsGame(startingBankroll: number, baseUnit: number): UseCrapsGame {
  const [state, setState] = useState<GameState>({
    phase: 'come_out',
    point: null,
    bankroll: startingBankroll,
    baseUnit,
    bets: { passLine: null, comeBets: [] },
    lastRoll: null,
  });
  const [tutorialOn, setTutorialOn] = useState(true);
  const [selectedChip, setSelectedChip] = useState<number | null>(null);
  const [mismatchNote, setMismatchNote] = useState<string | null>(null);
  const [shooterSummary, setShooterSummary] = useState<string | null>(null);

  const instruction = getInstruction(state.phase, state.point, state.bets, state.baseUnit, state.bankroll);

  const selectChip = useCallback((amount: number) => setSelectedChip(amount), []);

  const placeBetOnSpot = useCallback(
    (spot: BetSpot, comeNumber?: PointNumber) => {
      if (selectedChip === null || selectedChip > state.bankroll) return;
      const chip = selectedChip;
      setState((prev) => {
        let newBets = prev.bets;
        if (spot === 'pass_line') newBets = placePassLine(prev.bets, chip);
        if (spot === 'come') newBets = placeComeBet(prev.bets, chip);
        if (spot === 'pass_line_odds') newBets = placePassLineOdds(prev.bets, chip);
        if (spot === 'come_odds' && comeNumber) newBets = placeComeOdds(prev.bets, comeNumber, chip);
        if (newBets === prev.bets) return prev;
        return { ...prev, bets: newBets, bankroll: prev.bankroll - chip };
      });
      setMismatchNote(checkMismatch(instruction, spot, chip));
      setSelectedChip(null);
      setShooterSummary(null);
    },
    [selectedChip, state.bankroll, instruction]
  );

  const roll = useCallback(() => {
    const dice: [number, number] = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
    setState((prev) => {
      const result = resolveRoll(prev.phase, prev.point, prev.bets, dice);
      if (result.outcome.sevenOut) {
        setShooterSummary('Seven-out — shooter\'s run ends. New shooter coming up.');
      }
      return {
        ...prev,
        phase: result.newPhase,
        point: result.newPoint,
        bets: result.newBets,
        bankroll: prev.bankroll + result.bankrollReturn,
        lastRoll: dice,
      };
    });
    setMismatchNote(null);
  }, []);

  return {
    state,
    instruction,
    mismatchNote,
    shooterSummary,
    tutorialOn,
    selectedChip,
    setTutorialOn,
    selectChip,
    placeBetOnSpot,
    roll,
  };
}
```

- [ ] **Step 2: Verify the project still typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useCrapsGame.ts
git commit -m "feat: add useCrapsGame hook orchestrating engine state"
```

---

### Task 7: Setup screen

**Files:**
- Create: `craps-trainer/src/components/SetupScreen.tsx`

**Interfaces:**
- Consumes: none from other components.
- Produces: `SetupScreen` component with props `{ onStart: (bankroll: number, baseUnit: number) => void }`.

- [ ] **Step 1: Write `src/components/SetupScreen.tsx`**

```tsx
import { useState } from 'react';

interface SetupScreenProps {
  onStart: (bankroll: number, baseUnit: number) => void;
}

export default function SetupScreen({ onStart }: SetupScreenProps) {
  const [bankroll, setBankroll] = useState(500);
  const [baseUnit, setBaseUnit] = useState(10);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-900 text-white">
      <form
        className="bg-neutral-800 rounded-lg p-8 w-80 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          onStart(bankroll, baseUnit);
        }}
      >
        <h1 className="text-xl font-semibold text-yellow-400">3-Point Molly Trainer</h1>

        <label className="flex flex-col gap-1 text-sm">
          Starting bankroll
          <input
            type="number"
            min={1}
            value={bankroll}
            onChange={(e) => setBankroll(Number(e.target.value))}
            className="bg-neutral-700 rounded px-3 py-2"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Base bet unit
          <input
            type="number"
            min={1}
            value={baseUnit}
            onChange={(e) => setBaseUnit(Number(e.target.value))}
            className="bg-neutral-700 rounded px-3 py-2"
          />
        </label>

        <button
          type="submit"
          className="bg-yellow-500 text-black font-semibold rounded py-2 mt-2 hover:bg-yellow-400"
        >
          Start Session
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Verify it typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/SetupScreen.tsx
git commit -m "feat: add setup screen for bankroll and base unit"
```

---

### Task 8: Table component with background image and overlays

**Files:**
- Create: `craps-trainer/src/assets/table-bg.jpg` (copy of `craps-trainer/086bdaaa-64d3-4f2f-a3eb-af64446c44fc.jpg`)
- Create: `craps-trainer/src/components/Table.tsx`

**Interfaces:**
- Consumes: `BetState`, `PointNumber` from `../engine/types`; `BetSpot` from `../engine/tutorialEngine`.
- Produces: `Table` component with props `{ bets: BetState; point: PointNumber | null; recommendedSpot: BetSpot | null | undefined; onSpotClick: (spot: BetSpot, comeNumber?: PointNumber) => void }`.

- [ ] **Step 1: Copy the background image into the source tree**

Run: `cd craps-trainer && cp 086bdaaa-64d3-4f2f-a3eb-af64446c44fc.jpg src/assets/table-bg.jpg`
Expected: `src/assets/table-bg.jpg` exists.

- [ ] **Step 2: Write `src/components/Table.tsx`**

```tsx
import type { BetState, PointNumber } from '../engine/types';
import type { BetSpot } from '../engine/tutorialEngine';
import tableBg from '../assets/table-bg.jpg';

interface TableProps {
  bets: BetState;
  point: PointNumber | null;
  recommendedSpot: BetSpot | null | undefined;
  onSpotClick: (spot: BetSpot, comeNumber?: PointNumber) => void;
}

const NUMBER_BOXES: PointNumber[] = [4, 5, 6, 8, 9, 10];

function highlightClass(active: boolean) {
  return active
    ? 'border-yellow-300 shadow-[0_0_10px_rgba(255,210,63,0.9)] bg-yellow-300/15'
    : 'border-yellow-500/60 bg-yellow-500/5 hover:bg-yellow-500/10';
}

export default function Table({ bets, point, recommendedSpot, onSpotClick }: TableProps) {
  const comeOnLine = bets.comeBets.find((cb) => cb.number === null);
  const comeNeedingOdds = bets.comeBets.find((cb) => cb.number !== null && cb.odds === 0);

  return (
    <div
      className="relative w-full rounded-lg overflow-hidden"
      style={{
        aspectRatio: '655 / 635',
        backgroundImage: `url(${tableBg})`,
        backgroundSize: '156.5% auto',
        backgroundPosition: '0% 0%',
      }}
    >
      <div className="absolute grid grid-cols-6 gap-[2%]" style={{ top: '20%', left: '38%', width: '60%', height: '14%' }}>
        {NUMBER_BOXES.map((n) => {
          const hasComeOdds = comeNeedingOdds?.number === n;
          return (
            <button
              key={n}
              type="button"
              className={`border-2 rounded ${highlightClass(hasComeOdds)}`}
              onClick={() => hasComeOdds && onSpotClick('come_odds', n)}
            />
          );
        })}
      </div>

      <button
        type="button"
        className={`absolute border-2 rounded ${highlightClass(recommendedSpot === 'come')}`}
        style={{ top: '41%', left: '23%', width: '64%', height: '9%' }}
        onClick={() => onSpotClick('come')}
      />

      <button
        type="button"
        className={`absolute border-2 rounded ${highlightClass(
          recommendedSpot === 'pass_line' || recommendedSpot === 'pass_line_odds'
        )}`}
        style={{ top: '68%', left: '23%', width: '64%', height: '8%' }}
        onClick={() => onSpotClick(bets.passLine ? 'pass_line_odds' : 'pass_line')}
      />

      <div
        className="absolute border-2 rounded-lg border-yellow-500/40 bg-yellow-500/5"
        style={{ top: '9%', left: '16%', width: '7.5%', height: '60%' }}
      />

      {point && (
        <div className="absolute top-2 right-2 bg-black/60 text-yellow-300 text-xs px-2 py-1 rounded">
          Point: {point}
        </div>
      )}

      {comeOnLine && (
        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
          Come bet in transit — waiting for a number
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify it typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/assets/table-bg.jpg src/components/Table.tsx
git commit -m "feat: add table component with background image and bet overlays"
```

---

### Task 9: Chip tray

**Files:**
- Create: `craps-trainer/src/components/ChipTray.tsx`

**Interfaces:**
- Consumes: none from other components.
- Produces: `ChipTray` component with props `{ selectedChip: number | null; onSelectChip: (amount: number) => void }`.

- [ ] **Step 1: Write `src/components/ChipTray.tsx`**

```tsx
const CHIP_VALUES = [1, 5, 10, 25, 100] as const;

const CHIP_COLORS: Record<(typeof CHIP_VALUES)[number], string> = {
  1: 'from-red-500 to-red-900',
  5: 'from-blue-500 to-blue-900',
  10: 'from-green-500 to-green-900',
  25: 'from-purple-500 to-purple-900',
  100: 'from-neutral-300 to-neutral-600',
};

interface ChipTrayProps {
  selectedChip: number | null;
  onSelectChip: (amount: number) => void;
}

export default function ChipTray({ selectedChip, onSelectChip }: ChipTrayProps) {
  return (
    <div className="flex gap-2">
      {CHIP_VALUES.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onSelectChip(value)}
          className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${CHIP_COLORS[value]} ${
            selectedChip === value ? 'border-yellow-300 scale-110' : 'border-white/80'
          } transition-transform`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify it typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ChipTray.tsx
git commit -m "feat: add chip tray for bet denomination selection"
```

---

### Task 10: Dice component

**Files:**
- Create: `craps-trainer/src/components/Dice.tsx`

**Interfaces:**
- Consumes: none from other components.
- Produces: `Dice` component with props `{ lastRoll: [number, number] | null; onRoll: () => void }`.

- [ ] **Step 1: Write `src/components/Dice.tsx`**

```tsx
import { useState } from 'react';

interface DiceProps {
  lastRoll: [number, number] | null;
  onRoll: () => void;
}

const PIPS: Record<number, string> = {
  1: '⚀',
  2: '⚁',
  3: '⚂',
  4: '⚃',
  5: '⚄',
  6: '⚅',
};

export default function Dice({ lastRoll, onRoll }: DiceProps) {
  const [rolling, setRolling] = useState(false);

  const handleClick = () => {
    if (rolling) return;
    setRolling(true);
    window.setTimeout(() => {
      onRoll();
      setRolling(false);
    }, 400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={rolling}
      className={`w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-900 flex items-center justify-center text-2xl text-white shadow-lg ${
        rolling ? 'animate-spin' : ''
      }`}
    >
      {lastRoll ? `${PIPS[lastRoll[0]]}${PIPS[lastRoll[1]]}` : '🎲'}
    </button>
  );
}
```

- [ ] **Step 2: Verify it typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Dice.tsx
git commit -m "feat: add dice roll component with tumble animation"
```

---

### Task 11: Tutorial banner and stats bar

**Files:**
- Create: `craps-trainer/src/components/TutorialBanner.tsx`
- Create: `craps-trainer/src/components/StatsBar.tsx`

**Interfaces:**
- Consumes: `TutorialInstruction` from `../engine/tutorialEngine`.
- Produces: `TutorialBanner` component with props `{ instruction: TutorialInstruction | null; mismatchNote: string | null; shooterSummary: string | null; enabled: boolean }`; `StatsBar` component with props `{ bankroll: number; currentBet: number; tutorialOn: boolean; onToggleTutorial: (on: boolean) => void }`.

- [ ] **Step 1: Write `src/components/TutorialBanner.tsx`**

```tsx
import type { TutorialInstruction } from '../engine/tutorialEngine';

interface TutorialBannerProps {
  instruction: TutorialInstruction | null;
  mismatchNote: string | null;
  shooterSummary: string | null;
  enabled: boolean;
}

export default function TutorialBanner({ instruction, mismatchNote, shooterSummary, enabled }: TutorialBannerProps) {
  if (!enabled) return null;

  return (
    <div className="bg-black/50 border border-yellow-500 rounded px-3 py-2 text-sm text-center text-white">
      {shooterSummary && <div className="text-yellow-300 mb-1">{shooterSummary}</div>}
      {instruction && <div>💡 {instruction.message}</div>}
      {mismatchNote && <div className="text-orange-300 mt-1 text-xs">{mismatchNote}</div>}
    </div>
  );
}
```

- [ ] **Step 2: Write `src/components/StatsBar.tsx`**

```tsx
interface StatsBarProps {
  bankroll: number;
  currentBet: number;
  tutorialOn: boolean;
  onToggleTutorial: (on: boolean) => void;
}

export default function StatsBar({ bankroll, currentBet, tutorialOn, onToggleTutorial }: StatsBarProps) {
  return (
    <div className="flex justify-between items-center text-sm text-white/90 px-1">
      <span>Bankroll: ${bankroll.toFixed(2)}</span>
      <span>Bet: ${currentBet.toFixed(2)}</span>
      <label className="flex items-center gap-2 text-xs">
        Tutorial
        <input
          type="checkbox"
          checked={tutorialOn}
          onChange={(e) => onToggleTutorial(e.target.checked)}
        />
      </label>
    </div>
  );
}
```

- [ ] **Step 3: Verify it typechecks**

Run: `cd craps-trainer && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/TutorialBanner.tsx src/components/StatsBar.tsx
git commit -m "feat: add tutorial banner and stats bar components"
```

---

### Task 12: App integration and manual verification

**Files:**
- Modify: `craps-trainer/src/App.tsx`

**Interfaces:**
- Consumes: `useCrapsGame` from `./hooks/useCrapsGame`; `SetupScreen`, `Table`, `ChipTray`, `Dice`, `TutorialBanner`, `StatsBar` from `./components/*`.
- Produces: the fully assembled app — no later task depends on this one.

- [ ] **Step 1: Rewrite `src/App.tsx` to wire every component together**

```tsx
import { useState } from 'react';
import SetupScreen from './components/SetupScreen';
import Table from './components/Table';
import ChipTray from './components/ChipTray';
import Dice from './components/Dice';
import TutorialBanner from './components/TutorialBanner';
import StatsBar from './components/StatsBar';
import { useCrapsGame } from './hooks/useCrapsGame';

function GameScreen({ startingBankroll, baseUnit }: { startingBankroll: number; baseUnit: number }) {
  const game = useCrapsGame(startingBankroll, baseUnit);
  const currentBet =
    (game.state.bets.passLine?.amount ?? 0) +
    (game.state.bets.passLine?.odds ?? 0) +
    game.state.bets.comeBets.reduce((sum, cb) => sum + cb.amount + cb.odds, 0);

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-4 flex flex-col gap-3 max-w-xl mx-auto">
      <Table
        bets={game.state.bets}
        point={game.state.point}
        recommendedSpot={game.instruction?.targetSpot}
        onSpotClick={game.placeBetOnSpot}
      />

      <TutorialBanner
        instruction={game.instruction}
        mismatchNote={game.mismatchNote}
        shooterSummary={game.shooterSummary}
        enabled={game.tutorialOn}
      />

      <div className="flex justify-between items-center">
        <ChipTray selectedChip={game.selectedChip} onSelectChip={game.selectChip} />
        <Dice lastRoll={game.state.lastRoll} onRoll={game.roll} />
      </div>

      <StatsBar
        bankroll={game.state.bankroll}
        currentBet={currentBet}
        tutorialOn={game.tutorialOn}
        onToggleTutorial={game.setTutorialOn}
      />
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<{ bankroll: number; baseUnit: number } | null>(null);

  if (!session) {
    return <SetupScreen onStart={(bankroll, baseUnit) => setSession({ bankroll, baseUnit })} />;
  }

  return <GameScreen startingBankroll={session.bankroll} baseUnit={session.baseUnit} />;
}
```

- [ ] **Step 2: Run the full test suite**

Run: `cd craps-trainer && npm test`
Expected: PASS — all engine tests from Tasks 2, 3, 4, and 5 (30 tests total).

- [ ] **Step 3: Typecheck and build**

Run: `npx tsc --noEmit && npm run build`
Expected: no type errors, `dist/` produced.

- [ ] **Step 4: Manual browser verification**

Run: `npm run dev`, open the app, and confirm:
- Setup screen accepts bankroll/base unit and starts a session.
- Tutorial banner recommends Pass Line first; clicking a chip then the Pass Line spot places it and bankroll decreases.
- After a point is set, the tutorial recommends Pass Line odds, then Come, then Come odds once a come bet moves to a number.
- Rolling the point number returns stake + odds winnings to the bankroll and returns to come-out.
- Rolling a 7 while a point is on triggers a seven-out summary, clears all bets, and a new shooter starts at come-out automatically.
- Toggling the tutorial off hides the banner; toggling it back on restores it.
- Placing a bet different from the recommended spot/amount still succeeds and shows the inline mismatch note.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire setup, table, chips, dice, tutorial, and stats into full app"
```

---

## Self-Review Notes

- **Spec coverage:** Setup screen (Task 7), table + image overlays (Task 8), chip selection + bet placement (Tasks 3, 9), dice rolling + animation (Task 10), tutorial engine incl. odds step, mismatch note, insufficient-bankroll cap, and fully-set message (Task 5), session flow / seven-out / auto new shooter (Task 6), stats bar + tutorial toggle default-on (Task 11), Vitest coverage of engine + tutorial logic (Tasks 2, 3, 4, 5) — all spec sections have a corresponding task.
- **Placeholder scan:** no TBD/TODO markers; every step has runnable code and exact commands.
- **Type consistency:** `BetSpot`, `TutorialInstruction`, `GameState`, `BetState`, `ComeBet`, `PointNumber`, and `ResolveRollResult` are defined once (Tasks 2, 4, 5) and reused with identical names/shapes in every later task (6 through 12).
