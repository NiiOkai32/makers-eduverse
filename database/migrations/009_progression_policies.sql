-- RLS complements API role, MFA, classroom and relationship checks.
ALTER TABLE learning_path_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_visits FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_evidence FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_diagnostic_uses ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_diagnostic_uses FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_class_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_class_plans FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_version_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_version_events FORCE ROW LEVEL SECURITY;
ALTER TABLE learning_path_active ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_active FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pathway_visits_owner ON learning_path_visits;
CREATE POLICY pathway_visits_owner ON learning_path_visits USING(user_id=(SELECT current_setting('makers.user_id',true))) WITH CHECK(user_id=(SELECT current_setting('makers.user_id',true)));
DROP POLICY IF EXISTS pathway_visits_support ON learning_path_visits;
CREATE POLICY pathway_visits_support ON learning_path_visits FOR SELECT USING(
 EXISTS(SELECT 1 FROM safety_enrolments e WHERE e.student_id=learning_path_visits.user_id AND e.teacher_id=(SELECT current_setting('makers.user_id',true)))
 OR EXISTS(SELECT 1 FROM safety_guardian_links l JOIN guardian_verifications v ON v.user_id=l.guardian_id WHERE l.student_id=learning_path_visits.user_id AND l.guardian_id=(SELECT current_setting('makers.user_id',true)) AND l.status='verified' AND v.status='verified' AND LEAST(l.expires_at,v.expires_at)>EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)*1000)
);
DROP POLICY IF EXISTS pathway_evidence_owner ON learning_path_evidence;
CREATE POLICY pathway_evidence_owner ON learning_path_evidence FOR SELECT USING(user_id=(SELECT current_setting('makers.user_id',true)));
DROP POLICY IF EXISTS pathway_evidence_support ON learning_path_evidence;
CREATE POLICY pathway_evidence_support ON learning_path_evidence FOR SELECT USING(
 EXISTS(SELECT 1 FROM safety_enrolments e WHERE e.student_id=learning_path_evidence.user_id AND e.teacher_id=(SELECT current_setting('makers.user_id',true)))
 OR EXISTS(SELECT 1 FROM safety_guardian_links l JOIN guardian_verifications v ON v.user_id=l.guardian_id WHERE l.student_id=learning_path_evidence.user_id AND l.guardian_id=(SELECT current_setting('makers.user_id',true)) AND l.status='verified' AND v.status='verified' AND LEAST(l.expires_at,v.expires_at)>EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)*1000)
);
DROP POLICY IF EXISTS pathway_evidence_insert ON learning_path_evidence;
CREATE POLICY pathway_evidence_insert ON learning_path_evidence FOR INSERT WITH CHECK(
 actor_id=(SELECT current_setting('makers.user_id',true)) AND (
  (kind='diagnostic' AND user_id=(SELECT current_setting('makers.user_id',true)))
  OR (kind IN ('competency','override') AND (SELECT makers_role())='teacher' AND EXISTS(SELECT 1 FROM safety_enrolments e WHERE e.student_id=learning_path_evidence.user_id AND e.teacher_id=(SELECT current_setting('makers.user_id',true))))
 )
);
DROP POLICY IF EXISTS pathway_diagnostic_owner ON learning_path_diagnostic_uses;
CREATE POLICY pathway_diagnostic_owner ON learning_path_diagnostic_uses USING(user_id=(SELECT current_setting('makers.user_id',true))) WITH CHECK(user_id=(SELECT current_setting('makers.user_id',true)));
DROP POLICY IF EXISTS pathway_plan_teacher ON learning_path_class_plans;
CREATE POLICY pathway_plan_teacher ON learning_path_class_plans USING(
 EXISTS(SELECT 1 FROM safety_classrooms c WHERE c.id=learning_path_class_plans.classroom_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true)))
) WITH CHECK(
 (SELECT makers_role())='teacher' AND EXISTS(SELECT 1 FROM safety_classrooms c WHERE c.id=learning_path_class_plans.classroom_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true)))
);
DROP POLICY IF EXISTS pathway_plan_learner ON learning_path_class_plans;
CREATE POLICY pathway_plan_learner ON learning_path_class_plans FOR SELECT USING(
 EXISTS(SELECT 1 FROM safety_enrolments e WHERE e.classroom_id=learning_path_class_plans.classroom_id AND e.student_id=(SELECT current_setting('makers.user_id',true)))
);
DROP POLICY IF EXISTS pathway_versions_public ON learning_path_versions;
CREATE POLICY pathway_versions_public ON learning_path_versions FOR SELECT USING(status='published');
DROP POLICY IF EXISTS pathway_versions_staff ON learning_path_versions;
CREATE POLICY pathway_versions_staff ON learning_path_versions USING((SELECT makers_role()) IN ('platform_admin','curriculum_specialist')) WITH CHECK((SELECT makers_role()) IN ('platform_admin','curriculum_specialist'));
DROP POLICY IF EXISTS pathway_events_staff ON learning_path_version_events;
CREATE POLICY pathway_events_staff ON learning_path_version_events USING((SELECT makers_role()) IN ('platform_admin','curriculum_specialist')) WITH CHECK((SELECT makers_role()) IN ('platform_admin','curriculum_specialist'));
DROP POLICY IF EXISTS pathway_active_public ON learning_path_active;
CREATE POLICY pathway_active_public ON learning_path_active FOR SELECT USING(true);
DROP POLICY IF EXISTS pathway_active_staff ON learning_path_active;
CREATE POLICY pathway_active_staff ON learning_path_active USING((SELECT makers_role()) IN ('platform_admin','curriculum_specialist')) WITH CHECK((SELECT makers_role()) IN ('platform_admin','curriculum_specialist'));
