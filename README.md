# Termo 🟩🟨⬛

Clone brasileiro do [Wordle](https://www.nytimes.com/games/wordle/index.html) inspirado no [term.ooo](https://term.ooo/), construído com **Angular 21**, PWA, Tailwind CSS e PrimeNG.

## Tecnologias

| Tecnologia | Versão |
|---|---|
| [Angular](https://angular.dev/) | **21** (standalone components, signals) |
| [Angular PWA](https://angular.dev/ecosystem/service-workers) | 21 |
| [Tailwind CSS](https://tailwindcss.com/) | 4 |
| [PrimeNG](https://primeng.org/) | 21 |
| [TypeScript](https://www.typescriptlang.org/) | 5.9 |

## Funcionalidades

- 🟩🟨⬛ Lógica de coloração de letras (correto / presente / ausente)
- ⌨️ Teclado virtual + suporte ao teclado físico
- 💾 Progresso e status persistidos no **localStorage**
- 🔄 Botão **Reiniciar** – gera uma nova palavra via API
- 📤 Compartilhamento – captura o tabuleiro como imagem PNG (copiar ou baixar), com e sem as letras preenchidas
- 🌐 **PWA** – instalável, funciona offline com fallback de palavras
- 🚀 Pronto para deploy na **Vercel**

## Palavras

As palavras são obtidas da API pública:

```
GET https://random-word-api.herokuapp.com/word?number=1&length=5&lang=pt
```

Em caso de falha, uma lista de fallback embutida é utilizada.

## Iniciando o servidor de desenvolvimento

```bash
npm install
npm start
```

Abra `http://localhost:4200/` no navegador.

## Build de produção

```bash
npm run build
```

Os artefatos ficam em `dist/termo-app/browser/`.

## Deploy na Vercel

O arquivo `vercel.json` já está configurado:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist/termo-app/browser",
  "framework": "angular"
}
```

Basta conectar o repositório na [Vercel](https://vercel.com/) e o deploy é automático.

## Testes

```bash
npm test
```
