import type { NextRequest } from "next/server";
import {
  handleApiError,
  NotFoundError,
  ok,
  parseJsonObject,
} from "@/lib/api-response";
import {
  formatDokumenItem,
  parsePositiveIntId,
  validateAndBuildDokumenPayload,
} from "@/lib/dokumen-service";
import { prisma } from "@/lib/prisma";

// Ambil detail 1 dokumen berdasarkan ID; kalau tidak ketemu lempar 404
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/dokumen/[id]">
) {
  try {
    const { id: rawId } = await ctx.params;
    const id = parsePositiveIntId(rawId);

    const found = await prisma.dokumen.findUnique({
      where: { id },
      include: { jenisDokumen: true },
    });

    if (!found) {
      throw new NotFoundError(`Dokumen dengan id ${id} tidak ditemukan`);
    }

    return ok(formatDokumenItem(found));
  } catch (error) {
    return handleApiError(error);
  }
}

// Ubah data dokumen lalu hitung ulang tanggal habis & status lewat validasi OOP
export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/dokumen/[id]">
) {
  try {
    const { id: rawId } = await ctx.params;
    const id = parsePositiveIntId(rawId);

    const existing = await prisma.dokumen.findUnique({
      where: { id },
      include: { jenisDokumen: true },
    });

    if (!existing) {
      throw new NotFoundError(`Dokumen dengan id ${id} tidak ditemukan`);
    }

    const body = await parseJsonObject(request);
    const payload = await validateAndBuildDokumenPayload(body, existing);

    const updated = await prisma.dokumen.update({
      where: { id },
      data: payload,
      include: { jenisDokumen: true },
    });

    return ok(formatDokumenItem(updated));
  } catch (error) {
    return handleApiError(error);
  }
}

// Hapus dokumen permanen dari database berdasarkan ID
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/dokumen/[id]">
) {
  try {
    const { id: rawId } = await ctx.params;
    const id = parsePositiveIntId(rawId);

    const existing = await prisma.dokumen.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundError(`Dokumen dengan id ${id} tidak ditemukan`);
    }

    await prisma.dokumen.delete({ where: { id } });

    return ok({ id, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
