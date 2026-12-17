import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
export class InvalidApiResponse extends Error {}
export class InsecureWriteError extends Error {}
export function apiErrorMessage(error: unknown): string {
  if (error instanceof InsecureWriteError) return 'Usa HTTPS para enviar la clave fuera de tu computadora.';
  if (error instanceof TimeoutError) return 'El catálogo tardó demasiado. Intenta de nuevo.';
  if (error instanceof InvalidApiResponse) return 'La API devolvió una respuesta inválida. Revisa la dirección en Settings.';
  if (error instanceof HttpErrorResponse) {
    if (error.status >= 200 && error.status < 300) return 'La API devolvió una respuesta inválida. Revisa la dirección en Settings.';
    if (error.status === 0) return 'No se pudo conectar al catálogo. Inicia la API y revisa la dirección en Settings.';
    if (error.status === 404) return 'Este curso no existe en el catálogo.';
    if (error.status === 401 || error.status === 403) return 'Para crear talleres por ngrok necesitas una clave válida. Configúrala en Settings.';
    if (error.status === 409) return 'El catálogo alcanzó el límite de talleres de demostración.';
    if (error.status === 429) return 'Se hicieron demasiadas solicitudes. Espera un minuto y vuelve a intentar.';
    if (error.status === 400) return 'La solicitud no es válida. Revisa los datos e intenta de nuevo.';
    if (error.status >= 500) return 'El servidor no pudo completar la operación. Intenta de nuevo más tarde.';
  }
  return 'No se pudo completar la operación. Intenta de nuevo.';
}
export function isConnectionError(error: unknown): boolean {
  return error instanceof TimeoutError || error instanceof HttpErrorResponse && error.status === 0;
}
