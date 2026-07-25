const path = require("path");
const Database = require("better-sqlite3");

const SQLITE_PATH = path.join(__dirname, "..", "prisma", "dev.db");
const MYSQL_URL = process.argv[2] || process.env.DATABASE_URL;

if (!MYSQL_URL) {
  console.error("Usage: node scripts/migrate-sqlite-to-mysql.js mysql://user:pass@host:port/db");
  console.error("Or set DATABASE_URL environment variable");
  process.exit(1);
}

async function migrate() {
  console.log("Reading from SQLite:", SQLITE_PATH);
  const sqlite = new Database(SQLITE_PATH);

  const projects = sqlite.prepare("SELECT * FROM Project").all();
  const persons = sqlite.prepare("SELECT * FROM Person").all();
  const transactions = sqlite.prepare("SELECT * FROM Transaction").all();

  sqlite.close();

  console.log(`Found: ${projects.length} projects, ${persons.length} persons, ${transactions.length} transactions`);

  const { PrismaClient } = require("@prisma/client");
  const prisma = new PrismaClient({ datasources: { db: { url: MYSQL_URL } } });

  try {
    await prisma.$transaction(async (tx) => {
      for (const p of projects) {
        await tx.$executeRawUnsafe(
          `INSERT INTO Project (id, name, description, created_at) VALUES (?, ?, ?, ?)`,
          p.id, p.name, p.description, new Date(p.created_at)
        );
      }
      console.log(`Inserted ${projects.length} projects`);

      for (const p of persons) {
        await tx.$executeRawUnsafe(
          `INSERT INTO Person (id, project_id, name, role, contact) VALUES (?, ?, ?, ?, ?)`,
          p.id, p.project_id, p.name, p.role, p.contact
        );
      }
      console.log(`Inserted ${persons.length} persons`);

      for (const t of transactions) {
        await tx.$executeRawUnsafe(
          `INSERT INTO Transaction (id, project_id, person_id, counterparty_person_id, type, side, amount, category, description, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          t.id, t.project_id, t.person_id, t.counterparty_person_id,
          t.type, t.side, t.amount, t.category, t.description,
          new Date(t.date), new Date(t.created_at)
        );
      }
      console.log(`Inserted ${transactions.length} transactions`);
    });

    console.log("Migration complete!");
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

migrate();
