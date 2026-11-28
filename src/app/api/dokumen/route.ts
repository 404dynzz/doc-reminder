import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonObject } from "@/lib/api-response";
import { type StatusDokumen } from "@/lib/dokumen";
import {
  formatDokumenItem,
  validateAndBuildDokumenPayload,
} from "@/lib/dokumen-service";
import { prisma } from "@/lib/prisma";

const STATUS_QUERY_MAP = new Map<string, StatusDokumen>([
  ["aktif", "Aktif"],
  ["segera-habis", "Segera Habis"],
  ["segera habis", "Segera Habis"],
  ["kedaluwarsa", "Kedaluwarsa"],
  ["seumur-hidup", "Seumur Hidup"],
  ["seumur hidup", "Seumur Hidup"],
]);

export async function GET(request: NextRequest) {
  try {
    const rows = await prisma.dokumen.findMany({
      include: { jenisDokumen: true },
      orderBy: { id: "asc" },
    });

    let items = rows.map(formatDokumenItem);

    const statusParam = request.nextUrl.searchParams.get("status");
    if (statusParam) {
      const targetStatus = STATUS_QUERY_MAP.get(
        statusParam.trim().toLowerCase()
      );
      if (targetStatus) {
        items = items.filter((item) => item.status === targetStatus);
        if (targetStatus === "Segera Habis") {
          items.sort((a, b) => (a.sisa_hari ?? 0) - (b.sisa_hari ?? 0));
        }
      }
    }

    return ok(items);
  } catch (error) {
    return handleApiError(error);
  }
}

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
