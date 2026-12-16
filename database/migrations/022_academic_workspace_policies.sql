ALTER TABLE academic_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_periods FORCE ROW LEVEL SECURITY;
ALTER TABLE academic_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_enrollments FORCE ROW LEVEL SECURITY;
ALTER TABLE workspace_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_preferences FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS academic_period_read ON academic_periods;
CREATE POLICY academic_period_read ON academic_periods FOR SELECT USING (
 NULLIF(current_setting('makers.user_id',true),'') IS NOT NULL
);
DROP POLICY IF EXISTS academic_period_create ON academic_periods;
CREATE POLICY academic_period_create ON academic_periods FOR INSERT WITH CHECK (makers_role()='platform_admin');

DROP POLICY IF EXISTS academic_enrollment_read ON academic_enrollments;
CREATE POLICY academic_enrollment_read ON academic_enrollments FOR SELECT USING (
 user_id=current_setting('makers.user_id',true)
 OR EXISTS(
  SELECT 1 FROM safety_guardian_links link JOIN guardian_verifications verification ON verification.user_id=link.guardian_id
  WHERE link.student_id=academic_enrollments.user_id
   AND link.guardian_id=current_setting('makers.user_id',true)
   AND link.status='verified' AND verification.status='verified'
   AND link.expires_at>EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)*1000
   AND verification.expires_at>EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)*1000
 )
);
DROP POLICY IF EXISTS academic_enrollment_create ON academic_enrollments;
CREATE POLICY academic_enrollment_create ON academic_enrollments FOR INSERT
 WITH CHECK (user_id=current_setting('makers.user_id',true) AND makers_role()='student');

DROP POLICY IF EXISTS workspace_preferences_owner ON workspace_preferences;
CREATE POLICY workspace_preferences_owner ON workspace_preferences
 USING (user_id=current_setting('makers.user_id',true))
 WITH CHECK (user_id=current_setting('makers.user_id',true));
