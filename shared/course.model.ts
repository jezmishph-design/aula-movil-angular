export interface CourseLesson {
  readonly title: string;
  readonly body: string;
  readonly example: string;
  readonly activity: string;
}
export interface Course {
  readonly id: number;
  readonly title: string;
  category: string;
  readonly level: string;
  /** Tiempo orientativo de lectura y práctica; no representa progreso registrado. */
  readonly minutes: number;
  readonly description: string;
  readonly objective: string;
  readonly lessons: readonly CourseLesson[];
}
export interface CatalogStorage {
  read(): string | null;
  write(value: string): void;
}

export interface CourseSummary {
  readonly id: number;
  readonly title: string;
  category: string;
  readonly level: string;
  readonly minutes: number;
  readonly description: string;
  readonly lessonCount: number;
}
export interface FavoriteResult { readonly ok: boolean; readonly persisted: boolean; readonly message: string; }
