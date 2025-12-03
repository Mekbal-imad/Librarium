import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createRackSchema } from "@/lib/validations/library";
import { ConflictError, handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const racks = await prisma.rack.findMany({
      where: {
        ...(search && {
          OR: [
            { identifier: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }),
      },
      include: {
        _count: {
          select: { items: true },
        },
      },
      orderBy: { identifier: "asc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    const total = await prisma.rack.count({
      where: {
        ...(search && {
          OR: [
            { identifier: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }),
      },
    });

    return NextResponse.json({
      data: racks,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : racks.length,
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
    const validatedData = createRackSchema.parse(body);

    const existingRack = await prisma.rack.findUnique({
      where: { identifier: validatedData.identifier },
    });

    if (existingRack) {
      throw new ConflictError("A rack with this identifier already exists");
    }

    const rack = await prisma.rack.create({
      data: validatedData,
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json(rack, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
