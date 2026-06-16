import { Component, output } from '@angular/core';

@Component({
  selector: 'help-modal',
  templateUrl: './help-modal.component.html',
  styleUrl: './help-modal.component.css',
})
export class HelpModalComponent {
  public close = output<void>();
}
