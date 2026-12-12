import {
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { findGift, type GiftId, type VirtualGift } from '../data/catalog';

type Three = typeof import('three');

/**
 * A slowly turning 3D gift the viewer can drag around.
 * three.js is loaded on demand, so pages without a gift never download it.
 * A gift with `modelUrl` (an uploaded .glb) is shown as that model; otherwise a built-in model is drawn.
 */
@Component({
  selector: 'app-gift-3d',
  template: `
    @if (failed()) {
      <div class="gift3d__fallback" aria-hidden="true">♥</div>
    }
  `,
  host: { class: 'gift3d', role: 'img', '[attr.aria-label]': 'label()' },
})
export class Gift3d implements OnDestroy {
  readonly gift = input.required<GiftId>();
  readonly label = input('');
  /** Allow dragging to turn the model. */
  readonly interactive = input(true);

  protected readonly failed = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private stop?: () => void;
  private ready = signal(false);

  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect(() => {
      const gift = findGift(this.gift());
      if (!this.isBrowser || !this.ready() || !gift) return;
      this.stop?.();
      this.start(gift, this.interactive()).catch(() => this.failed.set(true));
    });
  }

  ngOnDestroy() {
    this.stop?.();
  }

  private async start(gift: VirtualGift, interactive: boolean) {
    const [THREE, { OrbitControls }, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
      import('three/examples/jsm/environments/RoomEnvironment.js'),
      import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
    ]);
    const el = this.host.nativeElement;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.6, 6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const key = new THREE.DirectionalLight(0xffe6ee, 2.2);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0xff4d79, 18, 20);
    rim.position.set(-3, 1, -3);
    scene.add(rim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const model = gift.modelUrl ? await loadModel(gift.modelUrl) : buildModel(THREE, gift, RoundedBoxGeometry);
    fit(THREE, model, 2.4);
    pivot.add(model);
    pivot.add(sparkles(THREE));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enabled = interactive;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 2.2;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.75;

    const resize = () => {
      const w = el.clientWidth || 300;
      const h = el.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    const clock = new THREE.Clock();
    let frame = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      if (!reduceMotion) pivot.position.y = Math.sin(t * 1.4) * 0.08;
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    tick();

    this.stop = () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as import('three').Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => mat.dispose());
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      this.stop = undefined;
    };

    async function loadModel(url: string) {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(url);
      return gltf.scene;
    }
  }
}

/** Scale and centre an object so its largest side is `size`. */
function fit(THREE: Three, obj: import('three').Object3D, size: number) {
  const box = new THREE.Box3().setFromObject(obj);
  const dims = box.getSize(new THREE.Vector3());
  const scale = size / Math.max(dims.x, dims.y, dims.z, 0.001);
  obj.scale.multiplyScalar(scale);
  const centre = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
  obj.position.sub(centre);
}

function sparkles(THREE: Three) {
  const count = 60;
  const pos = new Float32Array(count * 3);
  // Fixed pattern (no randomness) so every render looks the same.
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963;
    const r = 1.6 + ((i * 37) % 10) / 12;
    pos.set([Math.cos(a) * r, ((i * 53) % 40) / 14 - 1.4, Math.sin(a) * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xffc2d4, size: 0.05, transparent: true, opacity: 0.85 }),
  );
}

// ---------- built-in models (replaced by uploaded .glb files once the admin panel exists) ----------

type RoundedBox = typeof import('three/examples/jsm/geometries/RoundedBoxGeometry.js').RoundedBoxGeometry;

