import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  @Output() restart = new EventEmitter<void>();
  @Output() share = new EventEmitter<void>();
  @Output() settings = new EventEmitter<void>();

  onRestart(): void {
    this.restart.emit();
  }
  onShare(): void {
    this.share.emit();
  }
  onSettings(): void {
    this.settings.emit();
  }
}
