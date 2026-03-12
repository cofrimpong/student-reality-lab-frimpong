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

| Source | Retrieval Date | License / Usage Notes |
| --- | --- | --- |
| BLS OEWS | 2026-03-12 | U.S. federal government data, generally public domain; cite BLS in project materials. |
| Zillow Research (ZHVI) | 2026-03-12 | Subject to Zillow terms of use; used for educational prototype with attribution. |
| Freddie Mac PMMS | 2026-03-12 | Publicly published survey series; used for educational analysis with source citation. |
| Local taxes + insurance | 2026-03-12 | Currently modeled as assumptions for prototype only; replace with sourced local values in final version. |

## Data Dictionary
| Column | Meaning | Units |
| --- | --- | --- |
| year | Year of observation | YYYY |
| region | Broad geographic segment | text |
| school_cluster | Student-centered local cluster | text |
| metro | Region or metro area | text |
| median_annual_wage_usd | Median annual wage | USD/year |
| median_home_price_usd | Median home price | USD |
| mortgage_rate_pct | Average mortgage rate | percent |
| taxes_insurance_monthly_usd | Estimated taxes + insurance | USD/month |
| median_monthly_rent_usd | Estimated monthly rent | USD/month |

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

## Interaction Design (Phase 3)
- What it is: A metro selector and three sliders (income, home price, interest rate) that update the chart and annotation in real time.
- Why it helps: It lets viewers test how affordability changes when key assumptions change, instead of only reading a static claim.
- How it answers the question: The interaction directly shows whether monthly housing cost stays below or exceeds the 30% guideline under different scenarios.

## Phase 3 Completion Check
- One view with clear axes, units, and labels: Completed.
- One meaningful interaction (not just tooltip): Completed.
- One annotation tied to data: Completed.
- 150–250 word story text: Completed in the prototype view.

## Phase 4 Start (2–4 View Narrative)
- View 1 (Context + Evidence): Monthly income vs. housing cost with 30% target line.
- View 2 (Segmentation): Affordability gap for the currently selected metro and school cluster.
- View 3 (Comparison): Metro ranking by housing share of income, segmented by selected region.
- View 4 (Takeaway): Dynamic guidance translates the selected scenario into a practical next step for students.

## Added Interaction Extensions
- Region segmentation filter: narrows metro options and ranking to selected region.
- Buy vs rent comparison: reports monthly gap between estimated ownership cost and local median rent.
- Savings assumption control: slider estimates years needed to save a 10% down payment at the selected savings rate.

## Limits & What I'd Do Next
### Limits
- Current scenarios use simplified assumptions for taxes, insurance, and down payment structure.
- The model does not include individual credit score, existing debt, co-borrowers, or family support.
- Metro-level values can hide neighborhood-level variation and personal budgeting constraints.

### What I'd Do Next
- Add student loan and debt-to-income inputs to improve realism.
- Add a rent-growth vs home-price-growth timeline view to show short- vs long-term tradeoffs.
- Expand data coverage with retrieval dates and license notes for each source by region.
- Add a downloadable scenario summary so students can save and compare choices.

## Deployment URL
https://cofrimpong.github.io/student-reality-lab-frimpong/