function buildModel(THREE: Three, gift: VirtualGift, RoundedBoxGeometry: RoundedBox): import('three').Object3D {
  const color = new THREE.Color(gift.color);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xe6c27a, metalness: 1, roughness: 0.18 });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xe8e8ee, metalness: 1, roughness: 0.15 });
  const gem = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 1.2,
    ior: 2.4,
    iridescence: 0.6,
    flatShading: true,
  });
  const glossy = (c: import('three').ColorRepresentation, rough = 0.25) =>
    new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.1 });
  const g = new THREE.Group();
  const mesh = (geo: import('three').BufferGeometry, mat: import('three').Material) => {
    const m = new THREE.Mesh(geo, mat);
    g.add(m);
    return m;
  };

  switch (gift.shape) {
    case 'heart': {
      const s = new THREE.Shape();
      s.moveTo(0, -1);
      s.bezierCurveTo(-0.2, -0.75, -1.2, -0.25, -1.2, 0.35);
      s.bezierCurveTo(-1.2, 0.9, -0.65, 1.15, -0.35, 1.1);
      s.bezierCurveTo(-0.1, 1.05, 0, 0.85, 0, 0.7);
      s.bezierCurveTo(0, 0.85, 0.1, 1.05, 0.35, 1.1);
      s.bezierCurveTo(0.65, 1.15, 1.2, 0.9, 1.2, 0.35);
      s.bezierCurveTo(1.2, -0.25, 0.2, -0.75, 0, -1);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.35,
        bevelEnabled: true,
        bevelThickness: 0.25,
        bevelSize: 0.2,
        bevelSegments: 12,
        curveSegments: 32,
      });
      geo.center();
      mesh(geo, glossy(color, 0.15));
      break;
    }
    case 'ring': {
      const band = mesh(new THREE.TorusGeometry(1, 0.12, 32, 96), gold);
      band.rotation.x = 0.15;
      const prongs = mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.25, 6), gold);
      prongs.position.y = 1.15;
      const stone = mesh(diamondGeometry(THREE, 0.38), gem);
      stone.position.y = 1.42;
      break;
    }
    case 'diamond': {
      mesh(diamondGeometry(THREE, 1.1), gem);
      break;
    }
    case 'perfume': {
      {
        const glass = new THREE.MeshPhysicalMaterial({
          color: 0xffe4ec, roughness: 0.05, transmission: 0.85, thickness: 0.3, ior: 1.4,
        });
        mesh(new RoundedBoxGeometry(1.5, 1.7, 0.8, 6, 0.18), glass);
        const liquid = mesh(new RoundedBoxGeometry(1.25, 1.2, 0.55, 6, 0.12), glossy(color, 0.1));
        liquid.position.y = -0.18;
      }
      const neck = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 24), gold);
      neck.position.y = 0.97;
      const cap = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.55, 32), gold);
      cap.position.y = 1.35;
      const bow = mesh(new THREE.TorusGeometry(0.22, 0.06, 12, 32), glossy(0xb3122e));
      bow.position.set(0, 1.75, 0);
      break;
    }
    case 'lipstick': {
      const base = mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 40), gold);
      base.position.y = -0.7;
      const ring = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.12, 40), glossy(0x1d1a1b, 0.3));
      ring.position.y = -0.02;
      const sleeve = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 40), gold);
      sleeve.position.y = 0.3;
      const bullet = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 40), glossy(color, 0.2));
      bullet.position.y = 0.95;
      // Angled tip: a tilted flattened sphere caps the bullet.
      const tip = mesh(new THREE.SphereGeometry(0.3, 32, 16), glossy(color, 0.2));
      tip.scale.set(1, 0.45, 1);
      tip.position.y = 1.42;
      tip.rotation.z = 0.5;
      break;
    }
    case 'bag': {
      const leather = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 0.4, sheenColor: 0xffd6e2 });
      {
        mesh(new RoundedBoxGeometry(2.2, 1.5, 0.8, 6, 0.2), leather);
        const flap = mesh(
          new RoundedBoxGeometry(2.24, 0.75, 0.1, 6, 0.05),
          new THREE.MeshPhysicalMaterial({ color: color.clone().multiplyScalar(0.85), roughness: 0.5 }),
        );
        flap.position.set(0, 0.42, 0.42);
      }
      const clasp = mesh(new THREE.BoxGeometry(0.34, 0.24, 0.08), gold);
      clasp.position.set(0, 0.08, 0.48);
      const handle = mesh(new THREE.TorusGeometry(0.62, 0.06, 16, 48, Math.PI), gold);
      handle.position.y = 0.75;
      break;
    }
    case 'car': {
      const side = new THREE.Shape();
      side.moveTo(-2, 0.15);
      side.lineTo(-2.05, 0.55);
      side.bezierCurveTo(-1.95, 0.75, -1.5, 0.8, -1.1, 0.82);
      side.bezierCurveTo(-0.7, 1.35, 0.3, 1.4, 0.75, 0.9);
      side.bezierCurveTo(1.3, 0.85, 1.9, 0.75, 2.05, 0.5);
      side.lineTo(2, 0.15);
      side.lineTo(-2, 0.15);
      const body = new THREE.ExtrudeGeometry(side, {
        depth: 1.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 24,
      });
      body.translate(0, 0, -0.75);
      mesh(body, new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.25, clearcoat: 1 }));
      const glass = new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.05, metalness: 0.2 });
      const win = mesh(new THREE.SphereGeometry(0.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass);
      win.scale.set(1.2, 0.55, 1.08);
      win.position.set(-0.15, 0.82, 0);
      const tyre = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 });
      for (const [x, z] of [[-1.3, 0.8], [1.3, 0.8], [-1.3, -0.8], [1.3, -0.8]]) {
        const w = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 32), tyre);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, 0.2, z);
        const rim = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 16), silver);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(x, 0.2, z);
      }
      for (const z of [0.5, -0.5]) {
        const light = mesh(
          new THREE.SphereGeometry(0.1, 16, 8),
          new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 2 }),
        );
        light.position.set(2.08, 0.5, z);
      }
      g.rotation.y = -0.5;
      break;
    }
  }
  return g;
}

/** A brilliant-cut stone: flat-shaded lathe of crown and pavilion. */
function diamondGeometry(THREE: Three, r: number) {
  const pts = [
    new THREE.Vector2(0, -r * 1.05),
    new THREE.Vector2(r, 0),
    new THREE.Vector2(r * 0.98, r * 0.08),
    new THREE.Vector2(r * 0.6, r * 0.42),
    new THREE.Vector2(0, r * 0.42),
  ];
  return new THREE.LatheGeometry(pts, 12);
}
