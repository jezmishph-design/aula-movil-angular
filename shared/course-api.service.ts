import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map, Observable, timeout } from 'rxjs';
import { Course } from './course.model';
import { isCourse } from './course.validation';
import { SettingsService } from './settings.service';
export interface CourseSearchResult { items: Course[]; total: number; query: string; }
@Injectable({ providedIn: 'root' })
export class CourseApiService {
  private readonly headers = new HttpHeaders({ 'ngrok-skip-browser-warning': 'true' });
  constructor(private readonly http: HttpClient, private readonly settings: SettingsService) {}
  search(query: string): Observable<CourseSearchResult> {
    return this.http.get<unknown>(this.settings.apiBaseUrl + '/api/courses', {
      params: new HttpParams().set('q', query.trim()), headers: this.headers
    }).pipe(timeout(10000), map(value => {
      const result = value as CourseSearchResult;
      if (!result || !Array.isArray(result.items) || !result.items.every(isCourse) || !Number.isSafeInteger(result.total) || result.total < 0 || typeof result.query !== 'string') {
        throw new Error('Respuesta de catálogo inválida');
      }
      return result;
    }));
  }
  addPractice(): Observable<Course> {
    return this.http.post<unknown>(this.settings.apiBaseUrl + '/api/courses/practice', {}, { headers: this.headers })
      .pipe(timeout(10000), map(value => { if (!isCourse(value)) throw new Error('Taller inválido'); return value; }));
  }
}
