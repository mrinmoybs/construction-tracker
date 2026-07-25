const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function getByProject(projectId, filters = {}) {
  const where = { project_id: projectId };
  if (filters.person_id) where.person_id = Number(filters.person_id);
  if (filters.type) where.type = filters.type;
  if (filters.date_from || filters.date_to) {
    where.date = {};
    if (filters.date_from) where.date.gte = new Date(filters.date_from);
    if (filters.date_to) where.date.lte = new Date(filters.date_to);
  }
  return prisma.transaction.findMany({ where, include: { person: true, counterparty: true }, orderBy: { date: "desc" } });
}

async function getById(id) {
  return prisma.transaction.findUnique({ where: { id }, include: { person: true, counterparty: true } });
}

async function create(data) {
  if (data.type === "transfer") {
    return prisma.$transaction(async (tx) => {
      const senderCredit = await tx.transaction.create({
        data: { project_id: data.project_id, person_id: data.person_id, type: "transfer", side: "credit", amount: data.amount, category: "Transfer", description: data.description || "Transfer sent", date: new Date(data.date), counterparty_person_id: data.counterparty_person_id }
      });
      const receiverDebit = await tx.transaction.create({
        data: { project_id: data.project_id, person_id: data.counterparty_person_id, type: "transfer", side: "debit", amount: data.amount, category: "Transfer", description: data.description || "Transfer received", date: new Date(data.date), counterparty_person_id: data.person_id }
      });
      return [senderCredit, receiverDebit];
    });
  }
  return prisma.transaction.create({
    data: { project_id: data.project_id, person_id: data.person_id, type: data.type, side: data.side, amount: data.amount, category: data.category || null, description: data.description || null, date: new Date(data.date) }
  });
}

async function update(id, data) {
  if (data.type === "transfer") {
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (existing && existing.type === "transfer" && existing.counterparty_person_id) {
      const counterparty = await prisma.transaction.findFirst({
        where: { project_id: existing.project_id, person_id: existing.counterparty_person_id, counterparty_person_id: existing.person_id, type: "transfer" }
      });
      if (counterparty) {
        await prisma.transaction.update({
          where: { id: counterparty.id },
          data: { amount: data.amount, description: data.description, date: data.date ? new Date(data.date) : undefined }
        });
      }
    }
  }
  return prisma.transaction.update({
    where: { id },
    data: { person_id: data.person_id, counterparty_person_id: data.counterparty_person_id, amount: data.amount, category: data.category, description: data.description, date: data.date ? new Date(data.date) : undefined, type: data.type, side: data.side }
  });
}

async function remove(id) {
  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (existing && existing.type === "transfer" && existing.counterparty_person_id) {
    await prisma.transaction.deleteMany({
      where: { project_id: existing.project_id, person_id: existing.counterparty_person_id, counterparty_person_id: existing.person_id, type: "transfer", amount: existing.amount, date: existing.date }
    });
  }
  return prisma.transaction.delete({ where: { id } });
}

module.exports = { getByProject, getById, create, update, remove };
