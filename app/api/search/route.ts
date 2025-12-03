import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleError, ValidationError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const type = searchParams.get("type");
    const limit = parseInt(searchParams.get("limit") || "10");

    if (!query) {
      throw new ValidationError("Search query is required");
    }

    const searchType = type || "all";
    const results: {
      books?: object[];
      authors?: object[];
      genres?: object[];
    } = {};

    if (searchType === "all" || searchType === "books") {
      const books = await prisma.resource.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
            { isbn: { contains: query, mode: "insensitive" } },
            {
              authors: {
                some: { name: { contains: query, mode: "insensitive" } },
              },
            },
          ],
        },
        include: {
          authors: {
            select: { id: true, name: true },
          },
          genres: {
            select: { id: true, name: true },
          },
          items: {
            select: { status: true },
          },
        },
        take: limit,
        orderBy: { title: "asc" },
      });

      results.books = books.map((book) => ({
        ...book,
        available: book.items.some((item) => item.status === "available"),
        totalItems: book.items.length,
        availableItems: book.items.filter((item) => item.status === "available")
          .length,
      }));
    }

    if (searchType === "all" || searchType === "authors") {
      const authors = await prisma.author.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { bio: { contains: query, mode: "insensitive" } },
          ],
        },
        include: {
          _count: {
            select: { resources: true },
          },
        },
        take: limit,
        orderBy: { name: "asc" },
      });

      results.authors = authors;
    }

    if (searchType === "all" || searchType === "genres") {
      const genres = await prisma.genre.findMany({
        where: {
          name: { contains: query, mode: "insensitive" },
        },
        include: {
          _count: {
            select: { resources: true },
          },
        },
        take: limit,
        orderBy: { name: "asc" },
      });

      results.genres = genres;
    }

    return NextResponse.json({
      query,
      results,
      counts: {
        books: results.books?.length || 0,
        authors: results.authors?.length || 0,
        genres: results.genres?.length || 0,
        total:
          (results.books?.length || 0) +
          (results.authors?.length || 0) +
          (results.genres?.length || 0),
      },
    });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
