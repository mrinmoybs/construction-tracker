const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  await prisma.transaction.deleteMany();
  await prisma.person.deleteMany();
  await prisma.project.deleteMany();

  const project = await prisma.project.create({
    data: {
      name: "Site A - Residential Building",
      description: "Construction of a 4-story residential building at Site A",
    },
  });

  const person1 = await prisma.person.create({
    data: { project_id: project.id, name: "Rajesh Sharma", role: "Lead Partner", contact: "rajesh@example.com" },
  });
  const person2 = await prisma.person.create({
    data: { project_id: project.id, name: "Amit Patel", role: "Partner", contact: "amit@example.com" },
  });
  const person3 = await prisma.person.create({
    data: { project_id: project.id, name: "Sneha Reddy", role: "Partner", contact: "sneha@example.com" },
  });

  // Direct investments
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person1.id, type: "investment", side: "credit", amount: 500000, category: "Capital", description: "Initial capital contribution", date: new Date("2025-01-15") },
  });
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person2.id, type: "investment", side: "credit", amount: 300000, category: "Capital", description: "Initial capital contribution", date: new Date("2025-01-15") },
  });
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person3.id, type: "investment", side: "credit", amount: 200000, category: "Capital", description: "Initial capital contribution", date: new Date("2025-01-16") },
  });

  // Expenses
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person1.id, type: "expense", side: "credit", amount: 85000, category: "Materials", description: "Cement purchase", date: new Date("2025-02-01") },
  });
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person2.id, type: "expense", side: "credit", amount: 45000, category: "Labor", description: "Labor payment - week 1", date: new Date("2025-02-05") },
  });
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person3.id, type: "expense", side: "credit", amount: 30000, category: "Materials", description: "Steel purchase", date: new Date("2025-02-10") },
  });

  // Income
  await prisma.transaction.create({
    data: { project_id: project.id, person_id: person1.id, type: "income", side: "debit", amount: 100000, category: "Advance", description: "Advance payment from buyer", date: new Date("2025-03-01") },
  });

  // Inter-partner transfer: Rajesh sends 50000 to Amit for project expenses
  await prisma.$transaction(async (tx) => {
    await tx.transaction.create({
      data: { project_id: project.id, person_id: person1.id, type: "transfer", side: "debit", amount: 50000, category: "Transfer", description: "Transfer to Amit for materials", date: new Date("2025-02-20"), counterparty_person_id: person2.id },
    });
    await tx.transaction.create({
      data: { project_id: project.id, person_id: person2.id, type: "transfer", side: "credit", amount: 50000, category: "Transfer", description: "Received from Rajesh for materials", date: new Date("2025-02-20"), counterparty_person_id: person1.id },
    });
  });

  console.log("Seed complete!");
  console.log(`Project: ${project.name} (ID: ${project.id})`);
  console.log(`Partners: ${person1.name}, ${person2.name}, ${person3.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
