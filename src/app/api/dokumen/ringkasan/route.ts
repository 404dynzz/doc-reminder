import { handleApiError, ok } from "@/lib/api-response";
import { hitungRingkasanStatus } from "@/lib/dokumen-service";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rows = await prisma.dokumen.findMany({
      include: { jenisDokumen: true },
    });

    const ringkasan = hitungRingkasanStatus(rows);
    return ok(ringkasan);
  } catch (error) {
    return handleApiError(error);
  }
}
