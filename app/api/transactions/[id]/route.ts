import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleError, NotFoundError, ConflictError } from "@/lib/errors";
import { returnItemSchema } from "@/lib/validations/library";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            memberId: true,
          },
        },
        item: {
          include: {
            resource: true,
          },
        },
        fine: true,
      },
    });

    if (!transaction) {
      throw new NotFoundError("Transaction");
    }

    return NextResponse.json(transaction);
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
    const validatedData = returnItemSchema.parse({ ...body, transactionId: id });

    const existingTransaction = await prisma.transaction.findUnique({
      where: { id: validatedData.transactionId },
      include: {
        item: true,
      },
    });

    if (!existingTransaction) {
      throw new NotFoundError("Transaction");
    }

    if (existingTransaction.status !== "active") {
      throw new ConflictError("Only active transactions can be updated");
    }

    const returnDate = validatedData.returnDate
      ? new Date(validatedData.returnDate)
      : new Date();

    const transaction = await prisma.$transaction(async (tx) => {
      await tx.item.update({
        where: { id: existingTransaction.itemId },
        data: { status: "available" },
      });

      return tx.transaction.update({
        where: { id },
        data: {
          status: "returned",
          returnDate,
        },
        include: {
          user: true,
          item: {
            include: {
              resource: true,
            },
          },
          fine: true,
        },
      });
    });

    return NextResponse.json(transaction);
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
