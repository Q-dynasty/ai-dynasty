import { weeks } from '../data/courseData.mjs';
import { weekGuides } from '../data/learningContent.mjs';
export { weeks };
export const membersOnly = false;
export function getLocalBundle(weekId) { return { week: weeks.find(week => week.id === weekId), guide: weekGuides[weekId] }; }
