import { Component, Output, EventEmitter, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { KeyState } from '../../models/game.model';

const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['Enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫'],
];

@Component({
  selector: 'app-keyboard',
  standalone: true,
  imports: [NgClass],
  templateUrl: './keyboard.component.html',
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
    const widthClass = wide
      ? 'flex-[1.5] min-w-[3.5rem] sm:min-w-[4rem] text-xs'
      : 'flex-1 min-w-[1.75rem] sm:min-w-[2.5rem] text-sm';
    const status = this.keyStates[key.toLowerCase()];
    let colorClass =
      'bg-gradient-to-br from-[#c4b9a8] to-[#b0a595] hover:from-[#d1c7b5] hover:to-[#bdb3a2] text-[#4a443a]';
    if (status === 'correct') {
      colorClass =
        'bg-gradient-to-br from-[#acc59d] to-[#98b389] hover:from-[#b8d1a7] hover:to-[#a4bf93] shadow-[0_0_15px_rgba(172,197,157,0.4)] text-[#2a3825]';
    } else if (status === 'present') {
      colorClass =
        'bg-gradient-to-br from-[#dad061] to-[#c7bd54] hover:from-[#e4da6d] hover:to-[#d1c760] shadow-[0_0_15px_rgba(218,208,97,0.4)] text-[#3d3a1e]';
    } else if (status === 'absent') {
      colorClass =
        'bg-gradient-to-br from-[#998f7e] to-[#857b6b] hover:from-[#a69c89] hover:to-[#928876] text-white';
    }
    return `${widthClass} ${colorClass}`;
  }
}
