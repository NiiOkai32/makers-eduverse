ALTER TABLE teaching_assignment_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_assignment_details FORCE ROW LEVEL SECURITY;
ALTER TABLE teaching_writing_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_writing_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE teaching_practice_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_practice_results FORCE ROW LEVEL SECURITY;
ALTER TABLE teaching_curriculum_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_curriculum_reviews FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS teaching_assignment_read ON teaching_assignment_details;
CREATE POLICY teaching_assignment_read ON teaching_assignment_details FOR SELECT USING(
 EXISTS(SELECT 1 FROM safety_assignments a WHERE a.id=assignment_id)
);
DROP POLICY IF EXISTS teaching_assignment_create ON teaching_assignment_details;
CREATE POLICY teaching_assignment_create ON teaching_assignment_details FOR INSERT WITH CHECK(
 (SELECT makers_role())='teacher' AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id
  WHERE a.id=assignment_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true))
 )
);

DROP POLICY IF EXISTS teaching_writing_read ON teaching_writing_versions;
CREATE POLICY teaching_writing_read ON teaching_writing_versions FOR SELECT USING(
 student_id=(SELECT current_setting('makers.user_id',true)) OR (
 (SELECT makers_role())='teacher' AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id
  JOIN safety_enrolments e ON e.classroom_id=a.classroom_id AND e.student_id=teaching_writing_versions.student_id
  WHERE a.id=assignment_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true))
 ))
);
DROP POLICY IF EXISTS teaching_writing_create ON teaching_writing_versions;
CREATE POLICY teaching_writing_create ON teaching_writing_versions FOR INSERT WITH CHECK(
 (SELECT makers_role())='student' AND student_id=(SELECT current_setting('makers.user_id',true))
 AND feedback_cipher IS NULL AND reviewer_id IS NULL AND reviewed_at IS NULL AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_enrolments e ON e.classroom_id=a.classroom_id
  JOIN teaching_assignment_details d ON d.assignment_id=a.id
  WHERE a.id=teaching_writing_versions.assignment_id AND e.student_id=teaching_writing_versions.student_id AND d.kind='writing'
 )
);
DROP POLICY IF EXISTS teaching_writing_review ON teaching_writing_versions;
CREATE POLICY teaching_writing_review ON teaching_writing_versions FOR UPDATE USING(
 (SELECT makers_role())='teacher' AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id
  JOIN safety_enrolments e ON e.classroom_id=a.classroom_id AND e.student_id=teaching_writing_versions.student_id
  WHERE a.id=assignment_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true))
 )
) WITH CHECK(
 reviewer_id=(SELECT current_setting('makers.user_id',true)) AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id
  JOIN safety_enrolments e ON e.classroom_id=a.classroom_id AND e.student_id=teaching_writing_versions.student_id
  WHERE a.id=assignment_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true))
 )
);

DROP POLICY IF EXISTS teaching_practice_read ON teaching_practice_results;
CREATE POLICY teaching_practice_read ON teaching_practice_results FOR SELECT USING(
 student_id=(SELECT current_setting('makers.user_id',true)) OR (
 (SELECT makers_role())='teacher' AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id
  JOIN safety_enrolments e ON e.classroom_id=a.classroom_id AND e.student_id=teaching_practice_results.student_id
  WHERE a.id=assignment_id AND c.teacher_id=(SELECT current_setting('makers.user_id',true))
 ))
);
DROP POLICY IF EXISTS teaching_practice_student ON teaching_practice_results;
CREATE POLICY teaching_practice_student ON teaching_practice_results FOR ALL USING(
 student_id=(SELECT current_setting('makers.user_id',true)) AND (SELECT makers_role())='student'
) WITH CHECK(
 student_id=(SELECT current_setting('makers.user_id',true)) AND (SELECT makers_role())='student'
 AND EXISTS(
  SELECT 1 FROM safety_assignments a JOIN safety_enrolments e ON e.classroom_id=a.classroom_id
  JOIN teaching_assignment_details d ON d.assignment_id=a.id
  WHERE a.id=teaching_practice_results.assignment_id AND e.student_id=teaching_practice_results.student_id AND d.kind='practice'
 )
);

DROP POLICY IF EXISTS teaching_curriculum_read ON teaching_curriculum_reviews;
CREATE POLICY teaching_curriculum_read ON teaching_curriculum_reviews FOR SELECT USING(
 actor_id=(SELECT current_setting('makers.user_id',true)) OR (SELECT makers_role()) IN ('platform_admin','curriculum_specialist')
);
DROP POLICY IF EXISTS teaching_curriculum_create ON teaching_curriculum_reviews;
CREATE POLICY teaching_curriculum_create ON teaching_curriculum_reviews FOR INSERT WITH CHECK(
 actor_id=(SELECT current_setting('makers.user_id',true)) AND (
 ((SELECT makers_role()) IN ('teacher','platform_admin','curriculum_specialist') AND status='open' AND kind<>'verified')
 OR ((SELECT makers_role()) IN ('platform_admin','curriculum_specialist') AND status='verified' AND kind='verified')
 )
);
DROP POLICY IF EXISTS teaching_curriculum_resolve ON teaching_curriculum_reviews;
CREATE POLICY teaching_curriculum_resolve ON teaching_curriculum_reviews FOR UPDATE USING(
 (SELECT makers_role()) IN ('platform_admin','curriculum_specialist') AND status='open'
) WITH CHECK((SELECT makers_role()) IN ('platform_admin','curriculum_specialist') AND status='resolved');
