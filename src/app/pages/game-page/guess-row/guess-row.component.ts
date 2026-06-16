import { Component, input } from '@angular/core';
import { Guess } from '../../../services/word-service/word-service';
import { GuessCharComponent } from './guess-char/guess-char.component';

@Component({
  selector: 'guess-row',
  imports: [GuessCharComponent],
  templateUrl: './guess-row.component.html',
  styleUrl: './guess-row.component.css',
})
export class GuessRowComponent {
  public guess = input.required<Guess>();
  public revealed = input<boolean>(false);
  public resetToken = input<number>(0);
}
