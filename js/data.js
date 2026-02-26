let dataCache = null;

const loadData = async () => {
  if (dataCache) return dataCache;

  try {
    const response = await fetch("./data/processed.json");
    const payload = await response.json();
    const data = Array.isArray(payload) ? payload : payload.rows;

    dataCache = data || [];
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

const getRegions = async () => {
  const data = await loadData();
  return [...new Set(data.map((row) => row.region))];
};

const getRowsForRegion = async (region) => {
  const data = await loadData();
  if (!region || region === "All") {
    return data;
  }
  return data.filter((row) => row.region === region);
};

const getMetrosForRegion = async (region) => {
  const rows = await getRowsForRegion(region);
  return [...new Set(rows.map((row) => row.metro))];
};

const getDataForMetro = async (metro) => {
  const data = await loadData();
  return data.find((row) => row.metro === metro);
};

const getFirstMetroData = async () => {
  const data = await loadData();
  return data.length > 0 ? data[0] : null;
};
