# Student Reality Lab: Can a Recent Graduate Buy a Starter Home?

## Title
Can a Recent Graduate Buy a Starter Home in 2025?

## Essential Question
Can a student or recent graduate realistically afford to buy a home based on current wages, interest rates, and housing prices?

## Claim (Hypothesis)
Even with a full-time job after graduation, most students cannot afford a starter home without exceeding safe debt limits.

## Audience
College students, recent graduates, and instructors evaluating real-world affordability tradeoffs.

## STAR Draft
- Situation: Rent and home prices rise faster than early-career wages, making moving out feel risky.
- Task: Show whether a typical new graduate can buy a starter home without crossing the 30% income guideline.
- Action: Compare monthly income to estimated monthly housing cost and let viewers test inputs.
- Result: Most combinations show housing costs taking a much larger share of income than the safe threshold.

## Dataset & Provenance
- Bureau of Labor Statistics (OEWS) wages: https://www.bls.gov/oes/
- Zillow Home Value Index (ZHVI): https://www.zillow.com/research/data/
- Freddie Mac PMMS mortgage rates: https://www.freddiemac.com/pmms
- Local taxes + insurance assumption: placeholder until local sources are confirmed.

## Data Dictionary
| Column | Meaning | Units |
| --- | --- | --- |
| year | Year of observation | YYYY |
| metro | Region or metro area | text |
| median_annual_wage_usd | Median annual wage | USD/year |
| median_home_price_usd | Median home price | USD |
| mortgage_rate_pct | Average mortgage rate | percent |
| taxes_insurance_monthly_usd | Estimated taxes + insurance | USD/month |

## Data Viability Audit
- Missing values + weird fields: Some metros have missing wage data or are labeled inconsistently across sources.
- Cleaning plan: Standardize region names, remove incomplete rows, and align all data to the same year.
- What this dataset cannot prove: Individual affordability, down payment access, or credit score constraints.

## Data Pipeline & Transform (Phase 2)
The data pipeline loads raw metro data and makes it queryable in the interactive view.

**Loading:** `js/data.js` provides async functions (`loadData()`, `getMetros()`, `getDataForMetro()`) that read `data/processed.json` and cache results.

**Transform:** `scripts/build-data.js` converts `data/raw.csv` into `data/processed.json` with normalized fields:
- `year`, `metro`, `medianAnnualWage`, `medianHomePrice`, `mortgageRate`, `taxesInsuranceMonthly`

**Schema/Contract:** `data/schema.json` defines the expected fields, types, and units.

**Integration:** When a user selects a metro from the dropdown in the UI, the app loads that row's values and updates all sliders and the chart. Users can then override any value with manual input.

**Scripts:**
- `npm run dev` regenerates `data/processed.json`
- `npm run build` regenerates `data/processed.json`

**Future:** Once you add more metro rows to `data/raw.csv`, the dropdown will auto-populate and the chart will reflect real-world affordability across regions.

## Cleaning & Transform Notes
- Removed blank lines and trimmed whitespace from CSV rows.
- Coerced numeric fields to numbers for consistent charting.
- Standardized output field names to camelCase for JavaScript use.

## Definitions
- Starter home: A lower-priced entry-level home suitable for first-time buyers.
- 30% guideline: Housing costs should be about 30% or less of gross monthly income.
- Mortgage rate: Annual interest rate used to estimate monthly payment.
- Taxes + insurance: Estimated monthly cost added to the mortgage payment.

## Draft Chart Screenshot
![Housing Affordability Chart](./assets/housing-affordability-chart.jpeg)

### Chart Explanation
- This chart compares estimated monthly housing cost to the recommended affordability limit (30% of monthly income), so it directly shows whether a student/recent graduate can afford a home at different salary levels.
- When the estimated housing cost line rises above the 30% income line, it signals the home is likely financially unrealistic without extra income, roommates, or assistance—helping answer the affordability question.

## Deployment URL
https://cofrimpong.github.io/student-reality-lab-frimpong/
