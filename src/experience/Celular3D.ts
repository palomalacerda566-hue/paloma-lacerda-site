import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Celular 3D procedural (sem modelos externos), no mesmo alumínio champanhe
 * do notebook. Traseira com três lentes e LED de flash; a tela mostra a
 * câmera com a foto recém-tirada. Desenha só enquanto está visível.
 */
export class Celular3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  private raiz = new THREE.Group();
  private ledMat: THREE.MeshStandardMaterial;
  private brilho: THREE.Sprite;
  private luzFlash = new THREE.PointLight('#fff6ea', 0, 8, 1.5);
  private telaCanvas = document.createElement('canvas');
  private telaTex: THREE.CanvasTexture;
  private telaMat: THREE.MeshBasicMaterial;
  private foto: HTMLImageElement | null = null;
  private raf = 0;
  private visivel = false;
  private t0 = performance.now();

  /** giro: 0 = tela para o visitante, π = traseira (câmera) para o visitante. */
  estado = { giro: Math.PI, inclinacao: 0.12, rolagem: -0.08, flash: 0, tela: 0 };

  constructor(private canvas: HTMLCanvasElement, leve = false, fotoUrl?: string) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !leve });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1.5 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const W = 1.5, H = 3.1, P = 0.16;
    const aluminio = new THREE.MeshPhysicalMaterial({ color: '#d8bfae', metalness: 0.9, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 });
    const vidroTras = new THREE.MeshPhysicalMaterial({ color: '#e9d6c8', metalness: 0.2, roughness: 0.18, clearcoat: 1 });
    const preto = new THREE.MeshStandardMaterial({ color: '#0d0a0c', metalness: 0.4, roughness: 0.3 });

    // corpo e traseira de vidro
    this.raiz.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, P, 8, 0.2), aluminio));
    const tras = new THREE.Mesh(new RoundedBoxGeometry(W - 0.08, H - 0.08, 0.01, 6, 0.18), vidroTras);
    tras.position.z = -P / 2 - 0.002;
    this.raiz.add(tras);

    // módulo de câmera (traseira, canto superior esquerdo visto de trás)
    const modulo = new THREE.Group();
    modulo.add(new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.66, 0.05, 6, 0.14), vidroTras));
    const lente = (x: number, y: number) => {
      const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 40), aluminio);
      anel.rotation.x = Math.PI / 2;
      anel.position.set(x, y, -0.04);
      const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.065, 40), new THREE.MeshPhysicalMaterial({ color: '#05060a', metalness: 0.6, roughness: 0.05, clearcoat: 1, iridescence: 0.6 }));
      vidro.rotation.x = Math.PI / 2;
      vidro.position.set(x, y, -0.045);
      modulo.add(anel, vidro);
    };
    lente(-0.15, 0.15);
    lente(-0.15, -0.15);
    lente(0.15, 0);
    this.ledMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#fff6ea', emissiveIntensity: 0.05 });
    const led = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), this.ledMat);
    led.rotation.x = Math.PI / 2;
    led.position.set(0.17, 0.2, -0.04);
    modulo.add(led);
    modulo.position.set(W / 2 - 0.42, H / 2 - 0.42, -P / 2 - 0.02);
    this.raiz.add(modulo);

    // brilho do flash (sprite aditivo) e luz que acende a cena
    const gc = document.createElement('canvas');
    gc.width = gc.height = 256;
    const g = gc.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.18, 'rgba(255,246,230,0.85)');
    grad.addColorStop(1, 'rgba(255,230,210,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    this.brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
    this.brilho.position.set(0.17, 0.2, -0.12);
    modulo.add(this.brilho);
    this.luzFlash.position.set(0.17, 0.2, -0.6);
    modulo.add(this.luzFlash);

    // frente: moldura preta e tela
    const frente = new THREE.Mesh(new RoundedBoxGeometry(W - 0.06, H - 0.06, 0.01, 6, 0.17), preto);
    frente.position.z = P / 2 + 0.002;
    this.raiz.add(frente);
    this.telaCanvas.width = 540;
    this.telaCanvas.height = 1140;
    this.telaTex = new THREE.CanvasTexture(this.telaCanvas);
    this.telaTex.colorSpace = THREE.SRGBColorSpace;
    this.telaMat = new THREE.MeshBasicMaterial({ map: this.telaTex, toneMapped: false, color: new THREE.Color(0, 0, 0) });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, H - 0.16), this.telaMat);
    tela.position.z = P / 2 + 0.009;
    this.raiz.add(tela);

    // luzes
    const chave = new THREE.DirectionalLight('#fff1e2', 1.6);
    chave.position.set(3, 5, 6);
    const recorte = new THREE.DirectionalLight('#ff8fb0', 1);
    recorte.position.set(-4, 2, -5);
    this.scene.add(chave, recorte, new THREE.AmbientLight('#ffffff', 0.3), this.raiz);
    this.camera.position.set(0, 0, 8.4);
    this.camera.lookAt(0, 0, 0);

    this.desenharTela();
    if (fotoUrl) {
      const i = new Image();
      i.onload = () => {
        this.foto = i;
        this.desenharTela();
        this.render();
      };
      i.src = fotoUrl;
    }
    this.redimensionar();
  }

  /** Tela no modo câmera, com a foto recém-tirada em destaque. */
  private desenharTela() {
    const c = this.telaCanvas, g = c.getContext('2d')!;
    const w = c.width, h = c.height;
    g.fillStyle = '#0b0a0d';
    g.fillRect(0, 0, w, h);
    const fy = 190, fh = 720;
    if (this.foto) {
      const r = Math.max(w / this.foto.width, fh / this.foto.height);
      const sw = w / r, sh = fh / r;
      g.drawImage(this.foto, (this.foto.width - sw) / 2, (this.foto.height - sh) / 2, sw, sh, 0, fy, w, fh);
    } else {
      g.fillStyle = '#3a0306';
      g.fillRect(0, fy, w, fh);
    }
    // grade da câmera
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      g.beginPath(); g.moveTo((w / 3) * i, fy); g.lineTo((w / 3) * i, fy + fh); g.stroke();
      g.beginPath(); g.moveTo(0, fy + (fh / 3) * i); g.lineTo(w, fy + (fh / 3) * i); g.stroke();
    }
    // barra superior: flash ligado
    g.fillStyle = '#f2c14e';
    g.font = '600 34px sans-serif';
    g.textAlign = 'left';
    g.fillText('⚡ ON', 36, 120);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.textAlign = 'center';
    g.font = '600 26px sans-serif';
    g.fillText('FOTO', w / 2, 990);
    // obturador
    g.beginPath(); g.arc(w / 2, 1060, 52, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.arc(w / 2, 1060, 62, 0, Math.PI * 2); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke();
    // miniatura da última foto
    if (this.foto) {
      g.save();
      g.beginPath(); g.roundRect(48, 1020, 80, 80, 12); g.clip();
      g.drawImage(this.foto, 0, 0, this.foto.width, this.foto.height, 48, 1020, 80, 80);
      g.restore();
    }
    this.telaTex.needsUpdate = true;
  }

  redimensionar() {
    const w = this.canvas.clientWidth || 300;
    const h = this.canvas.clientHeight || 300;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  render() {
    const e = this.estado;
    const t = (performance.now() - this.t0) / 1000;
    const flutua = this.visivel ? Math.sin(t * 1.1) * 0.05 : 0;
    this.raiz.position.y = flutua;
    this.raiz.rotation.set(e.inclinacao, e.giro + (this.visivel ? Math.sin(t * 0.7) * 0.05 : 0), e.rolagem);
    const f = Math.max(0, Math.min(1, e.flash));
    this.ledMat.emissiveIntensity = 0.05 + f * 40;
    this.brilho.material.opacity = f;
    this.brilho.scale.setScalar(0.4 + f * 3.6);
    this.luzFlash.intensity = f * 30;
    const b = Math.max(0, Math.min(1, e.tela));
    this.telaMat.color.setRGB(b, b, b);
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
