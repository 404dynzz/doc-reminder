import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonObject } from "@/lib/api-response";
import {
  buildDokumenPrismaWhere,
  filterDanUrutkanDokumen,
  formatDokumenItem,
  paginasiDokumen,
  parseDokumenQueryParams,
  validateAndBuildDokumenPayload,
} from "@/lib/dokumen-service";
import { prisma } from "@/lib/prisma";

// Ambil daftar dokumen dengan filter search/status/jenis, sorting sisa hari, dan pagination
export async function GET(request: NextRequest) {
  try {
    const query = parseDokumenQueryParams(request.nextUrl.searchParams);
    const where = buildDokumenPrismaWhere(query);

    const rows = await prisma.dokumen.findMany({
      where,
      include: { jenisDokumen: true },
      orderBy: { id: "asc" },
    });

    // Hitung sisa hari & status terbaru lewat class OOP sebelum difilter/diurutkan
    const formatted = rows.map(formatDokumenItem);
    const filteredAndSorted = filterDanUrutkanDokumen(formatted, {
      status: query.status,
      sort: query.sort,
    });
    const paginated = paginasiDokumen(
      filteredAndSorted,
      query.page,
      query.limit
    );

    return ok(paginated.data, 200, paginated.meta);
  } catch (error) {
    // Error DB atau query tidak valid otomatis dipetakan ke 400 / 500 JSON
    return handleApiError(error);
  }
}

// Tambah dokumen baru; tanggal habis dihitung atau divalidasi oleh subclass OOP
export async function POST(request: Request) {
  try {
    const body = await parseJsonObject(request);
    const payload = await validateAndBuildDokumenPayload(body);

    const created = await prisma.dokumen.create({
      data: payload,
      include: { jenisDokumen: true },
    });

    return ok(formatDokumenItem(created), 201);
  } catch (error) {
    return handleApiError(error);
  }
}
