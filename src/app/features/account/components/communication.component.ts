import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ToastService } from '../../../core/services/toast.service';
import { Message } from '../../../shared/models/models';
import { loadResource } from '../../../shared/utils/load-resource';
import { SkeletonComponent } from '../../../shared/ui/skeleton.component';
import { StateMessageComponent } from '../../../shared/ui/state-message.component';
import { AccountApi } from '../account.api';

interface Thread {
  message: Message;
  replies: Message[];
}

export function buildThreads(messages: Message[]): Thread[] {
  const roots = messages.filter((m) => !m.parentId);
  return roots.map((message) => ({ message, replies: messages.filter((m) => m.parentId === message.id) }));
}

@Component({
  selector: 'app-communication',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, SkeletonComponent, StateMessageComponent],
  templateUrl: './communication.component.html',
  styleUrl: './communication.component.scss',
})
export class CommunicationComponent {
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly accountId = input.required<number>();

  private readonly resource = loadResource(this.accountId, (id) => this.api.messages(id));
  protected readonly messages = linkedSignal<Message[]>(() => this.resource.data() ?? []);
  protected readonly threads = computed(() => buildThreads(this.messages()));
  protected readonly initialLoading = computed(() => this.resource.loading() && this.resource.data() === null);
  protected readonly error = this.resource.error;
  protected readonly reload = this.resource.reload;

  protected readonly replyTo = signal<Message | null>(null);
  protected readonly attachments = signal<string[]>([]);
  protected readonly sending = signal(false);

  protected readonly form = this.fb.group({ body: ['', [Validators.required, Validators.maxLength(500)]] });

  protected startReply(message: Message): void {
    this.replyTo.set(message);
    document.getElementById('message-body')?.focus();
  }

  protected onFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.attachments.set(Array.from(input.files ?? []).map((f) => f.name));
  }

  protected removeAttachment(name: string): void {
    this.attachments.update((list) => list.filter((n) => n !== name));
  }

  protected send(): void {
    if (this.form.invalid || this.sending()) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending.set(true);
    this.api
      .sendMessage({
        accountId: this.accountId(),
        author: 'Olivia Carter',
        body: this.form.controls.body.value.trim(),
        sentAt: new Date().toISOString(),
        attachments: this.attachments(),
        parentId: this.replyTo()?.id ?? null,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (saved) => {
          this.messages.update((list) => [...list, saved]);
          this.form.reset();
          this.attachments.set([]);
          this.replyTo.set(null);
          this.sending.set(false);
          this.toast.success('Message sent.');
        },
        error: () => this.sending.set(false),
      });
  }
}
