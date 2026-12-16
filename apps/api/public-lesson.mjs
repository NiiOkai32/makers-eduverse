import {publicLesson} from '../../packages/learning/content.mjs';
import {lessonStudyGuide} from '../../packages/learning/study-guide.mjs';
import {sourceReference} from '../../packages/learning/source-reference.mjs';

export function snapshotLesson(lesson,documents){
 return {...publicLesson(lesson),studyGuide:lessonStudyGuide(lesson),curriculumSource:sourceReference(lesson,documents)};
}
