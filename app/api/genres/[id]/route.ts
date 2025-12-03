import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateGenreSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const genre = await prisma.genre.findUnique({
      where: { id },
      include: {
        resources: {
          select: {
            id: true,
            title: true,
            coverImage: true,
          },
        },
        _count: {
          select: { resources: true },
        },
      },
    });

    if (!genre) {
      throw new NotFoundError("Genre");
    }

    return NextResponse.json(genre);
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
    const validatedData = updateGenreSchema.parse(body);

    const existingGenre = await prisma.genre.findUnique({ where: { id } });
    if (!existingGenre) {
      throw new NotFoundError("Genre");
    }

    const genre = await prisma.genre.update({
      where: { id },
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(genre);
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

    const existingGenre = await prisma.genre.findUnique({
      where: { id },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    if (!existingGenre) {
      throw new NotFoundError("Genre");
    }

    if (existingGenre._count.resources > 0) {
      throw new ConflictError(
        "Cannot delete genre with associated resources. Remove or reassign resources first."
      );
    }

    await prisma.genre.delete({ where: { id } });

    return NextResponse.json({ message: "Genre deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
