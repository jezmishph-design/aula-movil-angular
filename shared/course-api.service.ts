import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map, Observable, throwError, timeout } from 'rxjs';
import { Course, CourseSummary } from './course.model';
import { isCourse, isCourseSummary } from './course.validation';
import { InsecureWriteError, InvalidApiResponse } from './api-error';
import { normalizeApiUrl, SettingsService } from './settings.service';
export interface CourseSearchResult { items: CourseSummary[]; total: number; query: string; page: number; pageSize: number; }
@Injectable({ providedIn: 'root' })
export class CourseApiService {
  private readonly headers = new HttpHeaders({ 'ngrok-skip-browser-warning': 'true' });
  constructor(private readonly http: HttpClient, private readonly settings: SettingsService) {}
  search(query: string, page = 1): Observable<CourseSearchResult> {
    return this.http.get<unknown>(this.settings.apiBaseUrl + '/api/courses', {
      params: new HttpParams().set('q', query.trim()).set('page', page).set('pageSize', 12), headers: this.headers
    }).pipe(timeout(10000), map(value => {
      const r = value as CourseSearchResult;
      if (!r || !Array.isArray(r.items) || !r.items.every(isCourseSummary) || !Number.isSafeInteger(r.total) || r.total < 0 || typeof r.query !== 'string' || !Number.isSafeInteger(r.page) || r.page < 1 || !Number.isSafeInteger(r.pageSize) || r.pageSize < 1 || r.pageSize > 50 || r.items.length > r.pageSize || r.total < r.items.length) throw new InvalidApiResponse();
      return r;
    }));
  }
  detail(id: number): Observable<Course> {
    return this.http.get<unknown>(this.settings.apiBaseUrl + '/api/courses/' + id, { headers: this.headers })
      .pipe(timeout(10000), map(value => { if (!isCourse(value) || value.id !== id) throw new InvalidApiResponse(); return value; }));
  }
  health(baseUrl = this.settings.apiBaseUrl): Observable<boolean> {
    const url = normalizeApiUrl(baseUrl);
    if (!url) throw new InvalidApiResponse();
    return this.http.get<unknown>(url + '/api/health', { headers: this.headers }).pipe(timeout(10000), map(value => {
      const health = value as { ok?: boolean; database?: string };
      if (!health || health.ok !== true || health.database !== 'SQLite') throw new InvalidApiResponse();
      return true;
    }));
  }
  addPractice(): Observable<Course> {
    const token = this.settings.writeToken;
    if (token && !this.settings.apiBaseUrl.startsWith('https://') && !/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(?::[0-9]+)?$/.test(this.settings.apiBaseUrl)) return throwError(() => new InsecureWriteError());
    const headers = token ? this.headers.set('Authorization', 'Bearer ' + token) : this.headers;
    return this.http.post<unknown>(this.settings.apiBaseUrl + '/api/courses/practice', {}, { headers })
      .pipe(timeout(10000), map(value => { if (!isCourse(value)) throw new InvalidApiResponse(); return value; }));
  }
}
