ALTER TABLE educator_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE educator_applications FORCE ROW LEVEL SECURITY;
ALTER TABLE educator_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE educator_documents FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS educator_application_read ON educator_applications;
CREATE POLICY educator_application_read ON educator_applications FOR SELECT USING(
 user_id=(SELECT current_setting('makers.user_id',true)) OR
 (SELECT makers_role()) IN ('verification_officer','platform_admin')
);
DROP POLICY IF EXISTS educator_application_insert ON educator_applications;
CREATE POLICY educator_application_insert ON educator_applications FOR INSERT WITH CHECK(
 user_id=(SELECT current_setting('makers.user_id',true)) AND (SELECT makers_role())='teacher_applicant'
 AND status='pending' AND revision=1 AND reviewed_by IS NULL AND reviewed_at IS NULL AND decision_method IS NULL
);
DROP POLICY IF EXISTS educator_application_review ON educator_applications;
CREATE POLICY educator_application_review ON educator_applications FOR UPDATE USING(
 (SELECT makers_role()) IN ('verification_officer','platform_admin') AND user_id<>(SELECT current_setting('makers.user_id',true))
) WITH CHECK(
 (SELECT makers_role()) IN ('verification_officer','platform_admin') AND reviewed_by=(SELECT current_setting('makers.user_id',true))
 AND user_id<>(SELECT current_setting('makers.user_id',true))
);
DROP POLICY IF EXISTS educator_document_owner ON educator_documents;
CREATE POLICY educator_document_owner ON educator_documents USING(
 user_id=(SELECT current_setting('makers.user_id',true)) AND (SELECT makers_role()) IN ('teacher','teacher_applicant')
) WITH CHECK(
 user_id=(SELECT current_setting('makers.user_id',true)) AND (SELECT makers_role()) IN ('teacher','teacher_applicant')
);
