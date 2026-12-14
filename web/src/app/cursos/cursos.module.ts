import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LearningNoteDirective } from '@shared/learning-note.directive';
import { CursosRoutingModule } from './cursos-routing.module';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
@NgModule({ imports: [CommonModule, FormsModule, LearningNoteDirective, CursosRoutingModule], declarations: [CourseListComponent, CourseDetailComponent, FavoritesComponent] })
export class CursosModule {}
