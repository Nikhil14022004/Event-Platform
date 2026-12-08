import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@eventhub.local";
  const adminPasswordHash = await bcrypt.hash("AdminPass123!", 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Platform Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
    },
  });

  const orgEmail = "demo@techfest.org";
  const orgPasswordHash = await bcrypt.hash("DemoOrg123!", 12);

  await prisma.organization.upsert({
    where: { email: orgEmail },
    update: {},
    create: {
      name: "TechFest Committee",
      email: orgEmail,
      phone: "+91 9876543210",
      passwordHash: orgPasswordHash,
      description: "Demo organization account for testing EventHub.",
    },
  });

  console.log("Seeded Admin (admin@eventhub.local) and Demo Org (demo@techfest.org)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
