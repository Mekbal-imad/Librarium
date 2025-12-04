import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createSubjectSchema } from "@/lib/validations/library";
import { handleError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    const subjects = await prisma.subject.findMany({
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

    const total = await prisma.subject.count({
      where: {
        ...(search && {
          name: { contains: search, mode: "insensitive" },
        }),
      },
    });

    return NextResponse.json({
      data: subjects,
      pagination: {
        total,
        limit: limit ? parseInt(limit) : subjects.length,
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
    const body: unknown = await request.json();
    const validatedData = createSubjectSchema.parse(body);

    const subject = await prisma.subject.create({
      data: validatedData,
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    const { error: errorMessage, statusCode } = handleError(error);
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
