import { Application, isAndroid } from '@nativescript/core';
export function nativeMetadata(name: string): string {
  if (!isAndroid) return '';
  try {
    const context = Application.android.context;
    return String(context.getPackageManager().getApplicationInfo(context.getPackageName(), 128).metaData?.get(name) ?? '');
  } catch { return ''; }
}
export function nativeSmokeMode(): boolean { return nativeMetadata('org.aulamovil.smoke_test') === 'true'; }
