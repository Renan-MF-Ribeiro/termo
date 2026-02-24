import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ShareService {
  async captureElement(element: HTMLElement): Promise<string> {
    const html2canvas = (await import('html2canvas')).default;

    // Aguarda um momento para garantir que todos os estilos foram aplicados
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Aguarda o carregamento de todas as fontes
    if (document.fonts) {
      await document.fonts.ready;
    }

    const canvas = await html2canvas(element, {
      backgroundColor: '#776c5a',
      scale: 3,
      useCORS: true,
      allowTaint: true,
      logging: true,
      foreignObjectRendering: false,
      // Força o reflow dos elementos antes de capturar
      onclone: (clonedDoc, clonedElement) => {
        try {
          // Busca por todas as divs que representam células do jogo
          const allCells = clonedElement.querySelectorAll(
            'div[class*="flex"][class*="items-center"][class*="justify-center"]',
          );

          allCells.forEach((cell: any) => {
            // Verifica se é uma célula de jogo (tem classes de tamanho)
            if (
              cell.className &&
              (cell.className.includes('w-8') ||
                cell.className.includes('w-10') ||
                cell.className.includes('w-14'))
            ) {
              // Remove apenas o texto, mantém todos os estilos
              while (cell.firstChild) {
                cell.removeChild(cell.firstChild);
              }
            }
          });
        } catch (error) {
          console.error('Erro ao processar células:', error);
        }
      },
    });
    return canvas.toDataURL('image/png');
  }

  async copyToClipboard(dataUrl: string): Promise<void> {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  }

  downloadImage(dataUrl: string, filename = 'termo-resultado.png'): void {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    link.remove();
  }
}
