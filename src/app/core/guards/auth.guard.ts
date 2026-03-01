import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs/operators';
import { AppState } from '../store/app.reducer';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private store: Store<AppState>, private router: Router) {}

  canActivate() {
    return this.store.select(s => s.auth.isAuthenticated).pipe(
      take(1),
      map(auth => {
        if (!auth) {
          this.router.navigate(['/title']);
          return false;
        }
        return true;
      }),
    );
  }
}
