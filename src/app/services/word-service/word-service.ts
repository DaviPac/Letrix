import { Errors } from '../../../lib/errors/errors';
import { consts } from '../../consts/consts';
import { GameMode } from '../../core/game-modes/game-mode.enum';

export type LetterStatus = 'correct' | 'missplaced' | 'incorrect';

export interface GuessLetterResult {
  char: string;
  status: LetterStatus;
}

export interface Guess {
  guess: string;
  correct: number;
  missplaced: number;
  incorrect: number;
  letterResults: GuessLetterResult[];
}

export class WordService {
  private wordList: string[] | null = null;
  private wordOfTheDay: string = null!;
  private wordDictionary: Map<string, string> = new Map();

  public wordsReady: Promise<void>;
  private resolveWordsReady!: () => void;

  constructor(public gameMode: GameMode) {
    this.wordsReady = new Promise(resolve => (this.resolveWordsReady = resolve));
    this.loadWords();
  }

  public guess(word: string): Guess {
    if (word.length !== consts.wordLength)
      throw Errors.InvalidWordLengthError;
    if (!this.wordList)
      throw Errors.ListNotLoadedError;

    const formattedWord = this.formatWord(word);

    const unaccentedGuess = this.removeAccents(formattedWord);
    const unaccentedTarget = this.removeAccents(this.wordOfTheDay);

    const letterResults: GuessLetterResult[] = [];
    const availableLetters = new Map<string, number>();
    let correct = 0, missplaced = 0, incorrect = 0;

    for (let i = 0; i < consts.wordLength; i++) {
      const displayChar = formattedWord[i];
      const guessChar = unaccentedGuess[i];
      const targetChar = unaccentedTarget[i];

      if (guessChar === targetChar) {
        letterResults.push({ char: displayChar, status: 'correct' });
        correct++;
      } else {
        letterResults.push({ char: displayChar, status: 'incorrect' });
        availableLetters.set(targetChar, (availableLetters.get(targetChar) ?? 0) + 1);
      }
    }

    for (let i = 0; i < consts.wordLength; i++) {
      if (letterResults[i].status === 'correct') continue;

      const displayChar = formattedWord[i];
      const guessChar = unaccentedGuess[i];
      const available = availableLetters.get(guessChar) ?? 0;

      if (available > 0) {
        letterResults[i] = { char: displayChar, status: 'missplaced' };
        availableLetters.set(guessChar, available - 1);
        missplaced++;
      } else {
        incorrect++;
      }
    }

    return { guess: formattedWord, correct, missplaced, incorrect, letterResults };
  }

  public isWordValid(word: string): boolean {
    if (!this.wordList)
      throw Errors.ListNotLoadedError;
    if (word.length !== consts.wordLength)
      return false;
    return this.wordDictionary.has(this.removeAccents(word));
  }

  public getAnswer(): string {
    return this.wordOfTheDay ?? '';
  }

  public setWordForDate(date: Date): void {
    if (!this.wordList) throw Errors.ListNotLoadedError;
    this.wordOfTheDay = this.generateWordForDate(date);
  }

  public pickRandomWord(): void {
    if (!this.wordList) throw Errors.ListNotLoadedError;
    const index = Math.floor(Math.random() * this.wordList.length);
    this.wordOfTheDay = this.wordList[index];
  }

  private generateWordForDate(date: Date): string {
    if (!this.wordList) throw Errors.ListNotLoadedError;
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const index = Math.floor(this.seededRandom(seed) * this.wordList.length);
    return this.wordList[index];
  }

  private formatWord(word: string): string {
    if (!this.wordList)
      throw Errors.ListNotLoadedError;
    return this.wordDictionary.get(this.removeAccents(word)) ?? word;
  }

  private loadWords(): void {
    fetch('/list.json')
      .then(resp => resp.json().then((data: { list: string[], validWords: string[] }) => {
        this.wordList = data.list;
        data.validWords.forEach(word => {
          this.wordDictionary.set(this.removeAccents(word), word);
        })
        this.wordList.forEach(word => {
          this.wordDictionary.set(this.removeAccents(word), word);
        });
        if (this.gameMode === GameMode.Infinite) this.pickRandomWord();
        else this.wordOfTheDay = this.generateWordForDate(new Date());
        this.resolveWordsReady();
      }))
      .catch(err => {
        console.error('Erro ao carregar a lista:', err);
        this.resolveWordsReady();
      });
  }

  public removeAccents(str: string): string {
    return str.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  private seededRandom(seed: number): number {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}
