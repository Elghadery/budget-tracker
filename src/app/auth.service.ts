import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, switchMap, tap, throwError } from 'rxjs';
import { API, User } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  user = signal<User | null>(JSON.parse(localStorage.getItem('user') || 'null'));

  register(u: { name: string; email: string; password: string }) {
    return this.http.get<User[]>(`${API}/users?email=${encodeURIComponent(u.email)}`).pipe(
      switchMap(r => r.length ? throwError(() => new Error('Email already registered')) : this.http.post<User>(`${API}/users`, u)),
      tap(x => this.set(x)));
  }
  login(email: string, password: string) {
    return this.http.get<User[]>(`${API}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`).pipe(
      map(r => { if (!r.length) throw new Error('Invalid email or password'); return r[0]; }),
      tap(x => this.set(x)));
  }
  logout() { localStorage.removeItem('user'); this.user.set(null); this.router.navigate(['/login']); }
  private set(u: User) { localStorage.setItem('user', JSON.stringify(u)); this.user.set(u); }
}
