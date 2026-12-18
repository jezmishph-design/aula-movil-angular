import { Injectable } from '@angular/core';
import { ImageSource } from '@nativescript/core';
import { isAvailable, requestCameraPermissions, takePicture } from '@nativescript/camera';
import { shareImage, shareText } from '@nativescript/social-share';
@Injectable({ providedIn: 'root' })
export class DeviceMediaService {
  async capture(): Promise<ImageSource | undefined> {
    if (!isAvailable()) throw new Error('Este dispositivo no tiene una cámara disponible.');
    await requestCameraPermissions();
    const asset = await takePicture({ width: 1000, height: 1000, keepAspectRatio: true, saveToGallery: false });
    return asset ? ImageSource.fromAsset(asset) : undefined;
  }
  text(text: string): void { shareText(text, 'Mi recomendación · Aula Móvil'); }
  image(image: ImageSource): void { shareImage(image, { caption: 'Mi aprendizaje con Aula Móvil', subject: 'Aula Móvil', fileFormat: 'jpg' }); }
  async cover(): Promise<void> { this.image(await ImageSource.fromFile('~/assets/share-card.png')); }
}
