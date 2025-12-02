import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/genres - List all genres with book counts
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
    console.error("Error fetching genres:", error);
    return NextResponse.json(
      { error: "Failed to fetch genres" },
      { status: 500 }
    );
  }
}

// POST /api/genres - Create a new genre
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, image } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const genre = await prisma.genre.create({
      data: {
        name,
        image,
      },
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(genre, { status: 201 });
  } catch (error) {
    console.error("Error creating genre:", error);
    return NextResponse.json(
      { error: "Failed to create genre" },
      { status: 500 }
    );
  }
}
