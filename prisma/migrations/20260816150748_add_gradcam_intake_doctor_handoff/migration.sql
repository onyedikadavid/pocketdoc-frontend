-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "intakeSummary" JSONB,
ADD COLUMN     "scanId" TEXT;

-- AlterTable
ALTER TABLE "DoctorProfile" ADD COLUMN     "licenseDocUrl" TEXT;

-- AlterTable
ALTER TABLE "Scan" ADD COLUMN     "heatmapImage" TEXT,
ADD COLUMN     "insights" JSONB;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
