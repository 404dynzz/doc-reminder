import {
  handleApiError,
  ok,
  parseJsonObject,
  ValidationError,
} from "@/lib/api-response";
import { formatJenisDokumen } from "@/lib/dokumen-service";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rows = await prisma.jenisDokumen.findMany({
      orderBy: [{ isBawaan: "desc" }, { id: "asc" }],
    });

    return ok(rows.map(formatJenisDokumen));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonObject(request);

    if (typeof body.nama !== "string" || !body.nama.trim()) {
      throw new ValidationError("nama jenis dokumen wajib diisi");
    }
    const nama = body.nama.trim();

    const isSeumurHidup =
      body.is_seumur_hidup === undefined ? false : body.is_seumur_hidup;
    if (typeof isSeumurHidup !== "boolean") {
      throw new ValidationError("is_seumur_hidup harus berupa boolean");
    }

    let masaBerlakuTahun: number | null = null;
    if (!isSeumurHidup) {
      if (
        typeof body.masa_berlaku_tahun !== "number" ||
        !Number.isInteger(body.masa_berlaku_tahun) ||
        body.masa_berlaku_tahun <= 0
      ) {
        throw new ValidationError(
          "masa_berlaku_tahun harus berupa bilangan bulat positif"
        );
      }
      masaBerlakuTahun = body.masa_berlaku_tahun;
    }

    const duplicate = await prisma.jenisDokumen.findFirst({
      where: {
        nama: { equals: nama, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ValidationError(`Jenis dokumen '${nama}' sudah ada`);
    }

    const created = await prisma.jenisDokumen.create({
      data: {
        nama,
        masaBerlakuTahun,
        isSeumurHidup,
        isBawaan: false,
      },
    });

    return ok(formatJenisDokumen(created), 201);
  } catch (error) {
    return handleApiError(error);
  }
}
