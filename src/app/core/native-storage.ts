import { ApplicationSettings } from '@nativescript/core';
import { CatalogStorage } from '@shared/course.model';
export function nativeStorageFactory(): CatalogStorage {
  return {
    read: () => ApplicationSettings.getString('aula-favorites', '[]'),
    write: value => ApplicationSettings.setString('aula-favorites', value)
  };
}
