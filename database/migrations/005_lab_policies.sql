ALTER TABLE lab_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_observations FORCE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE tablename='lab_observations' AND policyname='lab_owner_only') THEN
 CREATE POLICY lab_owner_only ON lab_observations USING(user_id=current_setting('makers.user_id',true)) WITH CHECK(user_id=current_setting('makers.user_id',true));
END IF; END $$;
