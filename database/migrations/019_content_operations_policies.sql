ALTER TABLE educational_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE educational_reports FORCE ROW LEVEL SECURITY;
ALTER TABLE educational_report_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE educational_report_events FORCE ROW LEVEL SECURITY;
ALTER TABLE lesson_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_drafts FORCE ROW LEVEL SECURITY;
ALTER TABLE editorial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE editorial_events FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_flags FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_events FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS educational_reports_create ON educational_reports;
CREATE POLICY educational_reports_create ON educational_reports FOR INSERT WITH CHECK (
 current_setting('makers.user_id',true) <> '' AND makers_role() IN ('student','teacher','curriculum_specialist','platform_admin')
 AND status='open' AND severity='unrated' AND reviewer_id IS NULL AND resolution='' AND revision=1);
DROP POLICY IF EXISTS educational_reports_staff ON educational_reports;
CREATE POLICY educational_reports_staff ON educational_reports FOR ALL USING (makers_role() IN ('curriculum_specialist','platform_admin'))
 WITH CHECK (makers_role() IN ('curriculum_specialist','platform_admin'));
DROP POLICY IF EXISTS educational_history_staff ON educational_report_events;
CREATE POLICY educational_history_staff ON educational_report_events USING (makers_role() IN ('curriculum_specialist','platform_admin'))
 WITH CHECK (makers_role() IN ('curriculum_specialist','platform_admin') AND actor_id=current_setting('makers.user_id',true));
DROP POLICY IF EXISTS author_only ON lesson_drafts;
DROP POLICY IF EXISTS editorial_read ON lesson_drafts;
CREATE POLICY editorial_read ON lesson_drafts FOR SELECT USING (
 author_id=current_setting('makers.user_id',true) OR makers_role() IN ('curriculum_specialist','platform_admin') OR status='published');
DROP POLICY IF EXISTS editorial_create ON lesson_drafts;
CREATE POLICY editorial_create ON lesson_drafts FOR INSERT WITH CHECK (
 author_id=current_setting('makers.user_id',true) AND makers_role() IN ('teacher','curriculum_specialist','platform_admin') AND status='draft');
DROP POLICY IF EXISTS editorial_change ON lesson_drafts;
CREATE POLICY editorial_change ON lesson_drafts FOR UPDATE USING (
 author_id=current_setting('makers.user_id',true) OR makers_role() IN ('curriculum_specialist','platform_admin'))
 WITH CHECK (author_id=current_setting('makers.user_id',true) OR makers_role() IN ('curriculum_specialist','platform_admin'));
DROP POLICY IF EXISTS editorial_history_read ON editorial_events;
CREATE POLICY editorial_history_read ON editorial_events FOR SELECT USING (
 makers_role() IN ('curriculum_specialist','platform_admin') OR EXISTS (
 SELECT 1 FROM lesson_drafts d WHERE d.id=draft_id AND d.author_id=current_setting('makers.user_id',true)));
DROP POLICY IF EXISTS editorial_history_write ON editorial_events;
CREATE POLICY editorial_history_write ON editorial_events FOR INSERT WITH CHECK (
 actor_id=current_setting('makers.user_id',true) AND makers_role() IN ('teacher','curriculum_specialist','platform_admin'));
DROP POLICY IF EXISTS feature_read ON platform_feature_flags;
CREATE POLICY feature_read ON platform_feature_flags FOR SELECT USING (true);
DROP POLICY IF EXISTS feature_admin ON platform_feature_flags;
CREATE POLICY feature_admin ON platform_feature_flags FOR ALL USING (makers_role()='platform_admin') WITH CHECK (makers_role()='platform_admin');
DROP POLICY IF EXISTS feature_history_admin ON platform_feature_events;
CREATE POLICY feature_history_admin ON platform_feature_events USING (makers_role()='platform_admin')
 WITH CHECK (makers_role()='platform_admin' AND actor_id=current_setting('makers.user_id',true));
