# VikashSingh Pvt Ltd — 30-Second Trading Challenge

A highly polished, addictive, social-media-friendly trading game that simulates short-term market trading using a fictional asset called **VikashSingh Pvt Ltd (Ticker: VSP)**.

This is a demo trading game designed for LinkedIn, X, Instagram, Facebook, and educational purposes.
- **No real money** is involved.
- **No investment advice** is provided.
- Purely skill and fun-based simulation.

---

## 🚀 Key Features

- **Market Personality Engine**: Hidden market regimes (Bull/Bear trends, Accumulation, Distribution, Squeezes, Liquidations, News Spikes, and Chop) rotate every 30-60 seconds to create lifelike chart variance.
- **Interactive Charting**: Built using TradingView's high-performance `lightweight-charts` with custom markers for order entry and exit.
- **Ichimoku Cloud Overlay**: Educational indicator drawing conversion lines, base lines, and forward-shifted leading spans, complete with a jargon-free tutorial popup.
- **Web Audio Sound Effects**: Retro arcade sounds synthesized in real-time on trade placement, wins, and losses.
- **Daily Challenges & Streaks**: Growth goals (grow $50 to $100) with badge achievements (Bronze, Silver, Gold, Diamond) and hot win streak trackers.
- **LinkedIn Growth Loop**: Cooldown-managed balance refills requiring visits to the promoter's LinkedIn profile.
- **Social Sharing**: Report card generation with dynamic links for Twitter (X), LinkedIn, Facebook, and WhatsApp.
- **Replay Trades**: Step-by-step path replaying of completed trades to review P/L.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS v4, Vanilla CSS
- **Charting**: TradingView `lightweight-charts`
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Persistence**: LocalStorage

---

## 💻 Local Installation & Setup

1. **Clone or navigate to the repository directory**:
   ```bash
   cd "d:/Trading game"
   ```

2. **Install all package dependencies**:
   ```bash
   npm install
   ```

3. **Run the local development server**:
   ```bash
   npm run dev
   ```

4. **Open the browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to start playing.

---

## 🏗️ Building and Exporting

To create an optimized production build:
```bash
npm run build
```
This performs static type-checking and compiles the Next.js App Router routes into static bundles.

---

## 🌐 Vercel Production Deployment

To deploy the application to Vercel Free Tier:

### Option 1: Vercel CLI (Recommended)
1. Install the Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Deploy the application:
   ```bash
   vercel
   ```
3. To deploy to production:
   ```bash
   vercel --prod
   ```

### Option 2: GitHub Integration
1. Push the code repository to a GitHub, GitLab, or Bitbucket repository.
2. Log in to the [Vercel Dashboard](https://vercel.com).
3. Import the project repository and click **Deploy**. Vercel will automatically detect the Next.js 15 framework and configure building.
