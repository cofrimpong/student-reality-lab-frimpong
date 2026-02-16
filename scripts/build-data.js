const fs = require("fs");
const path = require("path");

const inputPath = path.join(__dirname, "..", "data", "raw.csv");
const outputPath = path.join(__dirname, "..", "data", "processed.json");

const parseCsv = (csvText) => {
  const lines = csvText.split("\n").filter((line) => line.trim());
  const dataLines = lines.slice(1);

  return dataLines.map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return {
      year: Number(values[0]),
      metro: values[1],
      medianAnnualWage: Number(values[2]),
      medianHomePrice: Number(values[3]),
      mortgageRate: Number(values[4]),
      taxesInsuranceMonthly: Number(values[5]),
    };
  });
};

const build = () => {
  const raw = fs.readFileSync(inputPath, "utf-8");
  const rows = parseCsv(raw);

  const output = {
    generatedAt: new Date().toISOString(),
    rows,
  };

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`Wrote ${rows.length} rows to data/processed.json`);
};

build();
