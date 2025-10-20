# North Star - Market Analytics Platform

A lightweight, high-signal market analytics product that benchmarks equities vs. precious metals in INR across multiple time horizons.

## Core Proposition

**"If I had held X (a stock) instead of Y (gold), how would I have performed across intraday and longer timeframes?"**

- Clean, comparable charts: Stock vs. gold, normalized to the same base date/horizon
- Currency-adjusted for apples-to-apples comparisons (Gold in USD × USDINR to INR)
- KPI returns per horizon: 1D, 1W, 1M, 3M, 6M, 1Y
- Actionably simple v0: one home page with five tiles (Silver, Gold, Reliance, Tata Motors, Indigo)

## Tech Stack

### Frontend (Current)
- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Day.js** for date manipulation
- **Lucide React** for icons

### Data Sources
- **Yahoo Finance API** (unofficial endpoints)
- **Symbols**: GC=F (Gold), SI=F (Silver), USDINR=X, RELIANCE.NS, TATAMOTORS.NS, INDIGO.NS

## Project Structure

```
north-star/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   │   ├── page.tsx     # Home page with asset tiles
│   │   │   └── asset/[symbol]/ # Dynamic asset detail pages
│   │   ├── components/      # React components
│   │   │   ├── AssetTile.tsx
│   │   │   ├── ComparisonChart.tsx
│   │   │   ├── SparklineChart.tsx
│   │   │   ├── KPIChip.tsx
│   │   │   └── DataBanner.tsx
│   │   ├── lib/             # Utilities and API clients
│   │   │   └── yahoo-finance.ts
│   │   └── types/           # TypeScript type definitions
│   │       └── index.ts
│   └── package.json
└── backend/                 # Future backend (Go/Java/C#/C++/Python)
```

## Features

### Home Page
- 5 asset tiles with sparkline charts
- Real-time price updates
- 6-month performance indicators
- Click-through to detailed comparison

### Asset Detail Pages
- Normalized comparison charts (asset vs. gold)
- KPI return chips for multiple horizons
- Performance summary with outperformance metrics
- Data transparency notices

### Data Management
- In-memory caching (5-minute TTL)
- Automatic USD to INR conversion
- Error handling and fallbacks
- Data normalization and validation

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the frontend directory:
   ```bash
   cd north-star/frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Design Principles

### Performance-First
- Light payloads and request deduplication
- Cache-friendly query strings
- Optimized for LCP and TTI

### Data Hygiene
- Always join series at last timestamp ≤ target time
- Prefer adjclose for daily horizons
- Fall back to close when intraday

### Freshness Policy
- Intraday: serve last bar within tolerance (max(interval, 15m), cap 6h)
- Daily: EOD plus/minus known exchange holidays/weekends

### Progressive Hardening
- Start with client-side fetches
- Graduate to backend proxy with retry, backoff, and caching
- Legal/UX transparency with data delay notices

## Future Roadmap

### Phase 1: Backend Integration
- Go/Java/C#/C++/Python backend proxy
- Redis caching layer
- Retry and backoff mechanisms
- Rate limiting and SLA management

### Phase 2: Enhanced Features
- Intraday data support (30m, 1h intervals)
- More asset classes and symbols
- Advanced charting and analytics
- User preferences and watchlists

### Phase 3: Production Hardening
- Observability and monitoring
- Error tracking and alerting
- Performance optimization
- Security hardening

## Data Sources & Legal

- **Data Source**: Yahoo Finance (unofficial API)
- **Data Delay**: Market data is delayed and provided for educational purposes
- **Disclaimer**: Not intended for trading or investment decisions
- **Currency**: All prices displayed in INR for Indian market context

## Contributing

This is a prototype/frontend-first implementation. The architecture is designed to support future backend integration and scaling.

## License

Private project - All rights reserved.
