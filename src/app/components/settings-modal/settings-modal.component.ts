import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfigService, GameConfig } from '../../services/config.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './settings-modal.component.html',
})
export class SettingsModalComponent implements OnInit {
  private readonly configService = inject(ConfigService);

  @Input() visible = false;
  @Output() closeModal = new EventEmitter<void>();
  @Output() configChanged = new EventEmitter<void>();

  simultaneousGames = 1;
  difficulty = 3;
  wordLength = 5;

  ngOnInit(): void {
    this.loadCurrentConfig();
  }

  loadCurrentConfig(): void {
    const config = this.configService.config();
    this.simultaneousGames = config.simultaneousGames;
    this.difficulty = config.difficulty;
    this.wordLength = config.wordLength;
  }

  onClose(): void {
    this.closeModal.emit();
  }

  onOverlayClick(): void {
    this.closeModal.emit();
  }

  onSave(): void {
    const config: GameConfig = {
      simultaneousGames: this.simultaneousGames,
      difficulty: this.difficulty,
      wordLength: this.wordLength,
    };
    this.configService.saveConfig(config);
    this.configChanged.emit();
    this.closeModal.emit();
  }

  onReset(): void {
    this.configService.resetConfig();
    this.loadCurrentConfig();
  }

  getDifficultyLabel(difficulty: number): string {
    const labels: Record<number, string> = {
      1: 'Muito Fácil',
      2: 'Fácil',
      3: 'Médio',
      4: 'Difícil',
      5: 'Muito Difícil',
    };
    return labels[difficulty] || 'Médio';
  }

  getDifficultyDescription(difficulty: number): string {
    const descriptions: Record<number, string> = {
      1: 'Palavras muito comuns (ex: "água", "casa")',
      2: 'Palavras comuns',
      3: 'Palavras moderadamente comuns',
      4: 'Palavras incomuns',
      5: 'Palavras raras (ex: "defenestração")',
    };
    return descriptions[difficulty] || '';
  }
}
