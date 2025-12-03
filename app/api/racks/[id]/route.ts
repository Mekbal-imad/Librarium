import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateRackSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const rack = await prisma.rack.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            resource: true,
          },
        },
        _count: {
          select: { items: true },
        },
      },
    });

    if (!rack) {
      throw new NotFoundError("Rack");
    }

    return NextResponse.json(rack);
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
    const validatedData = updateRackSchema.parse(body);

    const existingRack = await prisma.rack.findUnique({ where: { id } });
    if (!existingRack) {
      throw new NotFoundError("Rack");
    }

    if (
      validatedData.identifier &&
      validatedData.identifier !== existingRack.identifier
    ) {
      const duplicateRack = await prisma.rack.findUnique({
        where: { identifier: validatedData.identifier },
      });

      if (duplicateRack) {
        throw new ConflictError("Another rack with this identifier already exists");
      }
    }

    const rack = await prisma.rack.update({
      where: { id },
      data: validatedData,
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json(rack);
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

    const existingRack = await prisma.rack.findUnique({
      where: { id },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    if (!existingRack) {
      throw new NotFoundError("Rack");
    }

    if (existingRack._count.items > 0) {
      throw new ConflictError(
        "Cannot delete rack with items. Move items to another rack first."
      );
    }

    await prisma.rack.delete({ where: { id } });

    return NextResponse.json({ message: "Rack deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
