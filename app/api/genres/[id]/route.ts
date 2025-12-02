import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/genres/[id] - Get a single genre with its books
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const includeBooks = searchParams.get("includeBooks") === "true";

    const genre = await prisma.genre.findUnique({
      where: { id },
      include: {
        _count: {
          select: { resources: true },
        },
        ...(includeBooks && {
          resources: {
            include: {
              authors: true,
              items: {
                select: { status: true },
              },
            },
            orderBy: { title: "asc" },
          },
        }),
      },
    });

    if (!genre) {
      return NextResponse.json({ error: "Genre not found" }, { status: 404 });
    }

    return NextResponse.json(genre);
  } catch (error) {
    console.error("Error fetching genre:", error);
    return NextResponse.json(
      { error: "Failed to fetch genre" },
      { status: 500 }
    );
  }
}

// PATCH /api/genres/[id] - Update a genre
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, image } = body;

    const existingGenre = await prisma.genre.findUnique({
      where: { id },
    });

    if (!existingGenre) {
      return NextResponse.json({ error: "Genre not found" }, { status: 404 });
    }

    const genre = await prisma.genre.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(image !== undefined && { image }),
      },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(genre);
  } catch (error) {
    console.error("Error updating genre:", error);
    return NextResponse.json(
      { error: "Failed to update genre" },
      { status: 500 }
    );
  }
}

// DELETE /api/genres/[id] - Delete a genre
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingGenre = await prisma.genre.findUnique({
      where: { id },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    if (!existingGenre) {
      return NextResponse.json({ error: "Genre not found" }, { status: 404 });
    }

    if (existingGenre._count.resources > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete genre with associated books. Remove books from this genre first.",
        },
        { status: 400 }
      );
    }

    await prisma.genre.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Genre deleted successfully" });
  } catch (error) {
    console.error("Error deleting genre:", error);
    return NextResponse.json(
      { error: "Failed to delete genre" },
      { status: 500 }
    );
  }
}
