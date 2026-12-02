import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export class ValidationError extends Error {
  readonly code = "VALIDATION_ERROR";
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  readonly code = "NOT_FOUND";
  readonly status = 404;

  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export function ok<T>(data: T, status = 200, meta?: PaginationMeta) {
  if (meta) {
    return NextResponse.json({ success: true, data, meta }, { status });
  }
  return NextResponse.json({ success: true, data }, { status });
}

// Pastikan body request benar-benar objek JSON (bukan array atau null)
export async function parseJsonObject(
  request: Request
): Promise<Record<string, unknown>> {
  const body: unknown = await request.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Body request harus berupa objek JSON");
  }
  return body as Record<string, unknown>;
}

export function fail(code: string, message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error: { code, message },
    },
    { status }
  );
}

// Ubah error validasi, 404, atau error database jadi respons JSON rapi (bukan crash)
export function handleApiError(error: unknown) {
  if (error instanceof ValidationError) {
    return fail(error.code, error.message, error.status);
  }
  if (error instanceof NotFoundError) {
    return fail(error.code, error.message, error.status);
  }
  if (error instanceof SyntaxError) {
    return fail("VALIDATION_ERROR", "Body JSON tidak valid", 400);
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return fail("NOT_FOUND", "Data tidak ditemukan", 404);
    }
    if (error.code === "P2002") {
      return fail("VALIDATION_ERROR", "Data duplikat sudah ada", 400);
    }
  }

  console.error("API error:", error);
  return fail(
    "INTERNAL_SERVER_ERROR",
    "Terjadi kesalahan pada server",
    500
  );
}
