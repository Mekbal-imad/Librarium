import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateSubjectSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const subject = await prisma.subject.findUnique({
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

    if (!subject) {
      throw new NotFoundError("Subject");
    }

    return NextResponse.json(subject);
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
    const validatedData = updateSubjectSchema.parse(body);

    const existingSubject = await prisma.subject.findUnique({ where: { id } });
    if (!existingSubject) {
      throw new NotFoundError("Subject");
    }

    const subject = await prisma.subject.update({
      where: { id },
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(subject);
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

    const existingSubject = await prisma.subject.findUnique({
      where: { id },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    if (!existingSubject) {
      throw new NotFoundError("Subject");
    }

    if (existingSubject._count.resources > 0) {
      throw new ConflictError(
        "Cannot delete subject with associated resources. Remove or reassign resources first."
      );
    }

    await prisma.subject.delete({ where: { id } });

    return NextResponse.json({ message: "Subject deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
