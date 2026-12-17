import { Course, CourseSummary } from './course.model';
export function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return Number.isSafeInteger(c['id']) && Number(c['id']) > 0 &&
    ['title','category','level','description','objective'].every(key => typeof c[key] === 'string') &&
    typeof c['minutes'] === 'number' && c['minutes'] >= 0 && Array.isArray(c['lessons']) &&
    c['lessons'].every((lesson: unknown) => !!lesson && typeof lesson === 'object' &&
      ['title','body','example','activity'].every(key => typeof (lesson as Record<string, unknown>)[key] === 'string'));
}
export function copyCourse(course: Course): Course {
  return { ...course, lessons: course.lessons.map(lesson => ({ ...lesson })) };
}

export function isCourseSummary(value: unknown): value is CourseSummary {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return Number.isSafeInteger(c['id']) && Number(c['id']) > 0 &&
    ['title','category','level','description'].every(key => typeof c[key] === 'string') &&
    typeof c['minutes'] === 'number' && c['minutes'] >= 0 &&
    Number.isSafeInteger(c['lessonCount']) && Number(c['lessonCount']) >= 0;
}
