import { Component, computed, effect, input, signal, WritableSignal } from '@angular/core';
import { LetterStatus } from '../../../../services/word-service/word-service';

enum CharType { None, Correct, Missplaced, Incorrect }

@Component({
  selector: 'guess-char',
  imports: [],
  templateUrl: './guess-char.component.html',
  styleUrl: './guess-char.component.css',
})
export class GuessCharComponent {
  public char = input.required<string>();
  public status = input<LetterStatus | null>(null);
  public revealed = input<boolean>(false);
  public resetToken = input<number>(0);

  public type: WritableSignal<CharType> = signal(CharType.None);
  public popping = signal(false);
  private popTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this.resetToken();
      this.type.set(CharType.None);
      this.popping.set(false);
      if (this.popTimer) { clearTimeout(this.popTimer); this.popTimer = null; }
    });
  }

  public typeClass = computed(() => {
    if (this.revealed()) return this.status() ?? '';
    switch (this.type()) {
      case CharType.Correct:   return 'correct';
      case CharType.Missplaced: return 'missplaced';
      case CharType.Incorrect: return 'incorrect';
      default: return '';
    }
  });

  public toggleType(): void {
    if (this.revealed()) return;

    if (this.popTimer) clearTimeout(this.popTimer);
    this.popping.set(true);
    this.popTimer = setTimeout(() => this.popping.set(false), 200);

    if (this.type() === CharType.None)           this.type.set(CharType.Correct);
    else if (this.type() === CharType.Correct)   this.type.set(CharType.Missplaced);
    else if (this.type() === CharType.Missplaced) this.type.set(CharType.Incorrect);
    else                                          this.type.set(CharType.None);
  }
}
