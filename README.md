# BudgetWise – Budget Tracking Website (Angular 18 + Angular Material)

## Setup
```bash
npm install
npx ng add @angular/material@18   # only once, if Material is not installed yet
npm i chart.js json-server@0.17.4
npm i -D concurrently
```
Add to `package.json` -> `scripts`:
```json
"api": "json-server --watch db.json --port 3000",
"dev": "concurrently \"npm run api\" \"ng serve\""
```

## Run
```bash
npm run dev      # API on :3000 + app on :4200
```
Demo account: `demo@demo.com` / `123456`

## Structure
- `src/app/pages` – Dashboard, Budgets, Expenses, Income, Goals, Reports, Login/Register
- `src/app/*.service.ts` – Auth, generic CRUD (HttpClient), Report services (DI)
- `src/app/shared` – Chart component, Progress pipe, Material imports, Notify service
