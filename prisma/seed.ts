import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const boards = [
    { slug: "bio", name: "Biology & Medicine", description: "Papers, studies, and discussion on biology, medicine, and health research." },
    { slug: "health", name: "Health & Longevity", description: "Nutrition, fitness, self-experimentation, and general health discussion." },
    { slug: "physics", name: "Physics & Chemistry", description: "Hard science: physics, chemistry, materials, and math." },
    { slug: "meta", name: "Meta / Site Discussion", description: "Feedback, rules, and discussion about sciencemaxx itself." },
  ];

  for (const b of boards) {
    await prisma.board.upsert({
      where: { slug: b.slug },
      update: {},
      create: b,
    });
  }

  const adminUsername = process.env.SEED_ADMIN_USERNAME || "admin";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "changeme123";

  const existingAdmin = await prisma.user.findUnique({ where: { username: adminUsername } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        username: adminUsername,
        passwordHash,
        role: "ADMIN",
      },
    });
    console.log(`Created admin user "${adminUsername}" with password "${adminPassword}" — CHANGE THIS.`);
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
