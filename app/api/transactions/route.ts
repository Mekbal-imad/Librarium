import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createTransactionSchema } from "@/lib/validations/library";
import {
  ConflictError,
  handleError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import { TransactionStatus } from "@/prisma/better-auth/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const itemId = searchParams.get("itemId");
    const status = searchParams.get("status");
    const overdue = searchParams.get("overdue");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const now = new Date();

    const transactions = await prisma.transaction.findMany({
      where: {
        ...(userId && { userId }),
        ...(itemId && { itemId }),
        ...(status && { status: status as TransactionStatus }),
        ...(overdue === "true" && {
          status: "active",
          dueDate: { lt: now },
        }),
      },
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
            resource: {
              select: {
                id: true,
                title: true,
                authors: true,
              },
            },
          },
        },
        fine: true,
      },
      orderBy: { borrowDate: "desc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    const total = await prisma.transaction.count({
      where: {
        ...(userId && { userId }),
        ...(itemId && { itemId }),
        ...(status && { status: status as TransactionStatus }),
        ...(overdue === "true" && {
          status: "active",
          dueDate: { lt: now },
        }),
      },
    });

    return NextResponse.json({
      data: transactions,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : transactions.length,
        offset: offset ? parseInt(offset) : 0,
      },
    });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createTransactionSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
      include: {
        transactions: {
          where: { status: "active" },
        },
      },
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    if (user.status !== "active") {
      throw new ValidationError("User account is not active");
    }

    if (user.transactions.length >= user.maxItems) {
      throw new ValidationError(
        `User has reached the maximum number of borrowed items (${user.maxItems})`
      );
    }

    const item = await prisma.item.findUnique({
      where: { id: validatedData.itemId },
      include: {
        resource: true,
      },
    });

    if (!item) {
      throw new NotFoundError("Item");
    }

    if (item.status !== "available") {
      throw new ConflictError(
        `Item is not available (current status: ${item.status})`
      );
    }

    const transaction = await prisma.$transaction(async (tx) => {
      await tx.item.update({
        where: { id: validatedData.itemId },
        data: { status: "borrowed" },
      });

      const newTransaction = await tx.transaction.create({
        data: {
          userId: validatedData.userId,
          itemId: validatedData.itemId,
          dueDate: new Date(validatedData.dueDate),
        },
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
        },
      });

      return newTransaction;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
