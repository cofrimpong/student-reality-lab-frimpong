const state = {
  annualIncome: 61000,
  homePrice: 480000,
  interestRate: 6.7,
  monthlyRent: 2200,
  savingsRate: 0.15,
  selectedRegion: "All",
  selectedMetro: null,
  schoolCluster: "NJIT Area",
};

const config = {
  downPaymentRate: 0.1,
  termYears: 30,
  taxesInsuranceMonthly: 420,
  targetShare: 0.3,
  chartMaxValue: 6500,
  chartTop: 60,
  chartBottom: 280,
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

const elements = {
  regionSelect: document.getElementById("regionSelect"),
  metroSelect: document.getElementById("metroSelect"),
  incomeInput: document.getElementById("incomeInput"),
  priceInput: document.getElementById("priceInput"),
  rateInput: document.getElementById("rateInput"),
  savingsInput: document.getElementById("savingsInput"),
  incomeOutput: document.getElementById("incomeOutput"),
  priceOutput: document.getElementById("priceOutput"),
  rateOutput: document.getElementById("rateOutput"),
  savingsOutput: document.getElementById("savingsOutput"),
  monthlyIncomeOutput: document.getElementById("monthlyIncomeOutput"),
  monthlyHousingOutput: document.getElementById("monthlyHousingOutput"),
  monthlyRentOutput: document.getElementById("monthlyRentOutput"),
  rentGapOutput: document.getElementById("rentGapOutput"),
  downPaymentYearsOutput: document.getElementById("downPaymentYearsOutput"),
  schoolCaption: document.getElementById("schoolCaption"),
  rankingRegionLabel: document.getElementById("rankingRegionLabel"),
  takeawayHeadline: document.getElementById("takeawayHeadline"),
  takeawayAction: document.getElementById("takeawayAction"),
  incomeCaption: document.getElementById("incomeCaption"),
  priceCaption: document.getElementById("priceCaption"),
  rateCaption: document.getElementById("rateCaption"),
  incomeBar: document.getElementById("incomeBar"),
  costBar: document.getElementById("costBar"),
  incomeValue: document.getElementById("incomeValue"),
  costValue: document.getElementById("costValue"),
  annotationLine: document.getElementById("annotationLine"),
  annotationValue: document.getElementById("annotationValue"),
  annotationTarget: document.getElementById("annotationTarget"),
  targetLine: document.getElementById("targetLine"),
  targetLabel: document.getElementById("targetLabel"),
  housingShareOutput: document.getElementById("housingShareOutput"),
  gapOutput: document.getElementById("gapOutput"),
  gapNote: document.getElementById("gapNote"),
  metroRanking: document.getElementById("metroRanking"),
};

const chartHeight = config.chartBottom - config.chartTop;

const toMonthlyIncome = (annualIncome) => annualIncome / 12;

const mortgagePayment = (principal, annualRate, years) => {
  const monthlyRate = annualRate / 12;
  const totalPayments = years * 12;

  if (monthlyRate === 0) {
    return principal / totalPayments;
  }

  const factor = Math.pow(1 + monthlyRate, totalPayments);
  return (principal * monthlyRate * factor) / (factor - 1);
};

const toMonthlyHousingCost = (homePrice, annualRate, taxesInsuranceMonthly = config.taxesInsuranceMonthly) => {
  const principal = homePrice * (1 - config.downPaymentRate);
  const mortgage = mortgagePayment(principal, annualRate, config.termYears);
  return mortgage + taxesInsuranceMonthly;
};

const valueToY = (value) => {
  const clamped = Math.max(0, Math.min(value, config.chartMaxValue));
  return config.chartBottom - (clamped / config.chartMaxValue) * chartHeight;
};

const truncateMetroName = (name) => {
  if (name.length <= 28) return name;
  return `${name.slice(0, 28)}...`;
};

const updatePhase4Views = async (monthlyIncome, monthlyHousing, targetValue) => {
  const share = monthlyHousing / monthlyIncome;
  const gap = monthlyHousing - targetValue;

  elements.housingShareOutput.textContent = percentFormatter.format(share);
  elements.gapOutput.textContent = currencyFormatter.format(Math.round(gap));
  elements.gapNote.textContent =
    gap > 0
      ? `Monthly housing cost is ${currencyFormatter.format(Math.round(gap))} above the 30% guideline in ${state.selectedMetro} (${state.schoolCluster}).`
      : `Monthly housing cost is ${currencyFormatter.format(Math.round(Math.abs(gap)))} below the 30% guideline in ${state.selectedMetro} (${state.schoolCluster}).`;

  const rows = await getRowsForRegion(state.selectedRegion);
  const ranked = rows
    .map((row) => {
      const metroIncome = row.medianAnnualWageUsd / 12;
      const metroHousing = toMonthlyHousingCost(
        row.medianHomePriceUsd,
        row.mortgageRatePct / 100,
        row.taxesInsuranceMonthlyUsd
      );
      return {
        metro: row.metro,
        share: metroHousing / metroIncome,
      };
    })
    .sort((a, b) => b.share - a.share)
    .slice(0, 5);

  elements.metroRanking.innerHTML = ranked
    .map(
      (row) =>
        `<li><span class="metro-name">${truncateMetroName(row.metro)}</span><span class="metro-share">${percentFormatter.format(row.share)}</span></li>`
    )
    .join("");

  elements.rankingRegionLabel.textContent =
    state.selectedRegion === "All" ? "All regions" : `${state.selectedRegion} only`;
};

const updateTakeaway = (share, yearsToDownPayment, monthlyGapToRent) => {
  if (share > 0.5) {
    elements.takeawayHeadline.textContent =
      "In this scenario, buying is far above the safe threshold and likely high-risk for a new graduate.";
  } else if (share > config.targetShare) {
    elements.takeawayHeadline.textContent =
      "In this scenario, buying is above the 30% guideline and may be financially tight.";
  } else {
    elements.takeawayHeadline.textContent =
      "In this scenario, buying is within the 30% guideline and is comparatively more realistic.";
  }

  const rentDirection =
    monthlyGapToRent > 0
      ? `Buying is ${currencyFormatter.format(Math.round(monthlyGapToRent))} more per month than rent.`
      : `Buying is ${currencyFormatter.format(Math.round(Math.abs(monthlyGapToRent)))} less per month than rent.`;

  const savingsDirection =
    yearsToDownPayment > 7
      ? `At your current savings rate, a 10% down payment takes about ${yearsToDownPayment.toFixed(1)} years.`
      : `At your current savings rate, a 10% down payment takes about ${yearsToDownPayment.toFixed(1)} years, which is relatively near-term.`;

  elements.takeawayAction.textContent =
    `Actionable takeaway: ${rentDirection} ${savingsDirection} Prioritize either a lower-price metro, higher income, or a higher savings rate before buying.`;
};

const updateChart = async () => {
  const monthlyIncome = toMonthlyIncome(state.annualIncome);
  const monthlyHousing = toMonthlyHousingCost(state.homePrice, state.interestRate / 100);
  const share = monthlyHousing / monthlyIncome;
  const targetValue = monthlyIncome * config.targetShare;
  const monthlyGapToRent = monthlyHousing - state.monthlyRent;

  const annualSavings = state.annualIncome * state.savingsRate;
  const downPaymentTarget = state.homePrice * config.downPaymentRate;
  const yearsToDownPayment = annualSavings > 0 ? downPaymentTarget / annualSavings : Infinity;

  // Auto-scale chart so bars always fit with headroom above the tallest bar
  config.chartMaxValue = Math.max(
    3500,
    Math.ceil(Math.max(monthlyIncome, monthlyHousing) * 1.25 / 500) * 500
  );

  const incomeY = valueToY(monthlyIncome);
  const incomeHeight = config.chartBottom - incomeY;
  const housingY = valueToY(monthlyHousing);
  const housingHeight = config.chartBottom - housingY;
  const targetY = valueToY(targetValue);

  elements.incomeBar.setAttribute("y", incomeY.toFixed(1));
  elements.incomeBar.setAttribute("height", incomeHeight.toFixed(1));
  elements.costBar.setAttribute("y", housingY.toFixed(1));
  elements.costBar.setAttribute("height", housingHeight.toFixed(1));

  elements.incomeValue.setAttribute("y", (incomeY - 10).toFixed(1));
  elements.costValue.setAttribute("y", (housingY - 10).toFixed(1));
  elements.annotationLine.setAttribute("y1", housingY.toFixed(1));

  elements.targetLine.setAttribute("y1", targetY.toFixed(1));
  elements.targetLine.setAttribute("y2", targetY.toFixed(1));
  elements.targetLabel.setAttribute("y", (targetY - 6).toFixed(1));

  elements.incomeValue.textContent = currencyFormatter.format(Math.round(monthlyIncome));
  elements.costValue.textContent = currencyFormatter.format(Math.round(monthlyHousing));
  elements.annotationValue.textContent = `${percentFormatter.format(share)} of income`;
  elements.annotationTarget.textContent = `Target 30% = ${currencyFormatter.format(Math.round(targetValue))}`;

  elements.incomeOutput.textContent = currencyFormatter.format(state.annualIncome);
  elements.priceOutput.textContent = currencyFormatter.format(state.homePrice);
  elements.rateOutput.textContent = `${state.interestRate.toFixed(1)}%`;
  elements.savingsOutput.textContent = percentFormatter.format(state.savingsRate);
  elements.monthlyIncomeOutput.textContent = currencyFormatter.format(Math.round(monthlyIncome));
  elements.monthlyHousingOutput.textContent = currencyFormatter.format(Math.round(monthlyHousing));
  elements.monthlyRentOutput.textContent = currencyFormatter.format(Math.round(state.monthlyRent));
  elements.rentGapOutput.textContent = currencyFormatter.format(Math.round(monthlyGapToRent));
  elements.downPaymentYearsOutput.textContent = `${yearsToDownPayment.toFixed(1)} years`;
  elements.schoolCaption.textContent = state.schoolCluster;
  elements.incomeCaption.textContent = currencyFormatter.format(state.annualIncome);
  elements.priceCaption.textContent = currencyFormatter.format(state.homePrice);
  elements.rateCaption.textContent = `${state.interestRate.toFixed(1)}%`;

  await updatePhase4Views(monthlyIncome, monthlyHousing, targetValue);
  updateTakeaway(share, yearsToDownPayment, monthlyGapToRent);
};

const populateRegions = async () => {
  const regions = await getRegions();
  elements.regionSelect.innerHTML = ["All", ...regions]
    .map((region) => `<option value="${region}">${region}</option>`)
    .join("");
  elements.regionSelect.value = "All";
};

const populateMetros = async (region = "All") => {
  const metros = await getMetrosForRegion(region);
  elements.metroSelect.innerHTML = metros
    .map((metro) => `<option value="${metro}">${metro}</option>`)
    .join("");

  // Update slider ranges to reflect the price and income spread for this region
  const rows = await getRowsForRegion(region);
  if (rows.length > 0) {
    const prices = rows.map((r) => r.medianHomePriceUsd);
    const incomes = rows.map((r) => r.medianAnnualWageUsd);
    const minPrice = Math.floor(Math.min(...prices) / 50000) * 50000;
    const maxPrice = Math.ceil(Math.max(...prices) / 50000) * 50000;
    const minIncome = Math.floor(Math.min(...incomes) / 5000) * 5000;
    const maxIncome = Math.ceil(Math.max(...incomes) / 5000) * 5000;

    elements.priceInput.min = minPrice;
    elements.priceInput.max = maxPrice;
    elements.incomeInput.min = minIncome;
    elements.incomeInput.max = maxIncome;
  }

  if (metros.length > 0) {
    elements.metroSelect.value = metros[0];
    await loadMetroData(metros[0]);
  }
};

const loadMetroData = async (metro) => {
  const metroData = await getDataForMetro(metro);
  if (metroData) {
    state.selectedMetro = metro;
    state.schoolCluster = metroData.schoolCluster;
    state.annualIncome = metroData.medianAnnualWageUsd;
    state.homePrice = metroData.medianHomePriceUsd;
    state.interestRate = metroData.mortgageRatePct;
    state.monthlyRent = metroData.medianMonthlyRentUsd;
    config.taxesInsuranceMonthly = metroData.taxesInsuranceMonthlyUsd;

    elements.incomeInput.value = state.annualIncome;
    elements.priceInput.value = state.homePrice;
    elements.rateInput.value = state.interestRate;

    await updateChart();
  }
};

const attachHandlers = () => {
  elements.regionSelect.addEventListener("change", async (event) => {
    state.selectedRegion = event.target.value;
    await populateMetros(state.selectedRegion);
  });

  elements.metroSelect.addEventListener("change", (event) => {
    loadMetroData(event.target.value);
  });

  elements.incomeInput.addEventListener("input", (event) => {
    state.annualIncome = Number(event.target.value);
    updateChart();
  });

  elements.priceInput.addEventListener("input", (event) => {
    state.homePrice = Number(event.target.value);
    updateChart();
  });

  elements.rateInput.addEventListener("input", (event) => {
    state.interestRate = Number(event.target.value);
    updateChart();
  });

  elements.savingsInput.addEventListener("input", (event) => {
    state.savingsRate = Number(event.target.value) / 100;
    updateChart();
  });
};

const init = async () => {
  await populateRegions();
  await populateMetros("All");
  attachHandlers();
};

document.addEventListener("DOMContentLoaded", init);
