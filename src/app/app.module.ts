import { APP_INITIALIZER, NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptModule, NativeScriptHttpClientModule } from '@nativescript/angular'
import { NativeScriptUISideDrawerModule } from 'nativescript-ui-sidedrawer/angular'

import { AppRoutingModule } from './app-routing.module'
import { AppComponent } from './app.component'
import { CATALOG_STORAGE } from '@shared/catalog.service'
import { StoreModule } from '@ngrx/store'
import { initializeReading, ReadingPersistenceService } from '@shared/reading-persistence.service';
import { readingReducer } from '@shared/reading.store'
import { API_CONFIG } from '@shared/api.config'
import { APP_SETTINGS, DEFAULT_API_URL } from '@shared/settings.service'
import { nativeSettingsFactory, nativeStorageFactory } from './core/native-storage'

@NgModule({
  bootstrap: [AppComponent],
  providers: [{ provide: APP_INITIALIZER, useFactory: initializeReading, deps: [ReadingPersistenceService], multi: true },
    { provide: CATALOG_STORAGE, useFactory: nativeStorageFactory },
    { provide: APP_SETTINGS, useFactory: nativeSettingsFactory },
    { provide: DEFAULT_API_URL, useValue: API_CONFIG.androidEmulatorBaseUrl }],
  imports: [AppRoutingModule, NativeScriptModule, NativeScriptHttpClientModule, NativeScriptUISideDrawerModule,
    StoreModule.forRoot({ reading: readingReducer })],
  declarations: [AppComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class AppModule {}
