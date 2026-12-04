import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { API, Budget, Expense, Goal, Income, Owned } from './models';

export abstract class CrudService<T extends Owned> {
  protected http = inject(HttpClient);
  private auth = inject(AuthService);
  constructor(private path: string) {}
  private get url() { return `${API}/${this.path}`; }
  private get uid() { return this.auth.user()!.id; }
  list() { return this.http.get<T[]>(`${this.url}?userId=${this.uid}`); }
  create(item: T) { return this.http.post<T>(this.url, { ...item, userId: this.uid }); }
  update(id: number, item: T) { return this.http.put<T>(`${this.url}/${id}`, { ...item, userId: this.uid }); }
  remove(id: number) { return this.http.delete(`${this.url}/${id}`); }
}
@Injectable({ providedIn: 'root' }) export class ExpenseService extends CrudService<Expense> { constructor() { super('expenses'); } }
@Injectable({ providedIn: 'root' }) export class IncomeService extends CrudService<Income> { constructor() { super('incomes'); } }
@Injectable({ providedIn: 'root' }) export class BudgetService extends CrudService<Budget> { constructor() { super('budgets'); } }
@Injectable({ providedIn: 'root' }) export class GoalService extends CrudService<Goal> { constructor() { super('goals'); } }
