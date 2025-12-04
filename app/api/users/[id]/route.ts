import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/users/[id] - Get user by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        transactions: {
          orderBy: { borrowDate: "desc" },
          take: 10,
          include: {
            item: {
              include: {
                resource: {
                  include: {
                    authors: true,
                  },
                },
              },
            },
            fine: true,
          },
        },
        reservations: {
          orderBy: { requestDate: "desc" },
          take: 10,
          include: {
            resource: {
              include: {
                authors: true,
              },
            },
          },
        },
        fines: {
          orderBy: { paid: "asc" },
        },
        _count: {
          select: {
            transactions: true,
            reservations: true,
            fines: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// PATCH /api/users/[id] - Update user
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { name, memberId, role, status, maxItems } = body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(memberId !== undefined && { memberId }),
        ...(role && { role }),
        ...(status && { status }),
        ...(maxItems !== undefined && { maxItems }),
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
