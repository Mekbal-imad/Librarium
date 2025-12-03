import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createGenreSchema } from "@/lib/validations/library";
import { handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const genres = await prisma.genre.findMany({
      where: {
        ...(search && {
          name: { contains: search, mode: "insensitive" },
        }),
      },
      include: {
        _count: {
          select: { resources: true },
        },
      },
      orderBy: { name: "asc" },
      ...(limit && { take: parseInt(limit) }),
      ...(offset && { skip: parseInt(offset) }),
    });

    return NextResponse.json(genres);
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createGenreSchema.parse(body);

    const genre = await prisma.genre.create({
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(genre, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
