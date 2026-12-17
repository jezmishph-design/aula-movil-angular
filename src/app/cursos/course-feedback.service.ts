import { Injectable } from '@angular/core';
import { EventData, View } from '@nativescript/core';
import { Toasty } from '@triniwiz/nativescript-toasty';
import { CatalogService } from '@shared/catalog.service';

@Injectable({ providedIn: 'root' })
export class CourseFeedbackService {
  private readonly animating = new WeakSet<View>();
  constructor(private readonly catalog: CatalogService) {}
  notify(text: string): void { new Toasty({ text }).show(); }
  toggleFavorite(id: number, event?: unknown): void {
    this.catalog.toggleFavorite(id);
    this.notify(this.catalog.isFavorite(id) ? 'Curso guardado en favoritos' : 'Curso eliminado de favoritos');
    const view = (event as EventData | undefined)?.object;
    if (!(view instanceof View) || this.animating.has(view)) return;
    this.animating.add(view);
    // Giro de 1 s y pulso de 0.5 s: ampliar y volver al tamaño original.
    // La vista se restablece aunque se cancele al salir de pantalla.
    void view.animate({ rotate: 360, duration: 1000 }).then(() => {
      view.rotate = 0;
      return view.animate({ scale: { x: 1.2, y: 1.2 }, duration: 250 });
    }).then(() => view.animate({ scale: { x: 1, y: 1 }, duration: 250 })).catch(() => {}).finally(() => {
      view.rotate = 0;
      view.scaleX = 1;
      view.scaleY = 1;
      this.animating.delete(view);
    });
  }
}
