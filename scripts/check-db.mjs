import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const count = await prisma.movie.count();
console.log("Total movies:", count);

const samples = await prisma.movie.findMany({
  select: { title: true, status: true, priority: true },
  take: 5,
  orderBy: { createdAt: "desc" },
});

console.log("\nSample (5 terbaru):");
samples.forEach((m) =>
  console.log(` - "${m.title}" | ${m.status} | priority: ${m.priority}`)
);

await prisma.$disconnect();
