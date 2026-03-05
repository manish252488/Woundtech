import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const patientMocks = [
  { name: 'Alice Johnson', email: 'alice.johnson@example.com' },
  { name: 'Bob Smith', email: 'bob.smith@example.com' },
  { name: 'Carol Williams', email: 'carol.williams@example.com' },
  { name: 'David Brown', email: 'david.brown@example.com' },
  { name: 'Eva Davis', email: 'eva.davis@example.com' },
  { name: 'Frank Miller', email: null },
  { name: 'Grace Wilson', email: 'grace.wilson@example.com' },
  { name: 'Henry Moore', email: null },
  { name: 'Ivy Taylor', email: 'ivy.taylor@example.com' },
  { name: 'Jack Anderson', email: 'jack.anderson@example.com' },
];

async function main() {
  console.log('Seeding patients...');
  let created = 0;
  for (const p of patientMocks) {
    try {
      if (p.email) {
        await prisma.patient.upsert({
          where: { email: p.email },
          create: { name: p.name, email: p.email },
          update: { name: p.name },
        });
      } else {
        const existing = await prisma.patient.findFirst({
          where: { name: p.name, email: null },
        });
        if (!existing) {
          await prisma.patient.create({
            data: { name: p.name, email: p.email },
          });
        }
      }
      created++;
    } catch (e) {
      if (e.code === 'P2002') continue; // unique constraint, skip
      throw e;
    }
  }
  console.log(`Seeded ${created} patients (${patientMocks.length} mock records).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
