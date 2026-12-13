import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CursosRoutingModule } from './cursos-routing.module';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
@NgModule({ imports: [CommonModule, FormsModule, CursosRoutingModule], declarations: [CourseListComponent, CourseDetailComponent, FavoritesComponent] })
export class CursosModule {}
