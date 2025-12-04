import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    const searchTerm = query.trim().toLowerCase();

    // Search for books matching the query
    const books = await prisma.resource.findMany({
      where: {
        OR: [
          {
            title: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            isbn: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            authors: {
              some: {
                name: {
                  contains: searchTerm,
                  mode: "insensitive",
                },
              },
            },
          },
        ],
      },
      include: {
        authors: true,
      },
      take: 10,
    });

    // Build suggestions array
    const suggestions: Array<{
      type: "title" | "author" | "isbn";
      value: string;
      id: string;
    }> = [];

    // Track unique values to avoid duplicates
    const seenValues = new Set<string>();

    books.forEach((book) => {
      // Add book title
      if (!seenValues.has(book.title)) {
        suggestions.push({
          type: "title",
          value: book.title,
          id: book.id,
        });
        seenValues.add(book.title);
      }

      // Add authors
      book.authors?.forEach((author) => {
        if (!seenValues.has(author.name)) {
          suggestions.push({
            type: "author",
            value: author.name,
            id: author.id,
          });
          seenValues.add(author.name);
        }
      });

      // Add ISBN if it matches
      if (
        book.isbn &&
        book.isbn.toLowerCase().includes(searchTerm) &&
        !seenValues.has(book.isbn)
      ) {
        suggestions.push({
          type: "isbn",
          value: book.isbn,
          id: book.id,
        });
        seenValues.add(book.isbn);
      }
    });

    // Limit to 10 suggestions
    const limitedSuggestions = suggestions.slice(0, 10);

    return NextResponse.json({ suggestions: limitedSuggestions });
  } catch (error) {
    console.error("Error fetching search suggestions:", error);
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
      { status: 500 }
    );
  }
}
