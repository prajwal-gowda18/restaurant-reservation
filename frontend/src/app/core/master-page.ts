import { Directive, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CrudService } from './api.service';
import { NotificationService } from './notification.service';

/** List / view / add / edit / delete behaviour shared by every master-data page. */
@Directive()
export abstract class MasterPage<T extends object> implements OnInit {
  protected fb = inject(FormBuilder);
  protected notify = inject(NotificationService);

  abstract noun: string;
  abstract form: FormGroup;
  protected abstract service: CrudService<T>;
  protected abstract idOf(row: T): number;

  rows: T[] = [];
  loading = false;
  saving = false;
  editing = false;
  editId: number | null = null;
  selected: T | null = null;
  toDelete: T | null = null;

  protected blank(): Record<string, unknown> { return {}; }
  protected toForm(row: T): Record<string, unknown> { return row as unknown as Record<string, unknown>; }
  protected toPayload(value: any): T { return value as T; }
  protected listParams(): Record<string, string> | undefined { return undefined; }
  protected loadExtras(): void {}

  ngOnInit() { this.load(); this.loadExtras(); }

  load() {
    this.loading = true;
    this.service.getAll(this.listParams()).subscribe({
      next: rows => { this.rows = rows; this.loading = false; },
      error: () => (this.loading = false)
    });
  }

  add() { this.selected = null; this.editId = null; this.form.reset(this.blank()); this.editing = true; }
  edit(row: T) { this.selected = null; this.editId = this.idOf(row); this.form.reset(this.toForm(row)); this.editing = true; }
  view(row: T) { this.editing = false; this.selected = row; }
  cancel() { this.editing = false; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const body = this.toPayload(this.form.getRawValue());
    const call = this.editId == null ? this.service.create(body) : this.service.update(this.editId, body);
    this.saving = true;
    call.subscribe({
      next: () => {
        this.notify.success(`${this.noun} ${this.editId == null ? 'added' : 'updated'}.`);
        this.saving = false; this.editing = false; this.load(); this.loadExtras();
      },
      error: () => (this.saving = false)
    });
  }

  askDelete(row: T) { this.toDelete = row; }
  confirmDelete() {
    const row = this.toDelete; this.toDelete = null;
    if (!row) return;
    this.service.delete(this.idOf(row)).subscribe(() => {
      this.notify.success(`${this.noun} deleted.`);
      if (this.selected === row) this.selected = null;
      this.load();
    });
  }
}
