-- AlterTable
ALTER TABLE "Doctor" ADD COLUMN     "isVerified" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "deactivatedAt" TIMESTAMP(3),
ADD COLUMN     "emergencyToken" TEXT;

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "DoctorPatient_patientId_idx" ON "DoctorPatient"("patientId");

-- CreateIndex
CREATE INDEX "MedicalReport_patientId_idx" ON "MedicalReport"("patientId");

-- CreateIndex
CREATE INDEX "Medication_patientId_status_startDate_idx" ON "Medication"("patientId", "status", "startDate");

-- CreateIndex
CREATE INDEX "Medication_doctorId_status_startDate_idx" ON "Medication"("doctorId", "status", "startDate");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_emergencyToken_key" ON "Patient"("emergencyToken");

-- CreateIndex
CREATE INDEX "Prescription_patientId_idx" ON "Prescription"("patientId");

-- CreateIndex
CREATE INDEX "Prescription_doctorId_idx" ON "Prescription"("doctorId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

