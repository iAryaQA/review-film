import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

await prisma.movie.updateMany({
  where: { title: 'Yami No Tsugai' },
  data: { posterUrl: 'https://image.tmdb.org/t/p/w500/vIE1llfr1lcmzlsV4xn8vhgtlQN.jpg' }
});
console.log('✅ Yami No Tsugai updated');

await prisma.movie.updateMany({
  where: { title: 'Our Unwriten Soul' },
  data: { posterUrl: 'https://image.tmdb.org/t/p/w500/4wnCkk4HmIzBuyyFGpcGxPKsyjI.jpg' }
});
console.log('✅ Our Unwriten Soul updated');

await prisma.$disconnect();
console.log('\nDone! All 114 posters now set.');
