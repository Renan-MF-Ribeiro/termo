import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { ConfigService } from './config.service';

const FALLBACK_WORDS = [
  // 3 letras
  'aco',
  'asa',
  'bar',
  'boa',
  'cal',
  'cor',
  'dar',
  'eco',
  'fim',
  'fio',
  'gol',
  'ida',
  'lei',
  'luz',
  'mal',
  'mar',
  'mel',
  'nao',
  'ovo',
  'paz',
  'rio',
  'sal',
  'sol',
  'uva',
  'ver',
  // 4 letras
  'amor',
  'arte',
  'bola',
  'cara',
  'casa',
  'copo',
  'dica',
  'faca',
  'fogo',
  'gato',
  'hora',
  'ilha',
  'lago',
  'livro',
  'mala',
  'mesa',
  'nome',
  'obra',
  'pato',
  'rato',
  'roda',
  'sino',
  'tela',
  'urso',
  'vela',
  // 5 letras
  'campo',
  'mundo',
  'terra',
  'chuva',
  'pedra',
  'monte',
  'bravo',
  'claro',
  'denso',
  'fluxo',
  'grato',
  'honra',
  'justo',
  'largo',
  'marco',
  'negro',
  'ostra',
  'prata',
  'salvo',
  'valor',
  'vento',
  'amigo',
  'banca',
  'casco',
  'fator',
  'greve',
  'jarro',
  'leite',
  'massa',
  'ordem',
  'papel',
  'sinal',
  'tempo',
  // 6 letras
  'aberto',
  'acesso',
  'amanha',
  'arroz',
  'artigo',
  'baixo',
  'banco',
  'barco',
  'branco',
  'cabeca',
  'cadeia',
  'calado',
  'camera',
  'campo',
  'centro',
  'cidade',
  'cinema',
  'classe',
  'codigo',
  'compra',
  'contra',
  'corpo',
  'costa',
  'Cristo',
  'cultura',
  'debate',
  'defesa',
  'dentro',
  'desejo',
  'direto',
  'diretor',
  // 7 letras
  'abacate',
  'abracao',
  'abaixar',
  'abacaxi',
  'acender',
  'acordar',
  'agreste',
  'alameda',
  'alcance',
  'alegria',
  'almocar',
  'amarelo',
  'amoroso',
  'andante',
  'angular',
  'antigo',
  'apaixao',
  'apetite',
  'apostar',
  'aquario',
  'aranhar',
  'arquivo',
  'arrumar',
  'asfalto',
  'assunto',
  'atacado',
  'atenção',
  'atirar',
  'atrasar',
  'atrever',
  'atraves',
  'aumenta',
  'ausente',
  'avistar',
  'azulejo',
  'bagagem',
  'balance',
  'barbear',
  'barriga',
  'batalha',
  'bebedor',
];

@Injectable({ providedIn: 'root' })
export class WordService {
  private readonly http = inject(HttpClient);
  private readonly configService = inject(ConfigService);

  getRandomWord(): Observable<string> {
    const config = this.configService.config();
    const apiUrl = this.buildApiUrl(config.wordLength, config.difficulty);

    return this.http.get<string[]>(apiUrl).pipe(
      map((words) => {
        // Seleciona uma palavra baseada na data para garantir consistência
        // mas impede que o usuário descubra qual é interceptando a requisição
        const index = this.getDailyIndex(words.length);
        return words[index].toLowerCase();
      }),
      catchError(() => {
        const fallbackWords = this.getFallbackWordsForLength(config.wordLength);
        const index = this.getDailyIndex(fallbackWords.length);
        return of(fallbackWords[index]);
      }),
    );
  }

  /**
   * Constrói a URL da API com base nas configurações
   */
  private buildApiUrl(wordLength: number, difficulty: number): string {
    const baseUrl = 'https://random-word-api.herokuapp.com/word';
    const params: string[] = [
      'number=100', // Number of words to fetch (more words for better randomness)
      `length=${wordLength}`, // Word length
      'lang=pt-br', // Language
    ];

    // Difficulty (only works for number <= 5, but we fetch 100, so API might ignore it)
    // We'll still try to pass it
    if (difficulty >= 1 && difficulty <= 5) {
      params.push(`diff=${difficulty}`);
    }

    return `${baseUrl}?${params.join('&')}`;
  }

  /**
   * Retorna palavras de fallback baseadas no tamanho
   */
  private getFallbackWordsForLength(length: number): string[] {
    const filtered = FALLBACK_WORDS.filter((w) => w.length === length);
    return filtered.length > 0 ? filtered : FALLBACK_WORDS;
  }

  /**
   * Gera um índice baseado na data atual para garantir que todos os usuários
   * tenham a mesma palavra no mesmo dia
   */
  private getDailyIndex(arrayLength: number): number {
    const today = new Date();
    const dateString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

    // Cria um seed baseado na data
    let hash = 0;
    for (let i = 0; i < dateString.length; i++) {
      hash = (hash << 5) - hash + (dateString.codePointAt(i) ?? 0);
      hash = hash & hash; // Convert to 32bit integer
    }

    // Retorna um índice válido
    return Math.abs(hash) % arrayLength;
  }
}
