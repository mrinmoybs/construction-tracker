const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const SQLITE_PATH = path.join(__dirname, "..", "prisma", "dev.db");
const OUTPUT_PATH = path.join(__dirname, "..", "mysql-dump.sql");

console.log("Reading from SQLite:", SQLITE_PATH);
const sqlite = new Database(SQLITE_PATH);

const projects = sqlite.prepare('SELECT * FROM "Project"').all();
const persons = sqlite.prepare('SELECT * FROM "Person"').all();
const transactions = sqlite.prepare('SELECT * FROM "Transaction"').all();
sqlite.close();

console.log(`Found: ${projects.length} projects, ${persons.length} persons, ${transactions.length} transactions`);

const esc = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return v;
  return "'" + String(v).replace(/'/g, "''") + "'";
};

const fmt = (d) => {
  if (!d) return "NULL";
  const dt = new Date(d);
  return "'" + dt.toISOString().slice(0, 19).replace("T", " ") + "'";
};

const lines = [
  "SET FOREIGN_KEY_CHECKS = 0;",
  "",
  "TRUNCATE TABLE `Transaction`;",
  "TRUNCATE TABLE `Person`;",
  "TRUNCATE TABLE `Project`;",
  "",
];

for (const p of projects) {
  lines.push(`INSERT INTO \`Project\` (\`id\`, \`name\`, \`description\`, \`created_at\`) VALUES (${esc(p.id)}, ${esc(p.name)}, ${esc(p.description)}, ${fmt(p.created_at)});`);
}

for (const p of persons) {
  lines.push(`INSERT INTO \`Person\` (\`id\`, \`project_id\`, \`name\`, \`role\`, \`contact\`) VALUES (${esc(p.id)}, ${esc(p.project_id)}, ${esc(p.name)}, ${esc(p.role)}, ${esc(p.contact)});`);
}

for (const t of transactions) {
  lines.push(`INSERT INTO \`Transaction\` (\`id\`, \`project_id\`, \`person_id\`, \`counterparty_person_id\`, \`type\`, \`side\`, \`amount\`, \`category\`, \`description\`, \`date\`, \`created_at\`) VALUES (${esc(t.id)}, ${esc(t.project_id)}, ${esc(t.person_id)}, ${esc(t.counterparty_person_id)}, ${esc(t.type)}, ${esc(t.side)}, ${esc(t.amount)}, ${esc(t.category)}, ${esc(t.description)}, ${fmt(t.date)}, ${fmt(t.created_at)});`);
}

lines.push("", "SET FOREIGN_KEY_CHECKS = 1;", "");

fs.writeFileSync(OUTPUT_PATH, lines.join("\n"), "utf-8");
console.log("SQL dump written to:", OUTPUT_PATH);
