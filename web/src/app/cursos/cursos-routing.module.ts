import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
const routes: Routes = [
  { path: '', component: CourseListComponent, pathMatch: 'full' },
  { path: 'favoritos', component: FavoritesComponent },
  { path: ':id', component: CourseDetailComponent }
];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class CursosRoutingModule {}
