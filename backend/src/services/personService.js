const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function getByProject(projectId) {
  return prisma.person.findMany({
    where: { project_id: projectId },
    orderBy: { name: "asc" },
  });
}

async function getById(id) {
  return prisma.person.findUnique({
    where: { id },
    include: {
      transactions: { orderBy: { date: "desc" } },
      counterparty_transactions: { orderBy: { date: "desc" } },
    },
  });
}

async function getLedger(id) {
  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      transactions: { orderBy: { date: "desc" }, include: { person: true, counterparty: true } },
      project: { include: { transactions: true } },
    },
  });
  if (!person) return null;

  const allTransactions = person.transactions;

  const debitRows = allTransactions.filter((t) => t.side === "debit");
  const creditRows = allTransactions.filter((t) => t.side === "credit");
  const totalDebit = debitRows.reduce((s, t) => s + t.amount, 0);
  const totalCredit = creditRows.reduce((s, t) => s + t.amount, 0);

  return {
    person: { id: person.id, name: person.name, role: person.role, project_id: person.project_id },
    total_debit: totalDebit,
    total_credit: totalCredit,
    net_balance: totalCredit - totalDebit,
    debit_transactions: debitRows,
    credit_transactions: creditRows,
  };
}

async function create(data) {
  return prisma.person.create({
    data: {
      project_id: data.project_id,
      name: data.name,
      role: data.role || "Partner",
      contact: data.contact || null,
    },
  });
}

async function update(id, data) {
  return prisma.person.update({
    where: { id },
    data: { name: data.name, role: data.role, contact: data.contact },
  });
}

async function remove(id) {
  await prisma.transaction.deleteMany({ where: { person_id: id } });
  await prisma.transaction.deleteMany({ where: { counterparty_person_id: id } });
  return prisma.person.delete({ where: { id } });
}

module.exports = { getByProject, getById, getLedger, create, update, remove };
