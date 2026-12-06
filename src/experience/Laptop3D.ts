import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type TelaConteudo =
  | { tipo: 'apagada' }
  | { tipo: 'marca' }
  | { tipo: 'servico'; numero: string; nome: string; sub: string }
  | { tipo: 'cinema' };

/**
 * Notebook 3D procedural (sem modelos externos): alumínio champanhe,
 * tampa articulada, tela com conteúdo desenhado e brilho que ilumina a cena.
 * Renderiza só quando algo muda ou enquanto está visível (flutuação suave).
 */
export class Laptop3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private raiz = new THREE.Group();
  private tampa = new THREE.Group();
  private telaMat: THREE.MeshBasicMaterial;
  private telaCanvas = document.createElement('canvas');
  private telaTex: THREE.CanvasTexture;
  private luzTela = new THREE.PointLight('#ffd9c2', 0, 12, 1.6);
  private sombra: THREE.Mesh;
  private raf = 0;
  private visivel = false;
  private t0 = performance.now();
  private fontes: { titulo: string; serif: string; texto: string };
  private conteudo: TelaConteudo = { tipo: 'apagada' };
  private imgCinema: HTMLImageElement | null = null;

  setImagemCinema(url: string) {
    const i = new Image();
    i.onload = () => {
      this.imgCinema = i;
      if (this.conteudo.tipo === 'cinema') {
        this.desenharTela();
        this.render();
      }
    };
    i.src = url;
  }

  /** Estado controlado pela rolagem. */
  estado = { abertura: 0, brilho: 0, giro: -0.9, inclinacao: 0.35, y: -1.2, escala: 1, mergulho: 0, x: 0 };

  constructor(private canvas: HTMLCanvasElement, leve = false) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !leve, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1.25 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const css = getComputedStyle(document.documentElement);
    this.fontes = {
      titulo: css.getPropertyValue('--f-titulo').trim() || 'Arial',
      serif: css.getPropertyValue('--f-editorial').trim() || 'Georgia',
      texto: css.getPropertyValue('--f-texto').trim() || 'Arial',
    };

    // Materiais
    const aluminio = new THREE.MeshPhysicalMaterial({ color: '#d8bfae', metalness: 0.92, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.25 });
    const moldura = new THREE.MeshStandardMaterial({ color: '#120d10', metalness: 0.3, roughness: 0.4 });

    // Base
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.12, 2.25, 6, 0.06), aluminio);
    base.position.set(0, 0.06, 0);
    this.raiz.add(base);
    const teclas = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.95), new THREE.MeshStandardMaterial({ map: this.texturaTeclado(), metalness: 0.1, roughness: 0.8 }));
    teclas.rotation.x = -Math.PI / 2;
    teclas.position.set(0, 0.121, -0.35);
    this.raiz.add(teclas);
    const trackpad = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.01, 0.62, 3, 0.04), new THREE.MeshPhysicalMaterial({ color: '#cdb3a2', metalness: 0.85, roughness: 0.22 }));
    trackpad.position.set(0, 0.12, 0.62);
    this.raiz.add(trackpad);

    // Tampa (pivô na dobradiça, borda de trás)
    const casca = new THREE.Mesh(new RoundedBoxGeometry(3.3, 2.15, 0.07, 6, 0.035), aluminio);
    casca.position.set(0, 1.075, -0.035);
    this.tampa.add(casca);
    const borda = new THREE.Mesh(new THREE.PlaneGeometry(3.18, 2.03), moldura);
    borda.position.set(0, 1.075, 0.0015);
    this.tampa.add(borda);
    this.telaCanvas.width = 1280;
    this.telaCanvas.height = 800;
    this.telaTex = new THREE.CanvasTexture(this.telaCanvas);
    this.telaTex.colorSpace = THREE.SRGBColorSpace;
    this.telaTex.anisotropy = 4;
    this.telaMat = new THREE.MeshBasicMaterial({ map: this.telaTex, toneMapped: false, color: new THREE.Color(0, 0, 0) });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.9), this.telaMat);
    tela.position.set(0, 1.09, 0.003);
    this.tampa.add(tela);
    this.luzTela.position.set(0, 1.1, 0.8);
    this.tampa.add(this.luzTela);
    this.tampa.position.set(0, 0.12, -1.1);
    this.raiz.add(this.tampa);

    // Sombra de contato
    const sc = document.createElement('canvas');
    sc.width = sc.height = 256;
    const g = sc.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, 'rgba(40,10,20,0.45)');
    grad.addColorStop(1, 'rgba(40,10,20,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2;
    this.sombra.position.y = -0.01;
    this.raiz.add(this.sombra);

    // Luzes: chave quente, recorte rosa
    const chave = new THREE.DirectionalLight('#fff1e2', 1.6);
    chave.position.set(3, 6, 5);
    this.scene.add(chave);
    const recorte = new THREE.DirectionalLight('#ff8fb0', 0.9);
    recorte.position.set(-5, 2, -4);
    this.scene.add(recorte);
    this.scene.add(new THREE.AmbientLight('#ffffff', 0.25));

    this.scene.add(this.raiz);
    this.camera.position.set(0, 2.6, 8.4);
    this.camera.lookAt(0, 0.9, 0);

    this.desenharTela();
    this.redimensionar();
  }

  private texturaTeclado() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 360;
    const g = c.getContext('2d')!;
    g.fillStyle = '#c9ad9b';
    g.fillRect(0, 0, c.width, c.height);
    const linhas = 5, cols = 14, gap = 8;
    const kw = (c.width - gap * (cols + 1)) / cols, kh = (c.height - gap * (linhas + 1)) / linhas;
    g.fillStyle = '#1d1518';
    for (let r = 0; r < linhas; r++)
      for (let k = 0; k < cols; k++) {
        if (r === linhas - 1 && k > 3 && k < 10) continue;
        g.beginPath();
        g.roundRect(gap + k * (kw + gap), gap + r * (kh + gap), kw, kh, 8);
        g.fill();
      }
    g.beginPath();
    g.roundRect(gap + 4 * (kw + gap), gap + (linhas - 1) * (kh + gap), kw * 6 + gap * 5, kh, 8);
    g.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  setConteudo(c: TelaConteudo) {
    if (JSON.stringify(c) === JSON.stringify(this.conteudo)) return;
    this.conteudo = c;
    this.desenharTela();
    this.render();
  }

  private desenharTela() {
    const g = this.telaCanvas.getContext('2d')!;
    const W = this.telaCanvas.width, H = this.telaCanvas.height;
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0A2842');
    bg.addColorStop(1, '#450107');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    // brilho dourado
    const glow = g.createRadialGradient(W * 0.8, H * 0.15, 10, W * 0.8, H * 0.15, W * 0.6);
    glow.addColorStop(0, 'rgba(234,160,96,0.35)');
    glow.addColorStop(1, 'rgba(234,160,96,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    const c = this.conteudo;
    g.textBaseline = 'alphabetic';
    if (c.tipo === 'marca' || c.tipo === 'apagada') {
      g.fillStyle = '#FCDCC2';
      g.font = `italic 900 150px ${this.fontes.titulo}`;
      g.textAlign = 'center';
      g.fillText('PALOMA', W / 2, H / 2 - 10);
      g.fillStyle = '#F4B42A';
      g.fillText('LACERDA', W / 2, H / 2 + 140);
      g.fillStyle = '#EAA060';
      g.font = `600 30px ${this.fontes.texto}`;
      g.fillText('ESTRATÉGIA  •  CRIATIVIDADE  •  NEGÓCIOS', W / 2, H / 2 + 230);
    } else if (c.tipo === 'cinema' && this.imgCinema) {
      const im = this.imgCinema;
      const k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      g.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
    } else if (c.tipo === 'servico') {
      g.textAlign = 'left';
      g.fillStyle = '#EAA060';
      g.font = `italic 500 120px ${this.fontes.serif}`;
      g.fillText(c.numero, 110, 250);
      g.fillStyle = '#FDF6EE';
      g.font = `italic 900 140px ${this.fontes.titulo}`;
      g.fillText(c.nome, 104, 450, W - 210);
      g.fillStyle = '#F6E4DF';
      g.font = `italic 500 64px ${this.fontes.serif}`;
      g.fillText(c.sub, 110, 560, W - 220);
      g.strokeStyle = 'rgba(234,160,96,0.7)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(110, 640);
      g.lineTo(520, 640);
      g.stroke();
    }
    this.telaTex.needsUpdate = true;
  }

  redimensionar() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // em telas estreitas, afasta a câmera para o notebook caber
    this.camera.fov = w / h < 0.8 ? 46 : 30;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  render() {
    const e = this.estado;
    const t = (performance.now() - this.t0) / 1000;
    const flutua = this.visivel ? Math.sin(t * 0.8) * 0.04 : 0;
    this.raiz.position.set(e.x, e.y + flutua, 0);
    this.raiz.rotation.set(e.inclinacao * (1 - e.mergulho), e.giro * (1 - e.mergulho), 0);
    this.raiz.scale.setScalar(e.escala);
    // tampa: fechada = deitada sobre a base (+90°), aberta = ~ -18° para trás
    // dobradiça: fechada = +90° (deitada sobre o teclado); aberta = levemente para trás
    this.tampa.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.3, e.abertura);
    const b = Math.max(0, Math.min(1, e.brilho));
    this.telaMat.color.setRGB(b, b, b);
    this.luzTela.intensity = b * 6;
    (this.sombra.material as THREE.MeshBasicMaterial).opacity = 1 - e.mergulho;
    // mergulho: câmera entra na tela
    const alvo = new THREE.Vector3(e.x, e.y + 1.2 * e.escala, 0);
    const p0 = new THREE.Vector3(0, 2.6, 8.4);
    const p1 = new THREE.Vector3(e.x, e.y + 1.2 * e.escala, 1.05 * e.escala);
    const m = e.mergulho * e.mergulho * (3 - 2 * e.mergulho);
    this.camera.position.lerpVectors(p0, p1, m);
    this.camera.lookAt(new THREE.Vector3(0, 0.9, 0).lerp(alvo, Math.min(1, m * 1.4)));
    this.renderer.render(this.scene, this.camera);
  }

  setVisivel(v: boolean) {
    if (v === this.visivel) return;
    this.visivel = v;
    cancelAnimationFrame(this.raf);
    if (v) {
      const loop = () => {
        this.render();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
  }

  destruir() {
    cancelAnimationFrame(this.raf);
    this.renderer.dispose();
  }
}
