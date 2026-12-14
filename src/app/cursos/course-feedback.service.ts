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
    // La vista se restablece aunque se cancele la animación al salir de pantalla.
    void view.animate({ rotate: 360, duration: 400 }).catch(() => {}).finally(() => {
      view.rotate = 0;
      this.animating.delete(view);
    });
  }
}
