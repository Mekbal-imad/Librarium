import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createResourceSchema } from "@/lib/validations/library";
import { handleError } from "@/lib/errors";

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
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createResourceSchema.parse(body);

    const book = await prisma.resource.create({
      data: {
        title: validatedData.title,
        isbn: validatedData.isbn,
        description: validatedData.description,
        publicationDate: validatedData.publicationDate
          ? new Date(validatedData.publicationDate)
          : null,
        coverImage: validatedData.coverImage,
        ...(validatedData.authorIds && {
          authors: {
            connect: validatedData.authorIds.map((id) => ({ id })),
          },
        }),
        ...(validatedData.genreIds && {
          genres: {
            connect: validatedData.genreIds.map((id) => ({ id })),
          },
        }),
        ...(validatedData.subjectIds && {
          subjects: {
            connect: validatedData.subjectIds.map((id) => ({ id })),
          },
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
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
