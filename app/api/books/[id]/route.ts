import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/books/[id] - Get a single book by ID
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
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    return NextResponse.json(book);
  } catch (error) {
    console.error("Error fetching book:", error);
    return NextResponse.json(
      { error: "Failed to fetch book" },
      { status: 500 }
    );
  }
}

// PATCH /api/books/[id] - Update a book
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // Check if book exists
    const existingBook = await prisma.resource.findUnique({
      where: { id },
    });

    if (!existingBook) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    const book = await prisma.resource.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(isbn !== undefined && { isbn }),
        ...(description !== undefined && { description }),
        ...(publicationDate !== undefined && {
          publicationDate: publicationDate ? new Date(publicationDate) : null,
        }),
        ...(coverImage !== undefined && { coverImage }),
        ...(authorIds && {
          authors: { set: authorIds.map((id: string) => ({ id })) },
        }),
        ...(genreIds && {
          genres: { set: genreIds.map((id: string) => ({ id })) },
        }),
        ...(subjectIds && {
          subjects: { set: subjectIds.map((id: string) => ({ id })) },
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
    console.error("Error updating book:", error);
    return NextResponse.json(
      { error: "Failed to update book" },
      { status: 500 }
    );
  }
}

// DELETE /api/books/[id] - Delete a book
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if book exists
    const existingBook = await prisma.resource.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!existingBook) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    // Check if book has any items
    if (existingBook.items.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete book with existing items. Remove items first.",
        },
        { status: 400 }
      );
    }

    await prisma.resource.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    return NextResponse.json(
      { error: "Failed to delete book" },
      { status: 500 }
    );
  }
}
