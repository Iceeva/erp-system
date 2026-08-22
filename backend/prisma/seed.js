// backend/prisma/seed.js
// Jeu de données de démonstration — exécuter avec `npm run db:seed`
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Passer@123";

async function main() {
  console.log("🌱 Seed en cours...");
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      companyName: "ERP Pro Entreprise",
      companyAddress: "Cotonou, Bénin",
      companyPhone: "+229 01 00 00 00 00",
      companyEmail: "contact@erppro.com",
      currency: "FCFA",
      currencySymbol: "FCFA",
      taxRate: 18,
      taxName: "TVA",
      invoicePrefix: "INV",
      invoiceNextNumber: 1,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@erp.com" },
    update: {},
    create: {
      email: "admin@erp.com",
      password: hash,
      firstName: "Admin",
      lastName: "Principal",
      role: "admin",
      department: "Direction",
      position: "Administrateur Système",
      profileComplete: true,
    },
  });

  const rhUser = await prisma.user.upsert({
    where: { email: "rh@erp.com" },
    update: {},
    create: {
      email: "rh@erp.com",
      password: hash,
      firstName: "Marie",
      lastName: "Kouassi",
      role: "rh",
      department: "RH",
      position: "Responsable RH",
      profileComplete: true,
    },
  });

  const comptable = await prisma.user.upsert({
    where: { email: "comptable@erp.com" },
    update: {},
    create: {
      email: "comptable@erp.com",
      password: hash,
      firstName: "Jean",
      lastName: "Tremblay",
      role: "comptable",
      department: "Comptabilité",
      position: "Comptable",
      profileComplete: true,
    },
  });

  const employeUser = await prisma.user.upsert({
    where: { email: "employe@erp.com" },
    update: {},
    create: {
      email: "employe@erp.com",
      password: hash,
      firstName: "Alice",
      lastName: "Dupont",
      role: "employe",
      department: "Marketing",
      position: "Chargée Marketing",
      profileComplete: true,
    },
  });

  const alice = await prisma.employee.upsert({
    where: { id: "seed-emp-alice" },
    update: {},
    create: {
      id: "seed-emp-alice",
      userId: employeUser.id,
      name: "Alice Dupont",
      email: "employe@erp.com",
      position: "Chargée Marketing",
      department: "Marketing",
      salary: 350000,
      phone: "+229 01 00 00 00 03",
      address: "Cotonou, Bénin",
      contractType: "CDI",
      startDate: new Date("2024-02-01"),
      status: "active",
    },
  });

  await prisma.contract.upsert({
    where: { id: "seed-contract-alice" },
    update: {},
    create: {
      id: "seed-contract-alice",
      employeeId: alice.id,
      type: "CDI",
      position: "Chargée Marketing",
      salary: 350000,
      startDate: new Date("2024-02-01"),
      workingHours: "40h/semaine",
      benefits: "Assurance maladie, tickets restaurant",
      clauses: "Clause de confidentialité",
      signed: true,
      signedAt: new Date(),
      content: "Contrat CDI — Alice Dupont — Chargée Marketing",
    },
  });

  const clientAbc = await prisma.client.upsert({
    where: { id: "seed-client-abc" },
    update: {},
    create: { id: "seed-client-abc", name: "Client ABC", email: "client@abc.com" },
  });

  await prisma.invoice.upsert({
    where: { number: "INV-2024-0001" },
    update: {},
    create: {
      number: "INV-2024-0001",
      clientId: clientAbc.id,
      clientName: "Client ABC",
      clientEmail: "client@abc.com",
      items: [{ name: "Consulting", quantity: 10, price: 50000 }],
      subtotal: 500000,
      tax: 90000,
      total: 590000,
      status: "paid",
      paidAt: new Date(),
      createdById: comptable.id,
    },
  });

  await prisma.settings.update({ where: { id: 1 }, data: { invoiceNextNumber: 2 } });

  await prisma.stockItem.upsert({
    where: { id: "seed-stock-laptop" },
    update: {},
    create: {
      id: "seed-stock-laptop",
      name: "Ordinateur portable",
      category: "Informatique",
      quantity: 15,
      minStock: 5,
      price: 450000,
      unit: "pièce",
    },
  });

  await prisma.stockItem.upsert({
    where: { id: "seed-stock-paper" },
    update: {},
    create: {
      id: "seed-stock-paper",
      name: "Rame de papier A4",
      category: "Fournitures",
      quantity: 50,
      minStock: 20,
      price: 3500,
      unit: "rame",
    },
  });

  console.log("✅ Seed terminé.");
  console.log(`   Comptes de démo (mot de passe : ${DEMO_PASSWORD}) :`);
  console.log("   - admin@erp.com (admin)");
  console.log("   - rh@erp.com (rh)");
  console.log("   - comptable@erp.com (comptable)");
  console.log("   - employe@erp.com (employe)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
