import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const now = new Date();

    const [
      totalResources,
      totalItems,
      availableItems,
      borrowedItems,
      totalUsers,
      activeTransactions,
      overdueTransactions,
      pendingReservations,
      totalFines,
      unpaidFines,
    ] = await Promise.all([
      prisma.resource.count(),
      prisma.item.count(),
      prisma.item.count({ where: { status: "available" } }),
      prisma.item.count({ where: { status: "borrowed" } }),
      prisma.user.count({ where: { role: "user" } }),
      prisma.transaction.count({ where: { status: "active" } }),
      prisma.transaction.count({
        where: {
          status: "active",
          dueDate: { lt: now },
        },
      }),
      prisma.reservation.count({ where: { status: "pending" } }),
      prisma.fine.count(),
      prisma.fine.count({ where: { paid: false } }),
    ]);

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
        },
        users: {
          total: totalUsers,
        },
        transactions: {
          active: activeTransactions,
          overdue: overdueTransactions,
        },
        reservations: {
          pending: pendingReservations,
        },
        fines: {
          total: totalFines,
          unpaid: unpaidFines,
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
    });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
