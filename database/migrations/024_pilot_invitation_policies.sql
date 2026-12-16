-- For existing private-schema installations as well as the standalone PostgreSQL build.
DO $$
DECLARE application_schema NAME := current_schema();
BEGIN
  EXECUTE format(
    'ALTER FUNCTION %I.makers_role() SET search_path TO pg_catalog, %I, pg_temp',
    application_schema, application_schema
  );
END $$;

REVOKE ALL ON pilot_invitation_redemptions FROM PUBLIC;
ALTER TABLE pilot_invitation_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pilot_invitation_redemptions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS invitation_redeem ON pilot_invitation_redemptions;
CREATE POLICY invitation_redeem ON pilot_invitation_redemptions FOR INSERT
  WITH CHECK (makers_role() IN ('teacher_applicant','guardian_applicant'));
