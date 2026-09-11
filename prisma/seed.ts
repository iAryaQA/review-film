import { PrismaClient, MovieStatus, CategoryRating } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const ownerCount = await prisma.owner.count();
  if (ownerCount === 0) {
    const username = process.env.OWNER_USERNAME || "admin";
    const email = process.env.OWNER_EMAIL || "admin@cinetrack.local";
    const password = process.env.OWNER_PASSWORD || "admin123";

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.owner.create({
      data: {
        username,
        email,
        passwordHash: hashedPassword,
      },
    });

    console.log(`Created owner account: ${username} (${email})`);
  } else {
    console.log("Owner account already exists, skipping.");
  }

  const existing = await prisma.movie.count();
  if (existing > 0) {
    console.log("Database already has movies, skipping seed.");
    return;
  }

  const movies = [
    {
      title: "Inception",
      year: 2010,
      genre: "Sci-Fi Thriller",
      director: "Christopher Nolan",
      duration: 148,
      description:
        "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
      status: MovieStatus.DONE,
      isFavorite: true,
      starRating: 5,
      categoryRating: CategoryRating.PEAK,
      review:
        "A mind-bending masterpiece. The dream-within-a-dream structure, Hans Zimmer's stunning score, and the emotional core around Cobb's guilt make this Nolan's finest work. The spinning top ending still gives me chills every time.",
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
    },
    {
      title: "The Dark Knight",
      year: 2008,
      genre: "Action",
      director: "Christopher Nolan",
      duration: 152,
      description:
        "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      status: MovieStatus.DONE,
      isFavorite: true,
      starRating: 5,
      categoryRating: CategoryRating.PEAK,
      review:
        "Heath Ledger's Joker is one of the greatest performances in cinema history. A genre-defining superhero film that's more crime thriller than comic book movie.",
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
    },
    {
      title: "Parasite",
      year: 2019,
      genre: "Drama",
      director: "Bong Joon-ho",
      duration: 132,
      description:
        "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
      status: MovieStatus.DONE,
      isFavorite: true,
      starRating: 5,
      categoryRating: CategoryRating.PEAK,
      review:
        "A perfect blend of dark comedy, social commentary, and thriller. The way Bong Joon-ho shifts genres seamlessly while maintaining tension throughout is masterful.",
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BYWZjMjk3ZTItODQ2ZC00NTY5LWE0ZDYtZTI3MjcwN2Q5NTVkXkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg",
    },
    {
      title: "Dune: Part Two",
      year: 2024,
      genre: "Sci-Fi",
      director: "Denis Villeneuve",
      duration: 166,
      description:
        "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
      status: MovieStatus.WATCHING,
      isFavorite: true,
      starRating: null,
      categoryRating: null,
      review: null,
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BN2QyYzRkNjMtZDZlNS00NTE4LTliNDItZTcwZmEyMjM1OGQ3XkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX300.jpg",
    },
    {
      title: "The Godfather",
      year: 1972,
      genre: "Crime",
      director: "Francis Ford Coppola",
      duration: 175,
      description:
        "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
      status: MovieStatus.DONE,
      isFavorite: false,
      starRating: 4,
      categoryRating: CategoryRating.BAGUS,
      review: "A cinematic classic, though a bit slow for my taste. Marlon Brando is legendary.",
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg",
    },
    {
      title: "Spider-Man: Into the Spider-Verse",
      year: 2018,
      genre: "Animation",
      director: "Bob Persichetti",
      duration: 117,
      description:
        "Teen Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions to stop a threat for all realities.",
      status: MovieStatus.WATCHLIST,
      isFavorite: true,
      starRating: null,
      categoryRating: null,
      review: null,
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BMjMwNDkxMTgzOF5BMl5BanBnXkFtZTgwNTkwNTQ3NjM@._V1_SX300.jpg",
    },
    {
      title: "Everything Everywhere All at Once",
      year: 2022,
      genre: "Sci-Fi",
      director: "Daniel Kwan",
      duration: 139,
      description:
        "An aging Chinese immigrant is swept up in an insane adventure, where she alone can save what's important to her by connecting with the lives she could have led in other universes.",
      status: MovieStatus.WATCHLIST,
      isFavorite: false,
      starRating: null,
      categoryRating: null,
      review: null,
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BYTdiOTIyZTQtNWQ5OS00NjQ3LWFkYTgtNTEzNjM3NGE5ZDUyXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg",
    },
    {
      title: "Interstellar",
      year: 2014,
      genre: "Sci-Fi",
      director: "Christopher Nolan",
      duration: 169,
      description:
        "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
      status: MovieStatus.WATCHLIST,
      isFavorite: true,
      starRating: null,
      categoryRating: null,
      review: null,
      posterUrl:
        "https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg",
    },
  ];

  for (const movie of movies) {
    await prisma.movie.create({ data: movie });
    console.log(`Created: ${movie.title}`);
  }

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });