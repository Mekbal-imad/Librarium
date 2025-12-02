import "dotenv/config";
import {
  PrismaClient,
  Genre,
} from "../prisma/better-auth/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

const genres = [
  // Fiction Genres
  {
    name: "Literary Fiction",
    description: "Character-driven novels with artistic merit",
  },
  {
    name: "Mystery/Thriller",
    description: "Suspenseful stories with crime-solving or tension",
  },
  {
    name: "Science Fiction",
    description: "Futuristic, technological, or speculative stories",
  },
  {
    name: "Fantasy",
    description:
      "Magical worlds, mythical creatures, and supernatural elements",
  },
  {
    name: "Romance",
    description: "Love-centered narratives with emotional focus",
  },
  {
    name: "Historical Fiction",
    description: "Stories set in past time periods",
  },
  {
    name: "Horror",
    description:
      "Fear-inducing tales with supernatural or psychological elements",
  },
  { name: "Adventure", description: "Action-packed journeys and explorations" },
  {
    name: "Young Adult (YA)",
    description: "Coming-of-age stories for teen readers",
  },
  { name: "Contemporary Fiction", description: "Modern-day realistic stories" },

  // Non-Fiction Genres
  {
    name: "Biography/Autobiography",
    description: "Life stories of real people",
  },
  { name: "History", description: "Accounts of past events and civilizations" },
  {
    name: "Science & Nature",
    description: "Scientific discoveries and natural world",
  },
  {
    name: "Self-Help/Personal Development",
    description: "Improvement and wellness guides",
  },
  {
    name: "Business & Economics",
    description: "Entrepreneurship, finance, and management",
  },
  { name: "Philosophy", description: "Theoretical and ethical thinking" },
  { name: "Psychology", description: "Human behavior and mental processes" },
  { name: "Travel", description: "Destination guides and travel narratives" },
  { name: "Cooking", description: "Recipes and culinary arts" },
  {
    name: "Art & Photography",
    description: "Visual arts and creative expression",
  },

  // Academic Genres
  { name: "Mathematics", description: "Mathematical theory and applications" },
  {
    name: "Computer Science/Technology",
    description: "Programming and tech references",
  },
  {
    name: "Social Sciences",
    description: "Sociology, anthropology, political science",
  },
  {
    name: "Medicine & Health",
    description: "Medical references and health information",
  },
  { name: "Engineering", description: "Technical and engineering texts" },
  {
    name: "Language & Literature",
    description: "Linguistics and literary criticism",
  },

  // Special Collections
  { name: "Reference", description: "Encyclopedias, dictionaries, atlases" },
  { name: "Periodicals", description: "Magazines and journals" },
  { name: "Graphic Novels/Comics", description: "Illustrated sequential art" },
  { name: "Poetry", description: "Verse and poetic collections" },
  { name: "Drama/Plays", description: "Theatrical scripts" },
];

const books = [
  // Literary Fiction
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    isbn: "9780061120084",
    genre: "Literary Fiction",
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    isbn: "9780743273565",
    genre: "Literary Fiction",
  },
  {
    title: "1984",
    author: "George Orwell",
    isbn: "9780451524935",
    genre: "Literary Fiction",
  },

  // Mystery/Thriller
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    isbn: "9780307949486",
    genre: "Mystery/Thriller",
  },
  {
    title: "Gone Girl",
    author: "Gillian Flynn",
    isbn: "9780307588371",
    genre: "Mystery/Thriller",
  },
  {
    title: "The Da Vinci Code",
    author: "Dan Brown",
    isbn: "9780307474278",
    genre: "Mystery/Thriller",
  },

  // Science Fiction
  {
    title: "Dune",
    author: "Frank Herbert",
    isbn: "9780441172719",
    genre: "Science Fiction",
  },
  {
    title: "The Martian",
    author: "Andy Weir",
    isbn: "9780553418026",
    genre: "Science Fiction",
  },
  {
    title: "Foundation",
    author: "Isaac Asimov",
    isbn: "9780553293357",
    genre: "Science Fiction",
  },

  // Fantasy
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    isbn: "9780547928227",
    genre: "Fantasy",
  },
  {
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    isbn: "9780439708180",
    genre: "Fantasy",
  },
  {
    title: "A Game of Thrones",
    author: "George R.R. Martin",
    isbn: "9780553103540",
    genre: "Fantasy",
  },

  // Romance
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    isbn: "9780141439518",
    genre: "Romance",
  },
  {
    title: "The Notebook",
    author: "Nicholas Sparks",
    isbn: "9781455582877",
    genre: "Romance",
  },
  {
    title: "Outlander",
    author: "Diana Gabaldon",
    isbn: "9780440212560",
    genre: "Romance",
  },

  // Historical Fiction
  {
    title: "All the Light We Cannot See",
    author: "Anthony Doerr",
    isbn: "9781476746586",
    genre: "Historical Fiction",
  },
  {
    title: "The Book Thief",
    author: "Markus Zusak",
    isbn: "9780375842207",
    genre: "Historical Fiction",
  },
  {
    title: "The Nightingale",
    author: "Kristin Hannah",
    isbn: "9780312577223",
    genre: "Historical Fiction",
  },

  // Horror
  {
    title: "The Shining",
    author: "Stephen King",
    isbn: "9780307743657",
    genre: "Horror",
  },
  {
    title: "Dracula",
    author: "Bram Stoker",
    isbn: "9780141439846",
    genre: "Horror",
  },
  {
    title: "Frankenstein",
    author: "Mary Shelley",
    isbn: "9780141439471",
    genre: "Horror",
  },

  // Adventure
  {
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    isbn: "9780141321004",
    genre: "Adventure",
  },
  {
    title: "The Call of the Wild",
    author: "Jack London",
    isbn: "9780486264721",
    genre: "Adventure",
  },
  {
    title: "Life of Pi",
    author: "Yann Martel",
    isbn: "9780156027328",
    genre: "Adventure",
  },

  // Young Adult
  {
    title: "The Hunger Games",
    author: "Suzanne Collins",
    isbn: "9780439023481",
    genre: "Young Adult (YA)",
  },
  {
    title: "The Fault in Our Stars",
    author: "John Green",
    isbn: "9780142424179",
    genre: "Young Adult (YA)",
  },
  {
    title: "Divergent",
    author: "Veronica Roth",
    isbn: "9780062024039",
    genre: "Young Adult (YA)",
  },

  // Biography/Autobiography
  {
    title: "The Diary of a Young Girl",
    author: "Anne Frank",
    isbn: "9780553577129",
    genre: "Biography/Autobiography",
  },
  {
    title: "Steve Jobs",
    author: "Walter Isaacson",
    isbn: "9781451648539",
    genre: "Biography/Autobiography",
  },
  {
    title: "Educated",
    author: "Tara Westover",
    isbn: "9780399590504",
    genre: "Biography/Autobiography",
  },

  // History
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    isbn: "9780062316110",
    genre: "History",
  },
  {
    title: "The Guns of August",
    author: "Barbara W. Tuchman",
    isbn: "9780345476098",
    genre: "History",
  },
  {
    title: "A People's History of the United States",
    author: "Howard Zinn",
    isbn: "9780062397348",
    genre: "History",
  },

  // Science & Nature
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    isbn: "9780553380163",
    genre: "Science & Nature",
  },
  {
    title: "The Origin of Species",
    author: "Charles Darwin",
    isbn: "9780451529060",
    genre: "Science & Nature",
  },
  {
    title: "Cosmos",
    author: "Carl Sagan",
    isbn: "9780345331359",
    genre: "Science & Nature",
  },

  // Self-Help/Personal Development
  {
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    isbn: "9781982137274",
    genre: "Self-Help/Personal Development",
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    isbn: "9780735211292",
    genre: "Self-Help/Personal Development",
  },
  {
    title: "How to Win Friends and Influence People",
    author: "Dale Carnegie",
    isbn: "9780671027032",
    genre: "Self-Help/Personal Development",
  },

  // Business & Economics
  {
    title: "Think and Grow Rich",
    author: "Napoleon Hill",
    isbn: "9781585424337",
    genre: "Business & Economics",
  },
  {
    title: "The Lean Startup",
    author: "Eric Ries",
    isbn: "9780307887894",
    genre: "Business & Economics",
  },
  {
    title: "Good to Great",
    author: "Jim Collins",
    isbn: "9780066620992",
    genre: "Business & Economics",
  },

  // Philosophy
  {
    title: "The Republic",
    author: "Plato",
    isbn: "9780140449143",
    genre: "Philosophy",
  },
  {
    title: "Meditations",
    author: "Marcus Aurelius",
    isbn: "9780140449334",
    genre: "Philosophy",
  },
  {
    title: "Beyond Good and Evil",
    author: "Friedrich Nietzsche",
    isbn: "9780140449235",
    genre: "Philosophy",
  },

  // Psychology
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    isbn: "9780374533557",
    genre: "Psychology",
  },
  {
    title: "Man's Search for Meaning",
    author: "Viktor E. Frankl",
    isbn: "9780807014271",
    genre: "Psychology",
  },
  {
    title: "The Power of Habit",
    author: "Charles Duhigg",
    isbn: "9780812981605",
    genre: "Psychology",
  },

  // Computer Science/Technology
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    isbn: "9780132350884",
    genre: "Computer Science/Technology",
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt and David Thomas",
    isbn: "9780135957059",
    genre: "Computer Science/Technology",
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    isbn: "9780262033844",
    genre: "Computer Science/Technology",
  },

  // Poetry
  {
    title: "The Complete Poems of Emily Dickinson",
    author: "Emily Dickinson",
    isbn: "9780316184137",
    genre: "Poetry",
  },
  {
    title: "Leaves of Grass",
    author: "Walt Whitman",
    isbn: "9780199539024",
    genre: "Poetry",
  },
  {
    title: "The Waste Land",
    author: "T.S. Eliot",
    isbn: "9780156948975",
    genre: "Poetry",
  },

  // Graphic Novels/Comics
  {
    title: "Watchmen",
    author: "Alan Moore",
    isbn: "9781401245252",
    genre: "Graphic Novels/Comics",
  },
  {
    title: "Maus",
    author: "Art Spiegelman",
    isbn: "9780394747231",
    genre: "Graphic Novels/Comics",
  },
  {
    title: "Persepolis",
    author: "Marjane Satrapi",
    isbn: "9780375714573",
    genre: "Graphic Novels/Comics",
  },
];

