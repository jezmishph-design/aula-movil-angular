import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule, registerElement } from '@nativescript/angular';
import { FormsModule } from '@angular/forms';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';
import { LearningNoteDirective } from '@shared/learning-note.directive';
import { CursosRoutingModule } from './cursos-routing.module';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
registerElement('PullToRefresh', () => PullToRefresh);
@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, FormsModule, LearningNoteDirective, CursosRoutingModule],
  declarations: [CourseListComponent, CourseDetailComponent, FavoritesComponent],
  schemas: [NO_ERRORS_SCHEMA]
})
export class CursosModule {}
