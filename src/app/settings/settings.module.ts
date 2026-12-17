import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular'

import { SettingsRoutingModule } from './settings-routing.module'
import { ProfileComponent } from './profile.component'
import { SettingsComponent } from './settings.component'

@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, SettingsRoutingModule],
  declarations: [SettingsComponent, ProfileComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class SettingsModule {}
