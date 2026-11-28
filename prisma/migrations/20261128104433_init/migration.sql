-- CreateTable
CREATE TABLE "jenis_dokumen" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "masa_berlaku_tahun" INTEGER,
    "is_seumur_hidup" BOOLEAN NOT NULL DEFAULT false,
    "is_bawaan" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jenis_dokumen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dokumen" (
    "id" SERIAL NOT NULL,
    "jenis_id" INTEGER NOT NULL,
    "jenis" TEXT NOT NULL,
    "nama_dokumen" VARCHAR(100) NOT NULL,
    "nomor_dokumen" VARCHAR(50) NOT NULL,
    "tanggal_terbit" TIMESTAMP(3),
    "tanggal_habis" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dokumen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "jenis_dokumen_nama_key" ON "jenis_dokumen"("nama");

-- AddForeignKey
ALTER TABLE "dokumen" ADD CONSTRAINT "dokumen_jenis_id_fkey" FOREIGN KEY ("jenis_id") REFERENCES "jenis_dokumen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
