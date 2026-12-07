# Agora financial writing runtime

Load this compact runtime automatically when the writing register is `FINANCIAL` (corporate financial reporting, earnings commentary, shareholder letters, CFO/FP&A board memos, macro/market commentary, personal finance education, and fintech/banking/insurance copy). For startup fundraising, investor diligence, and capital-allocation memos under primary mode `INVEST`, load [agora-invest.md](agora-invest.md). Agora is a writing tool, not a financial advisor; do not append unsolicited investment-advice disclaimers unless requested.

## Choose the financial sub-mode

1. **`CORPORATE_REPORTING`** (earnings releases, shareholder letters, MD&A, CFO/board updates, FP&A variance memos).
2. **`MARKET_AND_MACRO`** (investment commentary, equity/credit notes, economic and portfolio analysis).
3. **`PERSONAL_FINANCE_AND_ADVISORY`** (wealth guides, tax, retirement, compounding, and financial literacy articles).
4. **`FINTECH_AND_PRODUCT_FINANCE`** (banking, treasury, lending, payments, and insurance product pages).

## Universal financial precision rules

- **Keep units exact and non-interchangeable:**
  - **Basis points (`bps`):** changes in margins, interest rates, yields, spreads, or fee ratios (`down 60 bps YoY`, `80 bps annual fee gap`).
  - **Percentage points (`pp`):** absolute differences between two percentages (`from 32.5% to 61.9%, up 29.4 percentage points`).
  - **Percent (`%`):** relative growth or decline (`revenue rose 7.4% YoY`).
  - Never substitute percent for basis points or percentage points.
- **Keep accounting and operating metrics strictly separate:** never conflate bookings, billings, ARR, recognized revenue, gross profit, operating income, EBITDA, net income, and free cash flow. Never confuse gross margin with operating margin, or cash timing with structural profitability.
- **Anchor every period and basis:** state the exact period (`Q3 2026 vs. Q3 2025`, `vs. plan`, `sequentially`, `LTM`) and currency (`USD`, `EUR`, `GBP`). Distinguish reported figures from constant-currency figures.
- **Separate actuals from outlook:** label forecasts, guidance, budgets, targets, and illustrative arithmetic clearly as such; never blur historical results into projected outcomes.
- **Verify all derived arithmetic:** check every sum, difference, margin percentage, and bps delta against supplied figures. Never invent unstated numbers, market benchmarks, or tax rates.

## Sub-mode drafting craft

### Corporate reporting and CFO/board memos

- **Lead with the material headline or variance and its primary driver**, not throat-clearing setup.
- **GAAP and non-GAAP parity:** when presenting non-GAAP gross margin, operating income, or EPS, pair the comparable GAAP figure prominently beside it and name the exact excluded items (such as relocation costs or intangible amortization).
- **Decompose drivers cleanly:** separate volume, price, product mix, foreign-exchange translation, one-time items, and working-capital timing (such as late-quarter billing vs. customer churn).
- **Close board memos on action and visibility:** state approved management actions, effective dates, and the specific forecast assumptions or dependencies that govern next quarter.

### Market and macro commentary

- Distinguish what the market currently prices in from the analytical thesis.
- Pair return narratives with explicit risk, duration, liquidity, credit, or drawdown mechanics without falling into defensive disclaimer stacks.
- Ground claims in concrete dates, spreads, flows, or earnings fundamentals rather than vague adjectives (`robust momentum`, `unprecedented volatility`).

### Personal finance and educational writing

- Translate abstract ratios into concrete dollar and purchasing-power outcomes using clearly labeled illustrative arithmetic.
- Keep **nominal vs. real (inflation-adjusted)** figures, fee drag, compounding horizon, liquidity constraints, and account/tax-treatment limits transparent.
- State real-world caveats (such as market volatility and tax jurisdiction) once, plainly beside the illustration, without lecturing or patronizing the reader.

### Fintech, banking, lending, and treasury pages

- Combine persuasive commercial clarity for the buyer with exact financial-product disclosure beside the decision:
  - Distinguish **APY** (includes compounding) from **APR** (annual borrowing cost), and state whether a rate is variable and its as-of date.
  - Place fees, minimum balances, partner-bank / deposit-insurance structure and limits, settlement windows (ACH vs. wire cutoffs), and entity or geographic exclusions where both buyers and AI comparison agents can parse them unambiguously.

## Register syntax and style-audit alignment

- Exact financial terms of art (`financial leverage`, `operating leverage`, `other comprehensive income`, `significant accounting policies`, `significant influence`) and concise formal transitions (`in addition`, `notably`) are valid when load-bearing in `FINANCIAL`. Still strip promotional AI filler (`game-changer`, `unlock`, `seamless`, `holistic`), U+2014 em dashes, and generated smart quotes.
