import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleError, NotFoundError } from "@/lib/errors";
import { updateReservationSchema } from "@/lib/validations/library";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const reservation = await prisma.reservation.findUnique({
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
        resource: {
          include: {
            authors: true,
            items: true,
          },
        },
      },
    });

    if (!reservation) {
      throw new NotFoundError("Reservation");
    }

    return NextResponse.json(reservation);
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
    const validatedData = updateReservationSchema.parse(body);

    const existingReservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!existingReservation) {
      throw new NotFoundError("Reservation");
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: validatedData,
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

    return NextResponse.json(reservation);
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

    const existingReservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!existingReservation) {
      throw new NotFoundError("Reservation");
    }

    await prisma.reservation.delete({ where: { id } });

    return NextResponse.json({ message: "Reservation deleted successfully" });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
