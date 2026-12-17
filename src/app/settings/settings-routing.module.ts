import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'

import { ProfileComponent } from './profile.component'
import { SettingsComponent } from './settings.component'

const routes: Routes = [
  { path: 'perfil', component: ProfileComponent },
  { path: '', component: SettingsComponent }
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class SettingsRoutingModule {}
