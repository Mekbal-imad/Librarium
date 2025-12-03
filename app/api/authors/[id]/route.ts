import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateAuthorSchema } from "@/lib/validations/library";
import { ConflictError, NotFoundError, handleError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const author = await prisma.author.findUnique({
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

    if (!author) {
      throw new NotFoundError("Author");
    }

    return NextResponse.json(author);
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
    const validatedData = updateAuthorSchema.parse(body);

    const existingAuthor = await prisma.author.findUnique({ where: { id } });
    if (!existingAuthor) {
      throw new NotFoundError("Author");
    }

    const author = await prisma.author.update({
      where: { id },
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(author);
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

    const existingAuthor = await prisma.author.findUnique({
      where: { id },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    if (!existingAuthor) {
      throw new NotFoundError("Author");
    }

    if (existingAuthor._count.resources > 0) {
      throw new ConflictError(
        "Cannot delete author with associated resources. Remove or reassign resources first."
      );
    }

    await prisma.author.delete({ where: { id } });

    return NextResponse.json({ message: "Author deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
