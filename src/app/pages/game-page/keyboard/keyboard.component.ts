import { Component, input, output } from '@angular/core';

const ROWS: string[][] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
];

const BOTTOM_ROW = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

@Component({
  selector: 'app-keyboard',
  templateUrl: './keyboard.component.html',
  styleUrl: './keyboard.component.css',
})
export class KeyboardComponent {
  public keyPressed = output<string>();
  public resetPressed = output<void>();
  public usedLetters = input<Set<string>>(new Set());
  public rows = ROWS;
  public bottomRow = BOTTOM_ROW;

  public press(key: string): void {
    this.keyPressed.emit(key);
  }

  public pressReset(): void {
    this.resetPressed.emit();
  }

  public isDimmed(key: string): boolean {
    return this.usedLetters().has(key);
  }
}
