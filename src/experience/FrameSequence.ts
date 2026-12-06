import { asset } from '@/config/site';
import { filme as filmePadrao } from '@/config/midia';

type Config = { pasta: string; prefixo: string; digitos: number; extensao: string; total: number };

/**
 * Desenha quadros do filme 3D num <canvas>, controlados pela rolagem.
 * Os quadros são baixados sob demanda (por intervalo) e o desenho usa
 * "cover" para preencher a tela sem deformar.
 */
export class FrameSequence {
  private imgs: (HTMLImageElement | null)[];
  private prontos = new Set<number>();
  private ctx: CanvasRenderingContext2D;
  private atual = -1;
  private pedido = -1;

  /** encaixe: 'cobrir' preenche a tela; 'conter' mostra o quadro inteiro (ex.: nome no celular). */
  encaixe: 'cobrir' | 'conter' = 'cobrir';
  /** fatia horizontal do quadro a usar (0–1), para aproximar o assunto */
  recorteX: [number, number] = [0, 1];

  constructor(private canvas: HTMLCanvasElement, private filme: Config = filmePadrao) {
    this.imgs = new Array(filme.total).fill(null);
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.redimensionar();
  }

  private url(i: number) {
    return asset(`${this.filme.pasta}/${this.filme.prefixo}${String(i).padStart(this.filme.digitos, '0')}.${this.filme.extensao}`);
  }

  /** Baixa um intervalo de quadros (primeiro em passos largos, depois o resto). */
  carregar([a, b]: [number, number]) {
    const ordem: number[] = [];
    for (let passo of [8, 4, 2, 1]) for (let i = a; i <= b; i += passo) if (!ordem.includes(i)) ordem.push(i);
    ordem.forEach((i) => {
      if (this.imgs[i]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = this.url(i);
      img.onload = () => {
        this.prontos.add(i);
        if (this.pedido >= 0 && Math.abs(i - this.pedido) < Math.abs(this.atual - this.pedido)) this.desenhar(this.pedido, true);
      };
      this.imgs[i] = img;
    });
  }

  private maisProximo(i: number) {
    if (this.prontos.has(i)) return i;
    for (let d = 1; d < this.filme.total; d++) {
      if (this.prontos.has(i - d)) return i - d;
      if (this.prontos.has(i + d)) return i + d;
    }
    return -1;
  }

  redimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const i = this.pedido;
    this.atual = -1;
    if (i >= 0) this.desenhar(i, true);
  }

  desenhar(i: number, forcar = false) {
    i = Math.max(0, Math.min(this.filme.total - 1, Math.round(i)));
    this.pedido = i;
    const j = this.maisProximo(i);
    if (j < 0 || (j === this.atual && !forcar)) return;
    const img = this.imgs[j]!;
    const { width: W, height: H } = this.canvas;
    const sx = img.naturalWidth * this.recorteX[0];
    const sw = img.naturalWidth * (this.recorteX[1] - this.recorteX[0]);
    const sh = img.naturalHeight;
    const k = this.encaixe === 'conter' ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh);
    if (this.encaixe === 'conter') {
      this.ctx.fillStyle = '#0A2842';
      this.ctx.fillRect(0, 0, W, H);
    }
    const w = sw * k;
    const h = sh * k;
    this.ctx.drawImage(img, sx, 0, sw, sh, (W - w) / 2, (H - h) / 2, w, h);
    this.atual = j;
  }

  /** Progresso 0–1 dentro de um intervalo de quadros. */
  tocar([a, b]: [number, number], p: number) {
    this.desenhar(a + (b - a) * Math.max(0, Math.min(1, p)));
  }
}
