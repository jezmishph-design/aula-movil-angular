import { ApplicationSettings } from '@nativescript/core';
import { CatalogStorage } from '@shared/course.model';
export function nativeStorageFactory(): CatalogStorage {
  return {
    read: () => ApplicationSettings.getString('aula-favorites', '[]'),
    write: value => ApplicationSettings.setString('aula-favorites', value)
  };
}

import { KeyValueStorage } from '@shared/settings.service';
export function nativeSettingsFactory(): KeyValueStorage {
  return {
    get: key => ApplicationSettings.hasKey(key) ? ApplicationSettings.getString(key) : null,
    set: (key, value) => ApplicationSettings.setString(key, value)
  };
}
