const state = {
  annualIncome: 52000,
  homePrice: 300000,
  interestRate: 6.8,
  selectedMetro: null,
};

const config = {
  downPaymentRate: 0.1,
  termYears: 30,
  taxesInsuranceMonthly: 350,
  targetShare: 0.3,
  chartMaxValue: 5000,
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
  metroSelect: document.getElementById("metroSelect"),
  incomeInput: document.getElementById("incomeInput"),
  priceInput: document.getElementById("priceInput"),
  rateInput: document.getElementById("rateInput"),
  incomeOutput: document.getElementById("incomeOutput"),
  priceOutput: document.getElementById("priceOutput"),
  rateOutput: document.getElementById("rateOutput"),
  monthlyIncomeOutput: document.getElementById("monthlyIncomeOutput"),
  monthlyHousingOutput: document.getElementById("monthlyHousingOutput"),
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

const toMonthlyHousingCost = (homePrice, annualRate) => {
  const principal = homePrice * (1 - config.downPaymentRate);
  const mortgage = mortgagePayment(principal, annualRate, config.termYears);
  return mortgage + config.taxesInsuranceMonthly;
};

const valueToY = (value) => {
  const clamped = Math.max(0, Math.min(value, config.chartMaxValue));
  return config.chartBottom - (clamped / config.chartMaxValue) * chartHeight;
};

const updateChart = () => {
  const monthlyIncome = toMonthlyIncome(state.annualIncome);
  const monthlyHousing = toMonthlyHousingCost(state.homePrice, state.interestRate / 100);
  const share = monthlyHousing / monthlyIncome;
  const targetValue = monthlyIncome * config.targetShare;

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
  elements.monthlyIncomeOutput.textContent = currencyFormatter.format(Math.round(monthlyIncome));
  elements.monthlyHousingOutput.textContent = currencyFormatter.format(Math.round(monthlyHousing));
  elements.incomeCaption.textContent = currencyFormatter.format(state.annualIncome);
  elements.priceCaption.textContent = currencyFormatter.format(state.homePrice);
  elements.rateCaption.textContent = `${state.interestRate.toFixed(1)}%`;
};

const populateMetros = async () => {
  const metros = await getMetros();
  elements.metroSelect.innerHTML = metros
    .map((metro) => `<option value="${metro}">${metro}</option>`)
    .join("");

  if (metros.length > 0) {
    elements.metroSelect.value = metros[0];
    await loadMetroData(metros[0]);
  }
};

const loadMetroData = async (metro) => {
  const metroData = await getDataForMetro(metro);
  if (metroData) {
    state.selectedMetro = metro;
    state.annualIncome = metroData.medianAnnualWage;
    state.homePrice = metroData.medianHomePrice;
    state.interestRate = metroData.mortgageRate;
    config.taxesInsuranceMonthly = metroData.taxesInsuranceMonthly;

    elements.incomeInput.value = state.annualIncome;
    elements.priceInput.value = state.homePrice;
    elements.rateInput.value = state.interestRate;

    updateChart();
  }
};

const attachHandlers = () => {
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
};

const init = async () => {
  await populateMetros();
  attachHandlers();
};

document.addEventListener("DOMContentLoaded", init);
