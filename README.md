# ShiftCover

A zero-login live shift cover board for call-center agents in **Morocco (`Africa/Casablanca`)** working **Canadian telecom shifts (`America/Toronto`, ET)**. Agents can browse open shifts, post a cover, or claim an available shift in seconds without creating an account.

![ShiftCover Live Board](docs/screenshots/live-board-light.png)

---

## How It Works

- **Zero-Login Identity + Personal PIN:** Agents identify themselves with **Name**, **Agent ID**, **Team Leader ID**, and a **4–6 digit PIN** (created automatically the first time an Agent ID is used).
- **Real IANA Timezone Conversion:** Uses standard `Intl` timezone formatting for `Africa/Casablanca` and `America/Toronto`—no hardcoded hour offsets—so Canadian Daylight Saving Time and Morocco clock changes (including Ramadan schedules) stay accurate year-round.
- **Single-Zone Board Cards:** Switching between **Morocco** and **Canada (ET)** in the top bar updates the entire app. Board cards display one clean time range in the active timezone, plus an amber `ends +1d` badge whenever a shift finishes on the next calendar day.
- **Monday–Saturday Schedule:** Working days are Mon–Sat only; Sunday is always off and excluded.
- **Instant Board Removal & TL Workflow:**
  - Posting a shift adds it immediately to the live board (highlighted with a `NEW` badge) without emailing anyone.
  - Accepting a shift removes it from the board immediately and records automatic notifications for **both Team Leaders** (the poster's TL and the covering agent's TL).
  - Posters can withdraw an open shift any time using their PIN (no emails sent).

---

## Screens & Features

### 1. Live Shift Board & Filters

Filter open covers using combined **AND** filters:
- **Queue:** `All queues`, `Ignite`, `VA`, `Callback`, `Tech Support`, `Credit Ops`, `Customer Support`
- **Day:** `Mon` – `Sat`
- **Agent Type:** `Billing`, `English only`, `French only`
- **Shift Length:** `Any`, `≤ 6h`, `8h+`
- **Search:** Instant filtering by agent name, Agent ID, or Team Leader ID

Live board activity triggers smooth card transitions and dismissible toast notifications when new shifts arrive or open covers are claimed.

<p align="center">
  <img src="docs/screenshots/mobile-dark.png" alt="ShiftCover Mobile Dark Mode" width="320" />
</p>

### 2. Post a Shift Cover

Click **+ Post a cover** to open the 4-step form with a live card preview:
1. Enter your **Name**, **Agent ID**, **Team Leader ID**, and **PIN**.
2. Choose the **Queue** and **Agent type**.
3. Pick the **Working day** (Mon–Sat) and optional note.
4. Select a time preset or enter custom 24-hour start/end times in your active timezone.

![Post a Shift Cover](docs/screenshots/post-cover.png)

### 3. Accept or Withdraw a Shift

Clicking **Accept this shift** opens the full confirmation page—the only screen showing **both timezones** (Morocco and Canada ET) side by side so the covering agent can double-check hours before confirming training and claiming the shift. Posters can also enter their PIN in the **Withdraw** panel to take down a shift.

![Accept a Shift Cover](docs/screenshots/accept-cover.png)

### 4. Team Leaders & Docs (`TL & Docs`)

Displays live KPI metrics (open shifts, shifts covered, TL emails dispatched, average shift length), workflow rules, and the latest dual-TL email summary.

---

## Installation & Running from GitHub

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** (included with Node.js)

### Local Setup

1. **Clone the repository:**

   ```bash
   git clone <your-repository-url>
   cd <repository-folder>
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for preview |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

### Running Unit Tests

```bash
npx tsx --test src/utils/shiftLogic.test.ts
```

---

## Deploying to Vercel

This project includes a `vercel.json` configuration for static SPA routing.

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the default Vite settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.
