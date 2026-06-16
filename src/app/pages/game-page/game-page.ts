import { Component, computed, effect, HostListener, inject, signal, untracked, WritableSignal } from '@angular/core';
import { Guess, WordService } from '../../services/word-service/word-service';
import { GuessRowComponent } from './guess-row/guess-row.component';
import { KeyboardComponent } from './keyboard/keyboard.component';
import { HelpModalComponent } from '../../components/help-modal/help-modal.component';
import { HistoryService } from '../../services/history-service/history-service';
import { consts } from '../../consts/consts';
import { GameMode } from '../../core/game-modes/game-mode.enum';
import { MobileNavigator, NAV_PARAMS } from '@angular-mobile/router';
import { MPageComponent } from '@angular-mobile/ui'

@Component({
  selector: 'game-page',
  imports: [
    GuessRowComponent,
    KeyboardComponent,
    HelpModalComponent,
    MPageComponent
  ],
  templateUrl: './game-page.html',
  styleUrl: './game-page.css',
})
export class GamePage {
  private nav = inject(MobileNavigator);
  private historyService = inject(HistoryService);

  public mode = inject(NAV_PARAMS) as GameMode;
  private wordService = new WordService(this.mode);
  public GameMode = GameMode;
  public guesses: WritableSignal<Guess[]> = signal([]);
  public currentLetters = signal<string[]>(Array(consts.wordLength).fill(''));
  public activeCellIndex = signal<number>(0);
  public wordLength = consts.wordLength;
  public invalidWord = signal(false);
  public showHelp = signal(false);
  public selectedDate = signal<Date>(new Date());
  public resetToken = signal(0);

  public won = computed(() => this.guesses().some(g => g.correct === this.wordLength));
  public lost = computed(() => !this.won() && this.guesses().length >= consts.maxGuesses);
  public answer = computed(() => this.lost() ? this.wordService.getAnswer().toUpperCase() : null);

  public isToday = computed(() => {
    const today = new Date();
    const sel = this.selectedDate();
    return today.getFullYear() === sel.getFullYear() &&
      today.getMonth() === sel.getMonth() &&
      today.getDate() === sel.getDate();
  });

  public dayLabel = computed(() => {
    const today = new Date();
    const sel = this.selectedDate();
    if (this.isToday()) return 'Hoje';
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (yesterday.toDateString() === sel.toDateString()) return 'Ontem';
    const dd = sel.getDate().toString().padStart(2, '0');
    const mm = (sel.getMonth() + 1).toString().padStart(2, '0');
    return `${dd}/${mm}`;
  });

  public usedLetters = computed(() => {
    const used = new Set<string>();
    for (const g of this.guesses()) {
      for (const lr of g.letterResults) {
        const base = lr.char.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
        used.add(base);
      }
    }
    return used;
  });

  private invalidWordTimer: ReturnType<typeof setTimeout> | null = null;
  private wordsLoaded = signal(false);
  private historyInitialized = false;

  constructor() {
    if (this.mode === GameMode.Daily) {
      this.wordService.wordsReady.then(() => this.wordsLoaded.set(true));

      effect(() => {
        if (this.wordsLoaded() && this.historyService.ready() && !this.historyInitialized) {
          this.historyInitialized = true;
          untracked(() => this.loadDayData(this.selectedDate()));
        }
      }, { allowSignalWrites: true });
    }
  }

  public goHome(): void {
    this.nav.back()
  }

  public newWord(): void {
    this.wordService.pickRandomWord();
    this.guesses.set([]);
    this.currentLetters.set(Array(this.wordLength).fill(''));
    this.activeCellIndex.set(0);
    this.invalidWord.set(false);
  }

  public goToPrevDay(): void {
    const d = new Date(this.selectedDate());
    d.setDate(d.getDate() - 1);
    this.selectedDate.set(d);
    this.loadDayData(d);
  }

  public goToNextDay(): void {
    if (this.isToday()) return;
    const d = new Date(this.selectedDate());
    d.setDate(d.getDate() + 1);
    this.selectedDate.set(d);
    this.loadDayData(d);
  }

  @HostListener('document:keydown', ['$event'])
  public onKeyDown(event: KeyboardEvent): void {
    if (this.showHelp()) return;
    if (this.won() || this.lost()) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === 'Escape') { this.showHelp.set(false); return; }
    if (event.key === 'Enter') { this.submitGuess(); return; }
    if (event.key === 'Backspace') { this.deleteLetter(); return; }
    if (event.key.length === 1 && /[a-zA-Z]/.test(event.key)) {
      this.addLetter(event.key.toUpperCase());
    }
  }

  public onKeyboardPress(key: string): void {
    if (this.won() || this.lost()) return;
    if (key === 'ENTER') this.submitGuess();
    else if (key === '⌫') this.deleteLetter();
    else this.addLetter(key);
  }

  public onResetColors(): void {
    this.resetToken.update(t => t + 1);
  }

  public setActiveCellIndex(index: number): void {
    this.activeCellIndex.set(index);
  }

  public submitGuess(): void {
    const letters = this.currentLetters();
    if (letters.includes('')) return;

    const word = letters.join('');
    if (!this.wordService.isWordValid(word)) {
      this.showInvalidWord();
      return;
    }

    const guess = this.wordService.guess(word);
    this.guesses.update(prev => [...prev, guess]);

    if (this.mode === GameMode.Daily) {
      this.historyService.insertGuess(guess, this.selectedDate());
    }

    this.currentLetters.set(Array(this.wordLength).fill(''));
    this.activeCellIndex.set(0);
  }

  private loadDayData(date: Date): void {
    this.wordService.setWordForDate(date);
    const history = this.historyService.getGuesses(date);
    const guesses = history.map(h => this.wordService.guess(h.guess));
    this.guesses.set(guesses);
    this.currentLetters.set(Array(this.wordLength).fill(''));
    this.activeCellIndex.set(0);
    this.invalidWord.set(false);
    this.resetToken.update(t => t + 1);
  }

  private addLetter(letter: string): void {
    const letters = [...this.currentLetters()];
    letters[this.activeCellIndex()] = letter;
    this.currentLetters.set(letters);
    if (this.activeCellIndex() < this.wordLength - 1) {
      this.activeCellIndex.set(this.activeCellIndex() + 1);
    }
  }

  private deleteLetter(): void {
    const letters = [...this.currentLetters()];
    const index = this.activeCellIndex();
    if (letters[index] !== '') {
      letters[index] = '';
      this.currentLetters.set(letters);
    } else if (index > 0) {
      letters[index - 1] = '';
      this.currentLetters.set(letters);
      this.activeCellIndex.set(index - 1);
    }
  }

  private showInvalidWord(): void {
    if (this.invalidWordTimer) clearTimeout(this.invalidWordTimer);
    this.invalidWord.set(true);
    this.invalidWordTimer = setTimeout(() => this.invalidWord.set(false), 1800);
  }
}
