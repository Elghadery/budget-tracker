import { Component, Injectable, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true, imports: [MatDialogModule, MatButtonModule],
  template: `
  <h2 mat-dialog-title>Confirm</h2>
  <mat-dialog-content>{{ msg }}</mat-dialog-content>
  <mat-dialog-actions align="end">
    <button mat-button mat-dialog-close>Cancel</button>
    <button mat-flat-button class="danger" [mat-dialog-close]="true">Delete</button>
  </mat-dialog-actions>`,
})
export class ConfirmDialogComponent { msg = inject<string>(MAT_DIALOG_DATA); }

@Injectable({ providedIn: 'root' })
export class NotifyService {
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  toast(msg: string) { this.snack.open(msg, 'OK', { duration: 2500 }); }
  confirm(message: string) { return this.dialog.open(ConfirmDialogComponent, { data: message }).afterClosed(); }
}
