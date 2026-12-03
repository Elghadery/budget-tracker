import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { MATERIAL } from '../shared/material';

@Component({
  selector: 'app-login', standalone: true, imports: [ReactiveFormsModule, RouterLink, ...MATERIAL],
  template: `
  <div class="auth"><form class="card" [formGroup]="form" (ngSubmit)="submit()">
    <h2>Welcome back</h2>
    <mat-form-field appearance="outline"><mat-label>Email</mat-label>
      <input matInput type="email" formControlName="email"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Password</mat-label>
      <input matInput type="password" formControlName="password"><mat-error>Password is required</mat-error></mat-form-field>
    @if (error()) { <p class="err">{{ error() }}</p> }
    <button mat-flat-button style="width:100%">Login</button>
    <p class="muted">No account? <a routerLink="/register">Register</a> · demo: demo&#64;demo.com / 123456</p>
  </form></div>`,
})
export class LoginComponent {
  private auth = inject(AuthService); private router = inject(Router);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({ next: () => this.router.navigate(['/dashboard']), error: e => this.error.set(e.message) });
  }
}

const matches = (other: string): ValidatorFn => c => (c.parent?.get(other)?.value === c.value ? null : { mismatch: true });

@Component({
  selector: 'app-register', standalone: true, imports: [ReactiveFormsModule, RouterLink, ...MATERIAL],
  template: `
  <div class="auth"><form class="card" [formGroup]="form" (ngSubmit)="submit()">
    <h2>Create account</h2>
    <mat-form-field appearance="outline"><mat-label>Name</mat-label>
      <input matInput formControlName="name"><mat-error>Name is required (min 2 chars)</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Email</mat-label>
      <input matInput type="email" formControlName="email"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Password</mat-label>
      <input matInput type="password" formControlName="password"><mat-error>Min 6 characters</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Confirm password</mat-label>
      <input matInput type="password" formControlName="confirm"><mat-error>Passwords do not match</mat-error></mat-form-field>
    @if (error()) { <p class="err">{{ error() }}</p> }
    <button mat-flat-button style="width:100%">Register</button>
    <p class="muted">Have an account? <a routerLink="/login">Login</a></p>
  </form></div>`,
})
export class RegisterComponent {
  private auth = inject(AuthService); private router = inject(Router);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]], email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]], confirm: ['', [Validators.required, matches('password')]],
  });
  constructor() { this.form.controls.password.valueChanges.subscribe(() => this.form.controls.confirm.updateValueAndValidity()); }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { name, email, password } = this.form.getRawValue();
    this.auth.register({ name, email, password }).subscribe({ next: () => this.router.navigate(['/dashboard']), error: e => this.error.set(e.message) });
  }
}
