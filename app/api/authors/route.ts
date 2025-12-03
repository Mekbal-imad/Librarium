import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createAuthorSchema } from "@/lib/validations/library";
import { handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const authors = await prisma.author.findMany({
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

    const total = await prisma.author.count({
      where: {
        ...(search && {
          name: { contains: search, mode: "insensitive" },
        }),
      },
    });

    return NextResponse.json({
      data: authors,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : authors.length,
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
    const validatedData = createAuthorSchema.parse(body);

    const author = await prisma.author.create({
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(author, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
