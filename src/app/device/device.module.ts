import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule, NativeScriptRouterModule } from '@nativescript/angular';
import { GoogleMapsModule } from '@nativescript/google-maps/angular';
import { DeviceComponent } from './device.component';
@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, GoogleMapsModule,
    NativeScriptRouterModule.forChild([{ path: '', component: DeviceComponent }])],
  declarations: [DeviceComponent], schemas: [NO_ERRORS_SCHEMA]
})
export class DeviceModule {}
