let dataCache = null;

const loadData = async () => {
  if (dataCache) return dataCache;

  try {
    const response = await fetch("./data/raw.csv");
    const csv = await response.text();
    const rows = csv.split("\n").filter((line) => line.trim());
    const headers = rows[0].split(",").map((h) => h.trim());

    const data = rows.slice(1).map((row) => {
      const values = row.split(",").map((v) => v.trim());
      return {
        year: parseInt(values[0]),
        metro: values[1],
        medianAnnualWage: parseFloat(values[2]),
        medianHomePrice: parseFloat(values[3]),
        mortgageRate: parseFloat(values[4]),
        taxesInsuranceMonthly: parseFloat(values[5]),
      };
    });

    dataCache = data;
    return data;
  } catch (error) {
    console.error("Error loading data:", error);
    return [];
  }
};

const getMetros = async () => {
  const data = await loadData();
  return [...new Set(data.map((row) => row.metro))];
};

const getDataForMetro = async (metro) => {
  const data = await loadData();
  return data.find((row) => row.metro === metro);
};

const getFirstMetroData = async () => {
  const data = await loadData();
  return data.length > 0 ? data[0] : null;
};
