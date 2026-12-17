import { weeks } from '../src/data/courseData.mjs';
import { writeFile } from 'node:fs/promises';
export const catalog = weeks.map(week => ({
  id: week.id, label: week.label, stage: week.stage, title: week.title, summary: week.summary,
  output: week.output, mindset: week.mindset, goals: week.goals,
  lessons: week.lessons.map(lesson => Object.fromEntries(['id', 'label', 'type', 'title', 'duration', 'jdKeywords', 'roleCoverage'].map(key => [key, lesson[key]]))),
}));
if (process.argv.includes('--write')) await writeFile(new URL('../src/data/courseCatalog.mjs', import.meta.url), '// 公开课程目录。正文仅由开放版本或授权接口提供。运行 npm run sync:catalog 更新。\nexport const weeks = ' + JSON.stringify(catalog, null, 2) + ';\n');
