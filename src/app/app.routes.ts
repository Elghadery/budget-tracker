import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { LoginComponent, RegisterComponent } from './pages/auth.component';
import { DashboardComponent } from './pages/dashboard.component';
import { ExpensesComponent } from './pages/expenses.component';
import { IncomeComponent } from './pages/income.component';
import { BudgetsComponent } from './pages/budgets.component';
import { GoalsComponent } from './pages/goals.component';
import { ReportsComponent } from './pages/reports.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: '', canActivate: [authGuard], children: [
    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    { path: 'dashboard', component: DashboardComponent },
    { path: 'budgets', component: BudgetsComponent },
    { path: 'expenses', component: ExpensesComponent },
    { path: 'income', component: IncomeComponent },
    { path: 'goals', component: GoalsComponent },
    { path: 'reports', component: ReportsComponent },
  ]},
  { path: '**', redirectTo: '' },
];
