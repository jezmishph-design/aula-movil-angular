export interface Course {
  readonly id: number;
  readonly title: string;
  readonly category: string;
  readonly level: string;
  readonly minutes: number;
  readonly description: string;
  readonly lessons: readonly string[];
}
export interface CatalogStorage {
  read(): string | null;
  write(value: string): void;
}
