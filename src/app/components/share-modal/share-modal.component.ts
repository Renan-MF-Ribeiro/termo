import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-share-modal',
  standalone: true,
  imports: [],
  template: `
    @if (visible) {
      <div class="fixed inset-0 bg-black/70 flex items-center justify-center z-50" (click)="onOverlayClick($event)">
        <div class="bg-[#1a1a1b] border border-[#3a3a3c] rounded-lg p-6 max-w-sm w-full mx-4" (click)="$event.stopPropagation()">
          <h2 class="text-xl font-bold text-white mb-4 text-center">Compartilhar</h2>
          @if (imageUrl) {
            <img [src]="imageUrl" alt="Resultado" class="w-full rounded mb-4">
          }
          <div class="flex flex-col gap-2">
            <button
              (click)="onCopy()"
              class="w-full py-2 bg-[#538d4e] text-white rounded font-bold hover:bg-green-700 transition-colors"
            >
              📋 Copiar Imagem
            </button>
            <button
              (click)="onDownload()"
              class="w-full py-2 bg-[#818384] text-white rounded font-bold hover:bg-gray-600 transition-colors"
            >
              ⬇ Baixar Imagem
            </button>
            <button
              (click)="onClose()"
              class="w-full py-2 bg-transparent border border-[#3a3a3c] text-white rounded font-bold hover:bg-[#3a3a3c] transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ShareModalComponent {
  @Input() visible = false;
  @Input() imageUrl = '';
  @Output() close = new EventEmitter<void>();
  @Output() copy = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();

  onClose(): void { this.close.emit(); }
  onCopy(): void { this.copy.emit(); }
  onDownload(): void { this.download.emit(); }
  onOverlayClick(_event: MouseEvent): void { this.close.emit(); }
}
