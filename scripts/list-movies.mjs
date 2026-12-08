import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const movies = await prisma.movie.findMany({
  select: { id: true, title: true, status: true, review: true },
  orderBy: { title: 'asc' }
});
console.log(JSON.stringify(movies, null, 2));
await prisma.$disconnect();
