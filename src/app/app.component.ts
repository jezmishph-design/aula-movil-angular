import { FirebaseNotificationsService } from './device/firebase-notifications.service'
import { Component, OnInit, OnDestroy } from '@angular/core'
import { NavigationEnd, Router } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import {
  DrawerTransitionBase,
  RadSideDrawer,
  SlideInOnTopTransition,
} from 'nativescript-ui-sidedrawer'
import { filter, takeUntil } from 'rxjs/operators'
import { Subject } from 'rxjs'
import { Application } from '@nativescript/core'

@Component({
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly destroyed$ = new Subject<void>()
  private _activatedUrl: string
  private _sideDrawerTransition: DrawerTransitionBase

  constructor(private router: Router, private routerExtensions: RouterExtensions, private notifications: FirebaseNotificationsService) {
    // Use the component constructor to inject services.
  }

  ngOnInit(): void {
    void this.notifications.start()
    this._activatedUrl = '/home'
    this._sideDrawerTransition = new SlideInOnTopTransition()

    this.router.events
      .pipe(filter((event: any) => event instanceof NavigationEnd), takeUntil(this.destroyed$))
      .subscribe((event: NavigationEnd) => (this._activatedUrl = event.urlAfterRedirects))
  }

  ngOnDestroy(): void { this.destroyed$.next(); this.destroyed$.complete() }

  get sideDrawerTransition(): DrawerTransitionBase {
    return this._sideDrawerTransition
  }

  isComponentSelected(url: string): boolean {
    return url === '/cursos'
      ? this._activatedUrl === url || /^\/cursos\/\d+$/.test(this._activatedUrl)
      : this._activatedUrl === url
  }

  onNavItemTap(navItemRoute: string): void {
    this.routerExtensions.navigate([navItemRoute], {
      transition: {
        name: 'fade',
      },
    })

    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.closeDrawer()
  }
}
