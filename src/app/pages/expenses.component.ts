import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExpenseService } from '../crud.service';
import { NotifyService } from '../shared/notify.service';
import { MATERIAL } from '../shared/material';
import { CATEGORIES, Expense, monthOptions, today } from '../models';

@Component({
  selector: 'app-expenses', standalone: true, imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, ...MATERIAL],
  template: `
  <h1>Expenses</h1>
  <div class="grid">
    <form class="card" [formGroup]="form" (ngSubmit)="save()">
      <h3>{{ editId() ? 'Edit' : 'Add' }} expense</h3>
      <mat-form-field appearance="outline"><mat-label>Title</mat-label>
        <input matInput formControlName="title"><mat-error>Title required (min 2 chars)</mat-error></mat-form-field>
      <mat-form-field appearance="outline"><mat-label>Amount</mat-label>
        <input matInput type="number" step="0.01" formControlName="amount"><mat-error>Amount must be greater than 0</mat-error></mat-form-field>
      <mat-form-field appearance="outline"><mat-label>Category</mat-label>
        <mat-select formControlName="category">@for (c of cats; track c) { <mat-option [value]="c">{{ c }}</mat-option> }</mat-select>
        <mat-error>Choose a category</mat-error></mat-form-field>
      <mat-form-field appearance="outline"><mat-label>Date</mat-label>
        <input matInput type="date" formControlName="date"><mat-error>Date is required</mat-error></mat-form-field>
      <mat-checkbox formControlName="recurring">Recurring expense</mat-checkbox>
      <div class="row" style="margin-top:12px">
        <button mat-flat-button type="submit">{{ editId() ? 'Update' : 'Add' }}</button>
        @if (editId()) { <button mat-stroked-button type="button" (click)="reset()">Cancel</button> }
      </div>
    </form>
    <div class="card">
      <div class="row filters" style="justify-content:space-between"><h3>History · {{ total() | currency }}</h3>
        <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Filter by month</mat-label>
          <mat-select [value]="month()" (selectionChange)="month.set($event.value)">
            <mat-option value="">All months</mat-option>
            @for (o of monthOpts(); track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }
          </mat-select></mat-form-field></div>
      <table mat-table [dataSource]="shown()">
        <ng-container matColumnDef="title"><th mat-header-cell *matHeaderCellDef>Title</th>
          <td mat-cell *matCellDef="let e">{{ e.title }} @if (e.recurring) { <span class="badge">recurring</span> }</td></ng-container>
        <ng-container matColumnDef="category"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let e">{{ e.category }}</td></ng-container>
        <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let e">{{ e.date | date: 'mediumDate' }}</td></ng-container>
        <ng-container matColumnDef="amount"><th mat-header-cell *matHeaderCellDef>Amount</th><td mat-cell *matCellDef="let e"><span class="neg">{{ e.amount | currency }}</span></td></ng-container>
        <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let e">
            <button mat-icon-button aria-label="Edit" (click)="edit(e)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button aria-label="Delete" (click)="del(e)"><mat-icon>delete</mat-icon></button></td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let r; columns: cols"></tr>
        <tr *matNoDataRow><td class="muted" [attr.colspan]="cols.length" style="padding:16px">No expenses found</td></tr>
      </table>
    </div>
  </div>`,
})
export class ExpensesComponent implements OnInit {
  private svc = inject(ExpenseService); private notify = inject(NotifyService);
  cats = CATEGORIES; cols = ['title', 'category', 'date', 'amount', 'actions'];
  items = signal<Expense[]>([]); editId = signal<number | null>(null); month = signal('');
  shown = computed(() => this.items().filter(e => !this.month() || e.date.startsWith(this.month())).sort((a, b) => b.date.localeCompare(a.date)));
  total = computed(() => this.shown().reduce((s, e) => s + e.amount, 0));
  monthOpts = computed(() => monthOptions(this.items().map(e => e.date)));
  form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]], amount: [0, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required], date: [today(), Validators.required], recurring: [false],
  });
  ngOnInit() { this.load(); }
  load() { this.svc.list().subscribe(r => this.items.set(r)); }
  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue(), id = this.editId();
    (id ? this.svc.update(id, v) : this.svc.create(v)).subscribe(() => { this.notify.toast(id ? 'Expense updated' : 'Expense added'); this.reset(); this.load(); });
  }
  edit(e: Expense) { this.editId.set(e.id!); this.form.patchValue(e); }
  del(e: Expense) {
    this.notify.confirm(`Delete "${e.title}"?`).subscribe(ok => ok && this.svc.remove(e.id!).subscribe(() => { this.notify.toast('Expense deleted'); this.load(); }));
  }
  reset() { this.editId.set(null); this.form.reset({ title: '', amount: 0, category: '', date: today(), recurring: false }); }
}
