import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { LetterState } from '../../models/game.model';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="flex flex-col items-center gap-1.5 p-2" id="game-board">
      @for (row of board; track $index) {
        <div class="flex gap-1.5">
          @for (cell of row; track $index) {
            <div
              class="w-14 h-14 flex items-center justify-center text-2xl font-bold uppercase border-2 transition-all duration-300"
              [ngClass]="getCellClass(cell)"
            >
              {{ cell.letter }}
            </div>
          }
        </div>
      }
    </div>
  `
})
export class GameBoardComponent {
  @Input() board: LetterState[][] = [];

  getCellClass(cell: LetterState): Record<string, boolean> {
    return {
      'border-[#3a3a3c] bg-[#121213] text-white': cell.status === 'empty',
      'border-[#818384] bg-[#121213] text-white': cell.status === 'typed',
      'border-[#538d4e] bg-[#538d4e] text-white': cell.status === 'correct',
      'border-[#b59f3b] bg-[#b59f3b] text-white': cell.status === 'present',
      'border-[#3a3a3c] bg-[#3a3a3c] text-white': cell.status === 'absent',
    };
  }
}
