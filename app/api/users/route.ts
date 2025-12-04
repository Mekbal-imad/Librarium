import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/users - Get all users (members)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || undefined;
    const status = searchParams.get("status") || undefined;
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { memberId: { contains: search, mode: "insensitive" } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              transactions: {
                where: { status: "active" },
              },
              fines: {
                where: { paid: false },
              },
            },
          },
          fines: {
            where: { paid: false },
            select: { amount: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    // Transform the data to include calculated fields
    const transformedUsers = users.map((user: (typeof users)[number]) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      memberId: user.memberId,
      role: user.role,
      status: user.status,
      maxItems: user.maxItems,
      image: user.image,
      booksBorrowed: user._count.transactions,
      fines: user.fines.reduce(
        (sum: number, fine: { amount: number }) => sum + fine.amount,
        0
      ),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      data: transformedUsers,
      pagination: {
        total,
        limit,
        offset,
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
