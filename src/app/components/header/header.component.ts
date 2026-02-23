import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  template: `
    <header class="flex items-center justify-between px-4 py-3 border-b border-[#3a3a3c] w-full max-w-lg mx-auto">
      <div class="w-24"></div>
      <h1 class="text-2xl font-bold tracking-wider text-white uppercase">Termo</h1>
      <div class="flex gap-2">
        <button
          (click)="onShare()"
          class="px-3 py-1.5 bg-[#538d4e] text-white rounded font-bold text-sm hover:bg-green-700 transition-colors"
        >
          Compartilhar
        </button>
        <button
          (click)="onRestart()"
          class="px-3 py-1.5 bg-[#818384] text-white rounded font-bold text-sm hover:bg-gray-600 transition-colors"
        >
          ↺
        </button>
      </div>
    </header>
  `
})
export class HeaderComponent {
  @Output() restart = new EventEmitter<void>();
  @Output() share = new EventEmitter<void>();

  onRestart(): void { this.restart.emit(); }
  onShare(): void { this.share.emit(); }
}
