import { Component } from '@angular/core';
import { CatalogService } from '@shared/catalog.service';
@Component({ selector: 'app-favorites', templateUrl: './favorites.component.html' })
export class FavoritesComponent { constructor(public readonly catalog: CatalogService) {} }
