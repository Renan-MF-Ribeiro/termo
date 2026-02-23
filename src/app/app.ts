import { Component, OnInit, HostListener, inject, ViewChild, ElementRef } from '@angular/core';
import { GameService } from './services/game.service';
import { ShareService } from './services/share.service';
import { GameBoardComponent } from './components/game-board/game-board.component';
import { KeyboardComponent } from './components/keyboard/keyboard.component';
import { HeaderComponent } from './components/header/header.component';
import { ShareModalComponent } from './components/share-modal/share-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GameBoardComponent, KeyboardComponent, HeaderComponent, ShareModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  gameService = inject(GameService);
  private shareService = inject(ShareService);

  @ViewChild('boardRef') boardRef!: ElementRef;

  toast = '';
  shareVisible = false;
  shareImageUrl = '';

  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.gameService.initGame();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onKeyPress('Enter');
    } else if (event.key === 'Backspace') {
      this.onKeyPress('⌫');
    } else if (/^[a-zA-ZÀ-ÿ]$/.test(event.key)) {
      this.onKeyPress(event.key);
    }
  }

  onKeyPress(key: string): void {
    if (key === 'Enter') {
      const result = this.gameService.submitGuess();
      if (!result.valid && result.message) {
        this.showToast(result.message);
      }
    } else if (key === '⌫') {
      this.gameService.removeLetter();
    } else {
      this.gameService.addLetter(key);
    }
  }

  onRestart(): void {
    this.gameService.startNewGame();
    this.showToast('Nova palavra carregada!');
  }

  async onShare(): Promise<void> {
    if (!this.boardRef?.nativeElement) return;
    try {
      this.shareImageUrl = await this.shareService.captureElement(this.boardRef.nativeElement);
      this.shareVisible = true;
    } catch {
      this.showToast('Erro ao capturar imagem');
    }
  }

  async onCopyImage(): Promise<void> {
    try {
      await this.shareService.copyToClipboard(this.shareImageUrl);
      this.showToast('Imagem copiada!');
    } catch {
      this.showToast('Erro ao copiar');
    }
  }

  onDownloadImage(): void {
    this.shareService.downloadImage(this.shareImageUrl);
    this.showToast('Download iniciado!');
  }

  private showToast(msg: string): void {
    this.toast = msg;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => { this.toast = ''; }, 2500);
  }
}
