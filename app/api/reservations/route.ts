import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createReservationSchema } from "@/lib/validations/library";
import { handleError, NotFoundError, ValidationError } from "@/lib/errors";
import { ReservationStatus } from "@/prisma/better-auth/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const resourceId = searchParams.get("resourceId");
    const status = searchParams.get("status");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const reservations = await prisma.reservation.findMany({
      where: {
        ...(userId && { userId }),
        ...(resourceId && { resourceId }),
        ...(status && { status: status as ReservationStatus }),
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
        resource: {
          include: {
            authors: true,
            items: {
              where: { status: "available" },
              select: {
                id: true,
                status: true,
              },
            },
          },
        },
      },
      orderBy: { requestDate: "asc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    const total = await prisma.reservation.count({
      where: {
        ...(userId && { userId }),
        ...(resourceId && { resourceId }),
        ...(status && { status: status as ReservationStatus }),
      },
    });

    return NextResponse.json({
      data: reservations,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : reservations.length,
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
    const validatedData = createReservationSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    if (user.status !== "active") {
      throw new ValidationError("User account is not active");
    }

    const resource = await prisma.resource.findUnique({
      where: { id: validatedData.resourceId },
      include: {
        items: {
          where: { status: "available" },
        },
      },
    });

    if (!resource) {
      throw new NotFoundError("Resource");
    }

    if (resource.items.length > 0) {
      throw new ValidationError(
        "This resource has available items. Borrow directly instead of making a reservation."
      );
    }

    const existingReservation = await prisma.reservation.findFirst({
      where: {
        userId: validatedData.userId,
        resourceId: validatedData.resourceId,
        status: "pending",
      },
    });

    if (existingReservation) {
      throw new ValidationError(
        "You already have a pending reservation for this resource"
      );
    }

    const reservation = await prisma.reservation.create({
      data: {
        userId: validatedData.userId,
        resourceId: validatedData.resourceId,
        expiryDate: new Date(validatedData.expiryDate),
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
        resource: {
          include: {
            authors: true,
          },
        },
      },
    });

    return NextResponse.json(reservation, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
