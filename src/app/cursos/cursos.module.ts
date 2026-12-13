import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { CursosRoutingModule } from './cursos-routing.module';
import { CourseListComponent } from './course-list.component';
import { CourseDetailComponent } from './course-detail.component';
import { FavoritesComponent } from './favorites.component';
@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, CursosRoutingModule],
  declarations: [CourseListComponent, CourseDetailComponent, FavoritesComponent],
  schemas: [NO_ERRORS_SCHEMA]
})
export class CursosModule {}
