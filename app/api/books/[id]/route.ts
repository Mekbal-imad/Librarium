import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateResourceSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const book = await prisma.resource.findUnique({
      where: { id },
      include: {
        authors: true,
        genres: true,
        subjects: true,
        items: {
          include: {
            rack: true,
          },
        },
        reservations: {
          where: { status: "pending" },
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        _count: {
          select: { items: true, reservations: true },
        },
      },
    });

    if (!book) {
      throw new NotFoundError("Book");
    }

    return NextResponse.json(book);
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = updateResourceSchema.parse(body);

    const existingBook = await prisma.resource.findUnique({
      where: { id },
    });

    if (!existingBook) {
      throw new NotFoundError("Book");
    }

    const book = await prisma.resource.update({
      where: { id },
      data: {
        ...(validatedData.title !== undefined && { title: validatedData.title }),
        ...(validatedData.isbn !== undefined && { isbn: validatedData.isbn }),
        ...(validatedData.description !== undefined && {
          description: validatedData.description,
        }),
        ...(validatedData.publicationDate !== undefined && {
          publicationDate: validatedData.publicationDate
            ? new Date(validatedData.publicationDate)
            : null,
        }),
        ...(validatedData.coverImage !== undefined && {
          coverImage: validatedData.coverImage,
        }),
        ...(validatedData.authorIds && {
          authors: { set: validatedData.authorIds.map((id) => ({ id })) },
        }),
        ...(validatedData.genreIds && {
          genres: { set: validatedData.genreIds.map((id) => ({ id })) },
        }),
        ...(validatedData.subjectIds && {
          subjects: { set: validatedData.subjectIds.map((id) => ({ id })) },
        }),
      },
      include: {
        authors: true,
        genres: true,
        subjects: true,
      },
    });

    return NextResponse.json(book);
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingBook = await prisma.resource.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!existingBook) {
      throw new NotFoundError("Book");
    }

    if (existingBook.items.length > 0) {
      throw new ConflictError(
        "Cannot delete book with existing items. Remove items first."
      );
    }

    await prisma.resource.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Book deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
