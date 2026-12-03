import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LineOfBusiness, Policy, PolicyDraft, PolicyStatus } from '../../../shared/models/models';
import { AccountApi } from '../account.api';
import { PoliciesStore } from '../policies.store';
import { POLICY_NO_PATTERN, expirationAfterEffective, policyNumberUniqueValidator } from '../policy.validators';

export interface PolicyDialogData {
  accountId: number;
  policy?: Policy;
}

@Component({
  selector: 'app-policy-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule],
  templateUrl: './policy-form-dialog.component.html',
  styleUrl: './policy-form-dialog.component.scss',
})
export class PolicyFormDialogComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly api = inject(AccountApi);
  private readonly store = inject(PoliciesStore);
  private readonly dialogRef = inject(MatDialogRef<PolicyFormDialogComponent>);
  protected readonly data = inject<PolicyDialogData>(MAT_DIALOG_DATA);

  protected readonly lobs: LineOfBusiness[] = ['Property', 'Casualty', 'Cyber', 'Marine', 'Auto'];
  protected readonly statuses: PolicyStatus[] = ['Active', 'Pending', 'Expired', 'Cancelled'];
  protected readonly isEdit = !!this.data.policy;
  protected readonly saving = signal(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly form = this.fb.group(
    {
      policyNo: this.fb.control(this.data.policy?.policyNo ?? '', {
        validators: [Validators.required, Validators.pattern(POLICY_NO_PATTERN)],
        asyncValidators: [policyNumberUniqueValidator((no, exclude) => this.api.checkPolicyNumberUnique(no, exclude), this.data.policy?.id)],
        updateOn: 'change',
      }),
      lob: this.fb.control<LineOfBusiness>(this.data.policy?.lob ?? 'Property', Validators.required),
      premium: this.fb.control(this.data.policy?.premium ?? 0, [Validators.required, Validators.min(1), Validators.max(100_000_000)]),
      status: this.fb.control<PolicyStatus>(this.data.policy?.status ?? 'Pending', Validators.required),
      effective: this.fb.control(this.data.policy?.effective ?? '', Validators.required),
      expiration: this.fb.control(this.data.policy?.expiration ?? '', Validators.required),
    },
    { validators: expirationAfterEffective },
  );

  protected submit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const draft: PolicyDraft = { ...this.form.getRawValue(), accountId: this.data.accountId };
    this.saving.set(true);
    this.submitError.set(null);

    const request$ = this.data.policy ? this.store.update(this.data.policy.id, draft) : this.store.create(draft);
    request$.subscribe({
      next: (saved) => this.dialogRef.close(saved),
      error: () => {
        this.saving.set(false);
        this.submitError.set('The server rejected the change and it was rolled back. You can retry.');
      },
    });
  }
}