async function main() {
  console.log(" Starting seed...");

  // Clear existing data
  console.log(" Cleaning database...");
  await prisma.item.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.author.deleteMany();
  await prisma.subject.deleteMany();

  // Create Genres
  console.log(" Creating genres...");
  const createdGenres: Record<string, Genre> = {};

  for (const genre of genres) {
    const created = await prisma.genre.create({
      data: {
        name: genre.name,
      },
    });
    createdGenres[genre.name] = created;
    console.log(`  ✓ Created genre: ${genre.name}`);
  }

  // Create Authors and Books
  console.log(" Creating books and authors...");

  for (const book of books) {
    // Create or find author
    const author = await prisma.author.upsert({
      where: { id: book.author }, // This won't match, forcing create
      update: {},
      create: {
        name: book.author,
      },
    });

    // Create resource (book)
    await prisma.resource.create({
      data: {
        title: book.title,
        isbn: book.isbn,
        description: `A ${book.genre} book by ${book.author}`,
        publicationDate: new Date(),
        authors: {
          connect: { id: author.id },
        },
        genres: {
          connect: { id: createdGenres[book.genre].id },
        },
      },
    });

    console.log(`  ✓ Created book: ${book.title}`);
  }

  console.log(" Seed completed successfully!");
  console.log(` Summary:`);
  console.log(`   - Created ${genres.length} genres`);
  console.log(`   - Created ${books.length} books`);
}

main()
  .catch((e) => {
    console.error(" Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
