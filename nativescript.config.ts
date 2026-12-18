import type { NativeScriptConfig } from '@nativescript/core';
export default {
  id: process.env['AULA_ANDROID_SMOKE'] === '1' ? 'org.aulamovil.catalogo.smoke' : 'org.aulamovil.catalogo',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: { v8Flags: '--expose_gc', markingMode: 'none' }
} as NativeScriptConfig;
