const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function getAll() {
  const projects = await prisma.project.findMany({
    include: {
      transactions: true,
      persons: true,
    },
    orderBy: { created_at: "desc" },
  });

  return projects.map((p) => {
    const totalInvestment = p.transactions
      .filter((t) => t.type === "investment" && t.side === "credit")
      .reduce((s, t) => s + t.amount, 0);
    const totalExpense = p.transactions
      .filter((t) => t.type === "expense" && t.side === "credit")
      .reduce((s, t) => s + t.amount, 0);
    const totalIncome = p.transactions
      .filter((t) => t.type === "income" && t.side === "debit")
      .reduce((s, t) => s + t.amount, 0);
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      created_at: p.created_at,
      persons_count: p.persons.length,
      total_investment: totalInvestment,
      total_expense: totalExpense,
      total_income: totalIncome,
      net_position: totalIncome - (totalInvestment + totalExpense),
    };
  });
}

async function getById(id) {
  const p = await prisma.project.findUnique({
    where: { id },
    include: {
      persons: true,
      transactions: true,
    },
  });
  if (!p) return null;

  const totalInvestment = p.transactions
    .filter((t) => t.type === "investment" && t.side === "credit")
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = p.transactions
    .filter((t) => t.type === "expense" && t.side === "credit")
    .reduce((s, t) => s + t.amount, 0);
  const totalIncome = p.transactions
    .filter((t) => t.type === "income" && t.side === "debit")
    .reduce((s, t) => s + t.amount, 0);

  const personStats = p.persons.map((person) => {
    const credit = p.transactions
      .filter((t) => t.person_id === person.id && t.side === "credit")
      .reduce((s, t) => s + t.amount, 0);
    const debit = p.transactions
      .filter((t) => t.person_id === person.id && t.side === "debit")
      .reduce((s, t) => s + t.amount, 0);
    return {
      id: person.id,
      name: person.name,
      credit,
      debit,
      balance: credit - debit,
    };
  });

  const totalNetBalance = personStats.reduce((s, p) => s + p.balance, 0);
  personStats.forEach((ps) => {
    ps.investment_percentage = totalNetBalance > 0 ? Number(((ps.balance / totalNetBalance) * 100).toFixed(2)) : 0;
  });

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    created_at: p.created_at,
    total_investment: totalInvestment,
    total_expense: totalExpense,
    total_income: totalIncome,
    net_position: totalIncome - (totalInvestment + totalExpense),
    persons: personStats,
  };
}

async function create(data) {
  return prisma.project.create({
    data: { name: data.name, description: data.description || null },
  });
}

async function update(id, data) {
  return prisma.project.update({
    where: { id },
    data: { name: data.name, description: data.description },
  });
}

async function remove(id) {
  return prisma.project.delete({ where: { id } });
}

module.exports = { getAll, getById, create, update, remove };
