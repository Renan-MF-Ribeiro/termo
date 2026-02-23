import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';

const FALLBACK_WORDS = [
  'campo', 'mundo', 'terra', 'chuva', 'pedra', 'monte',
  'bravo', 'claro', 'denso', 'fluxo', 'grato', 'honra',
  'justo', 'largo', 'marco', 'negro', 'ostra', 'prata',
  'salvo', 'valor', 'vento', 'amigo', 'banca', 'casco',
  'fator', 'greve', 'jarro', 'leite', 'massa', 'ordem',
  'papel', 'sinal', 'tempo', 'areia', 'barco', 'certo',
  'delta', 'fundo', 'garra', 'humor', 'ideia', 'laser',
  'menor', 'norte', 'piano', 'radar', 'sabre', 'tigre',
  'ultra', 'vapor', 'zebra', 'limpo', 'sorte', 'calma',
  'bloco', 'pingo', 'grilo', 'falso', 'milho', 'nariz',
  'palco', 'banco', 'verso', 'clipe', 'forte', 'juízo'
];

@Injectable({ providedIn: 'root' })
export class WordService {
  private http = inject(HttpClient);
  private apiUrl = 'https://random-word-api.herokuapp.com/word?number=1&length=5&lang=pt';

  getRandomWord(): Observable<string> {
    return this.http.get<string[]>(this.apiUrl).pipe(
      map(words => words[0].toLowerCase()),
      catchError(() => {
        const word = FALLBACK_WORDS[Math.floor(Math.random() * FALLBACK_WORDS.length)];
        return of(word);
      })
    );
  }
}
