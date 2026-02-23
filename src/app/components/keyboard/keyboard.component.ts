import { Component, Output, EventEmitter, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { KeyState } from '../../models/game.model';

const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['Enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫']
];

@Component({
  selector: 'app-keyboard',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="flex flex-col items-center gap-1.5 p-2">
      @for (row of rows; track $index) {
        <div class="flex gap-1.5">
          @for (key of row; track key) {
            <button
              (click)="onKey(key)"
              class="h-14 rounded font-bold text-white uppercase cursor-pointer select-none transition-colors duration-200"
              [ngClass]="getKeyClass(key)"
            >
              {{ key }}
            </button>
          }
        </div>
      }
    </div>
  `
})
export class KeyboardComponent {
  @Input() keyStates: KeyState = {};
  @Output() keyPress = new EventEmitter<string>();

  rows = KEYBOARD_ROWS;

  onKey(key: string): void {
    this.keyPress.emit(key);
  }

  getKeyClass(key: string): string {
    const wide = key === 'Enter' || key === '⌫';
    const widthClass = wide ? 'w-16 text-xs' : 'w-10 text-sm';
    const status = this.keyStates[key.toLowerCase()];
    let colorClass = 'bg-[#818384]';
    if (status === 'correct') colorClass = 'bg-[#538d4e]';
    else if (status === 'present') colorClass = 'bg-[#b59f3b]';
    else if (status === 'absent') colorClass = 'bg-[#3a3a3c]';
    return `${widthClass} ${colorClass}`;
  }
}
