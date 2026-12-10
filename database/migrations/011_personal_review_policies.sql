ALTER TABLE personal_review ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_review FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS personal_review_owner ON personal_review;
CREATE POLICY personal_review_owner ON personal_review
 USING(user_id=(SELECT current_setting('makers.user_id',true)))
 WITH CHECK(user_id=(SELECT current_setting('makers.user_id',true)));
