import {
  Component,
  OnInit,
  HostListener,
  inject,
  ViewChild,
  ElementRef,
  effect,
} from '@angular/core';
import { GameService } from './services/game.service';
import { ShareService } from './services/share.service';
import { GameBoardComponent } from './components/game-board/game-board.component';
import { KeyboardComponent } from './components/keyboard/keyboard.component';
import { HeaderComponent } from './components/header/header.component';
import { ShareModalComponent } from './components/share-modal/share-modal.component';
import { SettingsModalComponent } from './components/settings-modal/settings-modal.component';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    GameBoardComponent,
    KeyboardComponent,
    HeaderComponent,
    ShareModalComponent,
    SettingsModalComponent,
    Dialog,
    Button,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  gameService = inject(GameService);
  private readonly shareService = inject(ShareService);

  @ViewChild('boardRef') boardRef!: ElementRef;

  toast = '';
  shareVisible = false;
  shareImageUrl = '';
  resultModalVisible = false;
  settingsVisible = false;

  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Observa mudanças no estado do jogo para mostrar modal
    effect(() => {
      const allCompleted = this.gameService.allGamesCompleted();
      if (allCompleted) {
        this.resultModalVisible = true;
      }
    });
  }

  ngOnInit(): void {
    this.gameService.initGame();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onKeyPress('Enter');
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      this.onKeyPress('⌫');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.moveCursor(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.moveCursor(1);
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

  onCellClick(colIndex: number): void {
    this.gameService.setCursorPosition(colIndex);
  }

  moveCursor(direction: number): void {
    const currentPosition = this.gameService.cursorPosition();
    const newPosition = currentPosition + direction;
    this.gameService.setCursorPosition(newPosition);
  }

  onRestart(): void {
    this.resultModalVisible = false;
    this.gameService.startNewGame();
    this.showToast('Nova palavra carregada!');
  }

  closeResultModal(): void {
    this.resultModalVisible = false;
  }

  async onShare(): Promise<void> {
    setTimeout(async () => {
      if (!this.boardRef?.nativeElement) return;
      try {
        this.shareImageUrl = await this.shareService.captureElement(this.boardRef.nativeElement);
        this.shareVisible = true;
      } catch {
        this.showToast('Erro ao capturar imagem');
      }
    }, 150);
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

  onSettings(): void {
    this.settingsVisible = true;
  }

  onConfigChanged(): void {
    this.showToast('Configurações salvas! Reinicie o jogo para aplicar.');
  }

  hasAnyWin(): boolean {
    return this.gameService.multiGameState().games.some((game) => game.gameStatus === 'won');
  }

  hasAllWins(): boolean {
    return this.gameService.multiGameState().games.every((game) => game.gameStatus === 'won');
  }

  private showToast(msg: string): void {
    this.toast = msg;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toast = '';
    }, 2500);
  }
}
