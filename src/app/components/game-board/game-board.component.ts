import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgClass } from '@angular/common';
import { LetterState } from '../../models/game.model';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [NgClass],
  templateUrl: './game-board.component.html',
})
export class GameBoardComponent {
  @Input() board: LetterState[][] = [];
  @Input() cursorPosition: number = 0;
  @Input() currentRowIndex: number = 0;
  @Input() cellSize: 'small' | 'medium' | 'large' = 'large';
  @Output() cellClick = new EventEmitter<number>();

  onCellClick(rowIndex: number, colIndex: number): void {
    // Apenas permite clicar na linha atual
    if (rowIndex === this.currentRowIndex) {
      this.cellClick.emit(colIndex);
    }
  }

  getCellClass(cell: LetterState, rowIndex: number, colIndex: number): Record<string, boolean> {
    const hasAnimation = cell.status !== 'empty' && cell.status !== 'typed';
    const isCurrentRow = rowIndex === this.currentRowIndex;
    const isCursorPosition = isCurrentRow && colIndex === this.cursorPosition;
    return {
      'bg-transparent': cell.status === 'empty',
      'bg-white !text-termo-accent scale-105': cell.status === 'typed',
      'bg-termo-correct': cell.status === 'correct',
      'bg-termo-present': cell.status === 'present',
      'bg-termo-absent': cell.status === 'absent',
      'bg-termo-reused': cell.status === 'reused-absent',
      'cell-flip': hasAnimation,
      'cursor-pointer': isCurrentRow,
      'ring-2 ring-termo-accent ring-offset-2': isCursorPosition,
    };
  }

  getCellSizeClass(): string {
    switch (this.cellSize) {
      case 'small':
        return 'w-8 h-8 text-lg';
      case 'medium':
        return 'w-10 h-10 text-xl';
      case 'large':
      default:
        return 'w-14 h-14 text-2xl';
    }
  }
}
