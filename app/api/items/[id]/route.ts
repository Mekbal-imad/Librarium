import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateItemSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        resource: {
          include: {
            authors: true,
            genres: true,
          },
        },
        rack: true,
        transactions: {
          orderBy: { borrowDate: "desc" },
          take: 5,
        },
      },
    });

    if (!item) {
      throw new NotFoundError("Item");
    }

    return NextResponse.json(item);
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
    const validatedData = updateItemSchema.parse(body);

    const existingItem = await prisma.item.findUnique({ where: { id } });
    if (!existingItem) {
      throw new NotFoundError("Item");
    }

    if (validatedData.barcode && validatedData.barcode !== existingItem.barcode) {
      const duplicateBarcode = await prisma.item.findUnique({
        where: { barcode: validatedData.barcode },
      });

      if (duplicateBarcode) {
        throw new ConflictError("Another item with the same barcode exists");
      }
    }

    if (validatedData.rfid && validatedData.rfid !== existingItem.rfid) {
      const duplicateRfid = await prisma.item.findUnique({
        where: { rfid: validatedData.rfid },
      });

      if (duplicateRfid) {
        throw new ConflictError("Another item with the same RFID exists");
      }
    }

    if (validatedData.rackId) {
      const rack = await prisma.rack.findUnique({
        where: { id: validatedData.rackId },
      });

      if (!rack) {
        throw new NotFoundError("Rack");
      }
    }

    const item = await prisma.item.update({
      where: { id },
      data: validatedData,
      include: {
        resource: true,
        rack: true,
      },
    });

    return NextResponse.json(item);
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

    const existingItem = await prisma.item.findUnique({
      where: { id },
      include: {
        transactions: {
          where: { status: "active" },
        },
      },
    });

    if (!existingItem) {
      throw new NotFoundError("Item");
    }

    if (existingItem.transactions.length > 0) {
      throw new ConflictError("Cannot delete an item with active transactions");
    }

    await prisma.item.delete({ where: { id } });

    return NextResponse.json({ message: "Item deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
