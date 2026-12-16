ALTER TABLE personal_review ADD COLUMN IF NOT EXISTS origin TEXT NOT NULL DEFAULT 'missed' CHECK(origin IN ('missed','reinforcement'));
ALTER TABLE personal_review DROP CONSTRAINT IF EXISTS personal_review_mistakes_check;
ALTER TABLE personal_review ADD CONSTRAINT personal_review_mistakes_check CHECK(mistakes BETWEEN 0 AND 1000000);
