import { repository } from '@angular-mobile/orm';
import { Injectable } from '@angular/core';
import { GuessHistory } from '../../core/data/guess-history.entity';
import { Guess } from '../word-service/word-service';

@Injectable({
  providedIn: 'root',
})
export class HistoryService {
  private historyRepository = repository(GuessHistory);
  public readonly ready = this.historyRepository.ready;
  public getGuesses(date = new Date()): GuessHistory[] {
    return this.historyRepository
      .items()
      .filter(h =>
        h.date.getFullYear() === date.getFullYear() &&
        h.date.getMonth() === date.getMonth() &&
        h.date.getDate() === date.getDate()
      )
      .sort((a, b) => a.id - b.id)
  }
  public async insertGuess(guess: Guess, date: Date): Promise<void> {
    await this.historyRepository.insert({
      date,
      guess: guess.guess
    });
  }
}
