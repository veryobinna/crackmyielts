-- AlterTable
ALTER TABLE "WritingSubmission" ALTER COLUMN "score" DROP NOT NULL,
ALTER COLUMN "correctedText" DROP NOT NULL,
ALTER COLUMN "highlights" DROP NOT NULL,
ALTER COLUMN "feedback" DROP NOT NULL;
