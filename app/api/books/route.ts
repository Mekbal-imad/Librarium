import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/books - List all books with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const genreId = searchParams.get("genreId");
    const authorId = searchParams.get("authorId");
    const available = searchParams.get("available");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const books = await prisma.resource.findMany({
      where: {
        ...(search && {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { isbn: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(genreId && {
          genres: { some: { id: genreId } },
        }),
        ...(authorId && {
          authors: { some: { id: authorId } },
        }),
        ...(available === "true" && {
          items: { some: { status: "available" } },
        }),
      },
      include: {
        authors: true,
        genres: true,
        items: {
          select: {
            id: true,
            status: true,
            barcode: true,
          },
        },
        _count: {
          select: { items: true, reservations: true },
        },
      },
      orderBy: { createdAt: "desc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    return NextResponse.json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}

// POST /api/books - Create a new book
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      isbn,
      description,
      publicationDate,
      coverImage,
      authorIds,
      genreIds,
      subjectIds,
    } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const book = await prisma.resource.create({
      data: {
        title,
        isbn,
        description,
        publicationDate: publicationDate ? new Date(publicationDate) : null,
        coverImage,
        ...(authorIds && {
          authors: { connect: authorIds.map((id: string) => ({ id })) },
        }),
        ...(genreIds && {
          genres: { connect: genreIds.map((id: string) => ({ id })) },
        }),
        ...(subjectIds && {
          subjects: { connect: subjectIds.map((id: string) => ({ id })) },
        }),
      },
      include: {
        authors: true,
        genres: true,
        subjects: true,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error("Error creating book:", error);
    return NextResponse.json(
      { error: "Failed to create book" },
      { status: 500 }
    );
  }
}
