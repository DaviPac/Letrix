import { Component, inject, signal } from '@angular/core';
import { HelpModalComponent } from '../../components/help-modal/help-modal.component';
import { MobileNavigator } from '@angular-mobile/router'
import { GamePage } from '../game-page/game-page';
import { GameMode } from '../../core/game-modes/game-mode.enum';

@Component({
  selector: 'home-page',
  imports: [
    HelpModalComponent,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private nav = inject(MobileNavigator)
  public showHelp = signal(false);

  public startDaily(): void {
    this.nav.push(GamePage, GameMode.Daily)
  }

  public startInfinite(): void {
    this.nav.push(GamePage, GameMode.Infinite);
  }
}
