import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalResources,
      totalItems,
      availableItems,
      borrowedItems,
      reservedItems,
      totalUsers,
      activeUsers,
      activeTransactions,
      overdueTransactions,
      completedTransactions,
      pendingReservations,
      totalFines,
      unpaidFines,
      paidFines,
      allFines,
      allTransactions,
      allItems,
      allUsers,
    ] = await Promise.all([
      prisma.resource.count(),
      prisma.item.count(),
      prisma.item.count({ where: { status: "available" } }),
      prisma.item.count({ where: { status: "borrowed" } }),
      prisma.item.count({ where: { status: "reserved" } }),
      prisma.user.count({ where: { role: "user" } }),
      prisma.user.count({
        where: {
          role: "user",
          transactions: {
            some: {
              borrowDate: { gte: thirtyDaysAgo },
            },
          },
        },
      }),
      prisma.transaction.count({ where: { status: "active" } }),
      prisma.transaction.count({
        where: {
          status: "active",
          dueDate: { lt: now },
        },
      }),
      prisma.transaction.count({ where: { status: "returned" } }),
      prisma.reservation.count({ where: { status: "pending" } }),
      prisma.fine.count(),
      prisma.fine.count({ where: { paid: false } }),
      prisma.fine.count({ where: { paid: true } }),
      prisma.fine.findMany({
        select: { amount: true, paid: true },
      }),
      prisma.transaction.findMany({
        select: {
          borrowDate: true,
          returnDate: true,
          status: true,
        },
        orderBy: { borrowDate: "desc" },
      }),
      prisma.item.findMany({
        select: {
          status: true,
          resource: {
            select: {
              genres: {
                select: { name: true },
              },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: { role: "user" },
        select: {
          createdAt: true,
          _count: {
            select: { transactions: true },
          },
        },
      }),
    ]);

    // Calculate financial statistics
    const totalFinesAmount = allFines.reduce(
      (sum, fine) => sum + fine.amount,
      0
    );
    const collectedFinesAmount = allFines
      .filter((fine) => fine.paid)
      .reduce((sum, fine) => sum + fine.amount, 0);
    const outstandingFinesAmount = allFines
      .filter((fine) => !fine.paid)
      .reduce((sum, fine) => sum + fine.amount, 0);

    const recentTransactions = await prisma.transaction.findMany({
      take: 10,
      orderBy: { borrowDate: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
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
      },
    });

    const popularResources = await prisma.resource.findMany({
      take: 10,
      include: {
        authors: true,
        _count: {
          select: { items: true },
        },
        items: {
          where: { transactions: { some: {} } },
          include: {
            _count: {
              select: { transactions: true },
            },
          },
        },
      },
      orderBy: {
        items: {
          _count: "desc",
        },
      },
    });

    const overdueTransactionsList = await prisma.transaction.findMany({
      where: {
        status: "active",
        dueDate: { lt: now },
      },
      take: 10,
      orderBy: { dueDate: "asc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        item: {
          include: {
            resource: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      statistics: {
        resources: {
          total: totalResources,
        },
        items: {
          total: totalItems,
          available: availableItems,
          borrowed: borrowedItems,
          reserved: reservedItems,
        },
        users: {
          total: totalUsers,
          active: activeUsers,
        },
        transactions: {
          active: activeTransactions,
          overdue: overdueTransactions,
          completed: completedTransactions,
        },
        reservations: {
          pending: pendingReservations,
        },
        fines: {
          total: totalFines,
          unpaid: unpaidFines,
          paid: paidFines,
          totalAmount: totalFinesAmount,
          collectedAmount: collectedFinesAmount,
          outstandingAmount: outstandingFinesAmount,
        },
      },
      recentTransactions,
      popularResources: popularResources.map((resource) => ({
        ...resource,
        totalBorrows: resource.items.reduce(
          (sum, item) => sum + (item._count?.transactions ?? 0),
          0
        ),
      })),
      overdueTransactions: overdueTransactionsList,
      allTransactions,
      allItems,
      allUsers,
    });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
