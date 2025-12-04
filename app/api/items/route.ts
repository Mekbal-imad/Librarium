import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createItemSchema } from "@/lib/validations/library";
import { ConflictError, handleError, NotFoundError } from "@/lib/errors";
import { ItemStatus } from "@/prisma/better-auth/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const resourceId = searchParams.get("resourceId");
    const rackId = searchParams.get("rackId");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const items = await prisma.item.findMany({
      where: {
        ...(search && {
          OR: [
            { barcode: { contains: search, mode: "insensitive" } },
            { rfid: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(status && { status: status as ItemStatus }),
        ...(resourceId && { resourceId }),
        ...(rackId && { rackId }),
      },
      include: {
        resource: {
          select: {
            id: true,
            title: true,
            authors: true,
          },
        },
        rack: true,
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: { acquisitionDate: "desc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    const total = await prisma.item.count({
      where: {
        ...(search && {
          OR: [
            { barcode: { contains: search, mode: "insensitive" } },
            { rfid: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(status && { status: status as ItemStatus }),
        ...(resourceId && { resourceId }),
        ...(rackId && { rackId }),
      },
    });

    return NextResponse.json({
      data: items,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : items.length,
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
    const validatedData = createItemSchema.parse(body);

    const existingBarcode = await prisma.item.findUnique({
      where: { barcode: validatedData.barcode },
    });

    if (existingBarcode) {
      throw new ConflictError("An item with this barcode already exists");
    }

    if (validatedData.rfid) {
      const existingRfid = await prisma.item.findUnique({
        where: { rfid: validatedData.rfid },
      });

      if (existingRfid) {
        throw new ConflictError("An item with this RFID already exists");
      }
    }

    const resource = await prisma.resource.findUnique({
      where: { id: validatedData.resourceId },
    });

    if (!resource) {
      throw new NotFoundError("Resource");
    }

    if (validatedData.rackId) {
      const rack = await prisma.rack.findUnique({
        where: { id: validatedData.rackId },
      });

      if (!rack) {
        throw new NotFoundError("Rack");
      }
    }

    const item = await prisma.item.create({
      data: validatedData,
      include: {
        resource: {
          select: {
            id: true,
            title: true,
            authors: true,
          },
        },
        rack: true,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
