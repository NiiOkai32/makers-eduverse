-- Use a dedicated non-superuser without BYPASSRLS. Never expose DB credentials to a browser.
DO $$ DECLARE t TEXT; BEGIN
 FOREACH t IN ARRAY ARRAY['attempts','bookmarks','plans'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',t);
 IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE tablename=t AND policyname='owner_only') THEN
 EXECUTE format('CREATE POLICY owner_only ON %I USING (user_id = current_setting(''makers.user_id'',true)) WITH CHECK (user_id = current_setting(''makers.user_id'',true))',t);
 END IF;
 END LOOP;
END $$;
ALTER TABLE lesson_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_drafts FORCE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE tablename='lesson_drafts' AND policyname='author_only') THEN CREATE POLICY author_only ON lesson_drafts USING(author_id=current_setting('makers.user_id',true)) WITH CHECK(author_id=current_setting('makers.user_id',true)); END IF; END $$;
-- Institutional tables are deny-by-default until school-scoped endpoints and policies are implemented.
DO $$ DECLARE t TEXT; BEGIN FOREACH t IN ARRAY ARRAY['schools','school_memberships','academic_years','classrooms','enrolments','guardian_links','assessments','assignments','ai_usage'] LOOP EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t); EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',t); END LOOP; END $$;
