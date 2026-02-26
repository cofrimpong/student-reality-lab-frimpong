const fs = require("fs");
const path = require("path");

const inputPath = path.join(__dirname, "..", "data", "raw.csv");
const outputPath = path.join(__dirname, "..", "data", "processed.json");

const toCamel = (value) =>
  value.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

const toNumberIfNumeric = (value) => {
  const numeric = Number(value);
  if (value !== "" && Number.isFinite(numeric)) {
    return numeric;
  }
  return value;
};

const parseCsv = (csvText) => {
  const lines = csvText.split("\n").filter((line) => line.trim());
  const headers = lines[0].split(",").map((value) => value.trim());
  const dataLines = lines.slice(1);

  return dataLines.map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return headers.reduce((row, header, index) => {
      const key = toCamel(header);
      row[key] = toNumberIfNumeric(values[index] ?? "");
      return row;
    }, {});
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
