import { NgModule } from '@angular/core';
import { Routes } from '@angular/router';
import { NativeScriptRouterModule } from '@nativescript/angular';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
const routes: Routes = [
  { path: '', component: CourseListComponent, pathMatch: 'full' },
  { path: 'favoritos', component: FavoritesComponent },
  { path: ':id', component: CourseDetailComponent }
];
@NgModule({ imports: [NativeScriptRouterModule.forChild(routes)], exports: [NativeScriptRouterModule] })
export class CursosRoutingModule {}
