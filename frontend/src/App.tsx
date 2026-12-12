import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  PanelsTopLeft,
  Layers3,
  Clock3,
  Box,
  Sparkles,
  ArrowUpRight,
  SlidersHorizontal,
  Palette,
  Ruler,
  RotateCcw,
  Undo2,
  Redo2,
  Trash2,
  FolderOpen,
  Download,
  User,
  LogIn,
  LogOut,
  ShieldCheck,
  X,
  Cloud,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://127.0.0.1:8000';

type Dimensions = {
  width: string;
  height: string;
  depth: string;
};

type ShapeType = 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus';
type SceneObject = {
  id: string;
  name: string;
  shape: ShapeType;
  color: string;
  dimensions: Dimensions;
  position: {
    x: number;
    y: number;
    z: number;
  };
  imageTexture?: string;
};
type HistoryMeshSnapshot = {
  id: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  castShadow: boolean;
  receiveShadow: boolean;
};

type SceneHistorySnapshot = {
  objects: SceneObject[];
  selectedId: string | null;
  meshes: HistoryMeshSnapshot[];
};

type ActiveView = 'studio' | 'creations' | 'profile' | 'recent';
type AuthUser = {
  id: number;
  email: string;
  created_at?: string;
};

type SavedCreation = {
  id: number;
  user_id?: number;
  name: string;
  shape: ShapeType;
  object_type?: string;
  color: string;
  dimensions: Dimensions;
  prompt: string;
  creation_data?: string;
  created_at?: string;
  updated_at?: string;
};

function baseDimensionsForShape(shape: ShapeType): Dimensions {
  switch (shape) {
    case 'sphere':
      return { width: '1.80', height: '1.80', depth: '1.80' };
    case 'cylinder':
      return { width: '1.50', height: '1.50', depth: '1.50' };
    case 'cone':
      return { width: '1.70', height: '1.70', depth: '1.70' };
    case 'torus':
      return { width: '2.16', height: '2.16', depth: '0.56' };
    case 'cube':
    default:
      return { width: '1.50', height: '1.50', depth: '1.50' };
  }
}

// Convert English, Hindi and Hinglish prompts into easy-to-match words.
// NFC normalization keeps Hindi characters in a consistent Unicode form.
function normalizePrompt(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize('NFC')
    .replace(/[.,!?;:()[\]{}"'Ã˜Å’Ã˜â€ºÃ˜Å¸]/g, ' ')
    .replace(/[Ã¢â‚¬â€œÃ¢â‚¬â€-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Match complete words so a short word does not accidentally match
// an unrelated word that happens to contain the same letters.
function promptHasAny(words: Set<string>, terms: string[]): boolean {
  return terms.some((term) => words.has(term));
}

// Match both single words and multi-word phrases using whole-word boundaries.
function promptHasAnyText(normalizedText: string, terms: string[]): boolean {
  const paddedText = ` ${normalizedText} `;
  return terms.some((term) => {
    const normalizedTerm = normalizePrompt(term);
    return normalizedTerm.length > 0 && paddedText.includes(` ${normalizedTerm} `);
  });
}

// Multi-word colours are listed before single-word blue/green so phrases like
// "sky blue" and "light green" match before "blue" and "green".
const COLOR_MODIFIER_RULES: ReadonlyArray<readonly [string, string[]]> = [
  ['#87CEEB', ['sky blue', 'skyblue', 'aasmani neela', 'asmani neela', 'Ã Â¤â€ Ã Â¤Â¸Ã Â¤Â®Ã Â¤Â¾Ã Â¤Â¨Ã Â¥â‚¬ Ã Â¤Â¨Ã Â¥â‚¬Ã Â¤Â²Ã Â¤Â¾']],
  ['#90EE90', ['light green', 'lightgreen', 'halka hara', 'Ã Â¤Â¹Ã Â¤Â²Ã Â¥ÂÃ Â¤â€¢Ã Â¤Â¾ Ã Â¤Â¹Ã Â¤Â°Ã Â¤Â¾']],
  ['#FF0000', ['red', 'laal', 'Ã Â¤Â²Ã Â¤Â¾Ã Â¤Â²']],
  ['#0000FF', ['blue', 'neela', 'nila', 'Ã Â¤Â¨Ã Â¥â‚¬Ã Â¤Â²Ã Â¤Â¾', 'Ã Â¤Â¨Ã Â¥â‚¬Ã Â¤Â²Ã Â¥â‚¬']],
  ['#008000', ['green', 'hara', 'Ã Â¤Â¹Ã Â¤Â°Ã Â¤Â¾', 'Ã Â¤Â¹Ã Â¤Â°Ã Â¥â‚¬']],
  ['#FFFF00', ['yellow', 'peela', 'Ã Â¤ÂªÃ Â¥â‚¬Ã Â¤Â²Ã Â¤Â¾', 'Ã Â¤ÂªÃ Â¥â‚¬Ã Â¤Â²Ã Â¥â‚¬']],
  ['#FFA500', ['orange', 'narangi', 'Ã Â¤Â¨Ã Â¤Â¾Ã Â¤Â°Ã Â¤â€šÃ Â¤â€”Ã Â¥â‚¬']],
  ['#800080', ['purple', 'baingani', 'jamuni', 'Ã Â¤Â¬Ã Â¥Ë†Ã Â¤â€šÃ Â¤â€”Ã Â¤Â¨Ã Â¥â‚¬', 'Ã Â¤Å“Ã Â¤Â¾Ã Â¤Â®Ã Â¥ÂÃ Â¤Â¨Ã Â¥â‚¬']],
  ['#000000', ['black', 'kala', 'Ã Â¤â€¢Ã Â¤Â¾Ã Â¤Â²Ã Â¤Â¾', 'Ã Â¤â€¢Ã Â¤Â¾Ã Â¤Â²Ã Â¥â‚¬']],
  ['#FFFFFF', ['white', 'safed', 'Ã Â¤Â¸Ã Â¤Â«Ã Â¥â€¡Ã Â¤Â¦']],
  ['#FFC0CB', ['pink', 'gulabi', 'Ã Â¤â€”Ã Â¥ÂÃ Â¤Â²Ã Â¤Â¾Ã Â¤Â¬Ã Â¥â‚¬']],
  ['#A52A2A', ['brown', 'bhoora', 'bhura', 'bhoori', 'bhuri', 'Ã Â¤Â­Ã Â¥â€šÃ Â¤Â°Ã Â¤Â¾', 'Ã Â¤Â­Ã Â¥â€šÃ Â¤Â°Ã Â¥â‚¬']],
  ['#808080', ['grey', 'gray', 'slaty', 'Ã Â¤â€”Ã Â¥ÂÃ Â¤Â°Ã Â¥â€¡']],
  ['#00FFFF', ['cyan', 'aqua', 'turquoise', 'Ã Â¤Â«Ã Â¤Â¿Ã Â¤Â°Ã Â¥â€¹Ã Â¤Å“Ã Â¥â‚¬', 'Ã Â¤Â«Ã Â¤Â¿Ã Â¤Â°Ã Â¥â€¹Ã Â¤Å“Ã Â¤Â¼Ã Â¥â‚¬']],
  ['#FF00FF', ['magenta', 'fuchsia', 'Ã Â¤Â®Ã Â¥Ë†Ã Â¤Å“Ã Â¥â€¡Ã Â¤â€šÃ Â¤Å¸Ã Â¤Â¾']],
];

const DIMENSION_SHRINK_TERMS = [
  'small', 'smaller', 'tiny', 'little', 'shrink',
  'chhota', 'chhoti', 'chhote',
  'Ã Â¤â€ºÃ Â¥â€¹Ã Â¤Å¸Ã Â¤Â¾', 'Ã Â¤â€ºÃ Â¥â€¹Ã Â¤Å¸Ã Â¥â‚¬', 'Ã Â¤â€ºÃ Â¥â€¹Ã Â¤Å¸Ã Â¥â€¡', 'Ã Â¤Â¨Ã Â¤Â¨Ã Â¥ÂÃ Â¤Â¹Ã Â¤Â¾', 'Ã Â¤Â¨Ã Â¤Â¨Ã Â¥ÂÃ Â¤Â¹Ã Â¥â‚¬',
];

const DIMENSION_ENLARGE_TERMS = [
  'large', 'larger', 'big', 'bigger', 'huge', 'increase',
  'bada', 'badi', 'bade',
  'Ã Â¤Â¬Ã Â¤Â¡Ã Â¤Â¼Ã Â¤Â¾', 'Ã Â¤Â¬Ã Â¤Â¡Ã Â¤Â¼Ã Â¥â‚¬', 'Ã Â¤Â¬Ã Â¤Â¡Ã Â¤Â¼Ã Â¥â€¡', 'Ã Â¤ÂµÃ Â¤Â¿Ã Â¤Â¶Ã Â¤Â¾Ã Â¤Â²',
];

const DIMENSION_TALL_TERMS = [
  'tall', 'taller', 'long', 'longer',
  'lamba', 'lambi', 'Ã Â¤Å Ã Â¤ÂÃ Â¤Å¡Ã Â¤Â¾', 'Ã Â¤Å Ã Â¤â€šÃ Â¤Å¡Ã Â¤Â¾',
  'Ã Â¤Â²Ã Â¤â€šÃ Â¤Â¬Ã Â¤Â¾', 'Ã Â¤Â²Ã Â¤Â®Ã Â¥ÂÃ Â¤Â¬Ã Â¤Â¾', 'Ã Â¤Â²Ã Â¤â€šÃ Â¤Â¬Ã Â¥â‚¬', 'Ã Â¤Â²Ã Â¤Â®Ã Â¥ÂÃ Â¤Â¬Ã Â¥â‚¬',
];

const DIMENSION_SHORT_TERMS = [
  'short', 'shorter', 'Ã Â¤Â¨Ã Â¤Â¾Ã Â¤Å¸Ã Â¤Â¾',
];

const DIMENSION_WIDE_TERMS = [
  'wide', 'wider', 'widen',
  'broad', 'broader',
  'chauda', 'chaudi',
  'Ã Â¤Å¡Ã Â¥Å’Ã Â¤Â¡Ã Â¤Â¼Ã Â¤Â¾', 'Ã Â¤Å¡Ã Â¥Å’Ã Â¥Å“Ã Â¥â‚¬', 'Ã Â¤Å¡Ã Â¥Å’Ã Â¤Â¡Ã Â¤Â¼Ã Â¥â‚¬',
];

const DIMENSION_NARROW_TERMS = [
  'narrow', 'narrower',
];

const DIMENSION_THICK_TERMS = [
  'thick', 'thicker', 'thicken',
  'mota', 'moti', 'Ã Â¤Â®Ã Â¥â€¹Ã Â¤Å¸Ã Â¤Â¾', 'Ã Â¤Â®Ã Â¥â€¹Ã Â¤Å¸Ã Â¥â‚¬',
];

const DIMENSION_THIN_TERMS = [
  'thin', 'thinner',
  'patla', 'patli', 'Ã Â¤ÂªÃ Â¤Â¤Ã Â¤Â²Ã Â¤Â¾', 'Ã Â¤ÂªÃ Â¤Â¤Ã Â¤Â²Ã Â¥â‚¬',
];

const ALL_DIMENSION_MODIFIER_TERMS = [
  ...DIMENSION_SHRINK_TERMS,
  ...DIMENSION_ENLARGE_TERMS,
  ...DIMENSION_TALL_TERMS,
  ...DIMENSION_SHORT_TERMS,
  ...DIMENSION_WIDE_TERMS,
  ...DIMENSION_NARROW_TERMS,
  ...DIMENSION_THICK_TERMS,
  ...DIMENSION_THIN_TERMS,
];

// Read size and proportion words from English, Hindi and Hinglish prompts.
function getPromptDimensions(
  shape: ShapeType,
  words: Set<string>,
  startingDimensions?: Dimensions
): Dimensions {
  const base = startingDimensions ?? baseDimensionsForShape(shape);
  let width = Number(base.width);
  let height = Number(base.height);
  let depth = Number(base.depth);

  // Overall object size.
  if (promptHasAny(words, DIMENSION_SHRINK_TERMS)) {
    width *= 0.65;
    height *= 0.65;
    depth *= 0.65;
  } else if (promptHasAny(words, DIMENSION_ENLARGE_TERMS)) {
    width *= 1.5;
    height *= 1.5;
    depth *= 1.5;
  }

  // Height / length.
  if (promptHasAny(words, DIMENSION_TALL_TERMS)) {
    height *= 1.4;
  } else if (promptHasAny(words, DIMENSION_SHORT_TERMS)) {
    height *= 0.75;
  }

  // Width.
  if (promptHasAny(words, DIMENSION_WIDE_TERMS)) {
    width *= 1.35;
  } else if (promptHasAny(words, DIMENSION_NARROW_TERMS)) {
    width *= 0.75;
  }

  // Depth / thickness.
  if (promptHasAny(words, DIMENSION_THICK_TERMS)) {
    depth *= 1.4;
  } else if (promptHasAny(words, DIMENSION_THIN_TERMS)) {
    depth *= 0.6;
  }

  const limit = (value: number) => Math.min(10, Math.max(0.1, value));
  return {
    width: limit(width).toFixed(2),
    height: limit(height).toFixed(2),
    depth: limit(depth).toFixed(2),
  };
}

// Clone a material and its texture map for independent history snapshots.
function cloneMaterialResource(material: THREE.Material): THREE.Material {
  const clonedMaterial = material.clone();

  if (
    material instanceof THREE.MeshStandardMaterial &&
    clonedMaterial instanceof THREE.MeshStandardMaterial &&
    material.map
  ) {
    clonedMaterial.map = material.map.clone();
    clonedMaterial.map.needsUpdate = true;
  }

  return clonedMaterial;
}

// Release resources owned by a saved history snapshot.
function disposeHistorySnapshot(snapshot: SceneHistorySnapshot) {
  snapshot.meshes.forEach((savedMesh) => {
    savedMesh.geometry.dispose();

    const materials = Array.isArray(savedMesh.material)
      ? savedMesh.material
      : [savedMesh.material];

    materials.forEach((material) => {
      if (
        material instanceof THREE.MeshStandardMaterial &&
        material.map
      ) {
        material.map.dispose();
        material.map = null;
      }

      material.dispose();
    });
  });
}

// Dispose geometry, materials, and texture maps owned by a mesh.
function disposeMeshResources(mesh: THREE.Mesh) {
  mesh.geometry.dispose();
  const materials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];
  materials.forEach((material) => {
    if (material instanceof THREE.MeshStandardMaterial && material.map) {
      material.map.dispose();
      material.map = null;
    }
    material.dispose();
  });
}

// Safely read and validate guest creations from browser localStorage.
function loadGuestCreations(): SavedCreation[] {
  try {
    const stored = localStorage.getItem('polygen-creations');
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedCreation =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as SavedCreation).id === 'number' &&
          typeof (item as SavedCreation).name === 'string' &&
          ['cube', 'sphere', 'cylinder', 'cone', 'torus'].includes(
            (item as SavedCreation).shape
          ) &&
          typeof (item as SavedCreation).color === 'string'
      )
      .map((item) => {
        const fallback = baseDimensionsForShape(item.shape);
        const dims = item.dimensions;
        return {
          ...item,
          prompt: typeof item.prompt === 'string' ? item.prompt : '',
          dimensions: {
            width:
              dims && Number.isFinite(Number(dims.width))
                ? String(dims.width)
                : fallback.width,
            height:
              dims && Number.isFinite(Number(dims.height))
                ? String(dims.height)
                : fallback.height,
            depth:
              dims && Number.isFinite(Number(dims.depth))
                ? String(dims.depth)
                : fallback.depth,
          },
        };
      });
  } catch {
    return [];
  }
}

// Extract the first image texture saved inside creation_data, if any.
function getPrimaryCreationTexture(creationData?: string): string | undefined {
  if (!creationData) return undefined;
  try {
    const parsed: unknown = JSON.parse(creationData);
    if (!Array.isArray(parsed)) return undefined;
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        'imageTexture' in item &&
        typeof (item as { imageTexture?: unknown }).imageTexture === 'string' &&
        (item as { imageTexture: string }).imageTexture.length > 0
      ) {
        return (item as { imageTexture: string }).imageTexture;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

// Downscale/compress oversized image data URLs so saved scenes fit safely in storage.
function createStorableTextureDataUrl(
  dataUrl: string,
  maxDimension = 1024,
  maxLength = 350_000
): Promise<string> {
  if (dataUrl.length <= maxLength) {
    return Promise.resolve(dataUrl);
  }
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(
        1,
        maxDimension / Math.max(image.width, image.height, 1)
      );
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/webp', 0.85);
      resolve(
        compressed.startsWith('data:image/') && compressed.length < dataUrl.length
          ? compressed
          : canvas.toDataURL('image/jpeg', 0.85)
      );
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });
}

function CreationThumbnail({ creation }: { creation: SavedCreation }) {
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;
    let disposed = false;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(3, 2.2, 3.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.appendChild(renderer.domElement);

    let geometry: THREE.BufferGeometry;
    switch (creation.shape) {
      case 'sphere':
        geometry = new THREE.SphereGeometry(0.9, 40, 32);
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(0.75, 0.75, 1.5, 40);
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(0.85, 1.7, 40);
        break;
      case 'torus':
        geometry = new THREE.TorusGeometry(0.8, 0.28, 20, 60);
        break;
      case 'cube':
      default:
        geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
        break;
    }

    const imageTexture = getPrimaryCreationTexture(creation.creation_data);
    const material = new THREE.MeshStandardMaterial({
      color: imageTexture ? '#FFFFFF' : creation.color,
      roughness: imageTexture ? 0.62 : 0.42,
      metalness: imageTexture ? 0.02 : 0.1,
    });

    if (imageTexture) {
      new THREE.TextureLoader().load(
        imageTexture,
        (texture) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 8;
          material.map = texture;
          material.color.set('#FFFFFF');
          material.needsUpdate = true;
          renderer.render(scene, camera);
        },
        undefined,
        (error) => {
          console.warn('Unable to render thumbnail image texture:', error);
        }
      );
    }

    const mesh = new THREE.Mesh(geometry, material);
    const base = baseDimensionsForShape(creation.shape);
    mesh.scale.set(
      Math.max(Number(creation.dimensions.width) / Number(base.width), 0.01),
      Math.max(Number(creation.dimensions.height) / Number(base.height), 0.01),
      Math.max(Number(creation.dimensions.depth) / Number(base.depth), 0.01)
    );
    mesh.rotation.set(-0.18, 0.55, 0);
    mesh.castShadow = true;

    scene.add(mesh);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
    fillLight.position.set(-4, 2, -3);
    scene.add(fillLight);

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = container.clientWidth;
      const nextHeight = container.clientHeight;
      if (!nextWidth || !nextHeight) return;

      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    });

    resizeObserver.observe(container);
    renderer.render(scene, camera);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      if (material.map) {
        material.map.dispose();
        material.map = null;
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [creation.shape, creation.color, creation.dimensions.width, creation.dimensions.height, creation.dimensions.depth, creation.creation_data]);

  return (
    <div
      ref={previewRef}
      aria-label={`${creation.shape} 3D preview`}
      style={{
        height: '130px',
        width: '100%',
        background: '#F7F7F3',
        borderRadius: '10px',
        overflow: 'hidden',
        marginBottom: '16px',
      }}
    />
  );
}

function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const sceneMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const selectedObjectIdRef = useRef<string | null>(null);
  const undoStackRef = useRef<SceneHistorySnapshot[]>([]);
  const redoStackRef = useRef<SceneHistorySnapshot[]>([]);
  const historyLimit = 30;
  const [historyVersion, setHistoryVersion] = useState(0);

  const [color, setColor] = useState('#8EAA9B');
  const [prompt, setPrompt] = useState('');
  const [objectName, setObjectName] = useState('Procedural cube');
  const [currentShape, setCurrentShape] = useState<ShapeType>('cube');
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [dimensions, setDimensions] = useState<Dimensions>({
    width: '1.50',
    height: '1.50',
    depth: '1.50',
  });
    // Multi-object scene state
  const [sceneObjects, setSceneObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  useEffect(() => {
  selectedObjectIdRef.current = selectedObjectId;
}, [selectedObjectId]);
  const [message, setMessage] = useState('Your creative space is ready.');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState('');
  const [imageStatus, setImageStatus] = useState('Upload a PNG, JPG or WebP image (max 8 MB).');

  // Authentication state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Validate stored JWT token on application startup
  useEffect(() => {
    const token = localStorage.getItem('polygen_token');
    if (!token) return;

    const verifyToken = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            setUser(data.user);
          }
        } else if (response.status === 401) {
          localStorage.removeItem('polygen_token');
          setUser(null);
        }
      } catch (error) {
        console.warn('Backend server currently unavailable for initial auth check:', error);
      }
    };

    verifyToken();
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail.trim(),
          password: authPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.detail || 'Incorrect email or password.');
        setAuthLoading(false);
        return;
      }

      if (data.access_token) {
        localStorage.setItem('polygen_token', data.access_token);
        setUser(data.user);
        setAuthModalOpen(false);
        setAuthPassword('');
        setAuthEmail('');
        setMessage(`Welcome back, ${data.user.email}!`);
      }
    } catch {
      setAuthError('Unable to connect to PolyGen backend. Please verify the server is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (authPassword.length < 8) {
      setAuthError('Password must contain at least 8 characters.');
      return;
    }

    if (authPassword !== authConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail.trim(),
          password: authPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.detail || 'Signup failed. Please try a different email address.');
        setAuthLoading(false);
        return;
      }

      if (data.access_token) {
        localStorage.setItem('polygen_token', data.access_token);
        setUser(data.user);
        setAuthModalOpen(false);
        setAuthPassword('');
        setAuthConfirmPassword('');
        setAuthEmail('');
        setMessage(`Account created! Welcome to PolyGen, ${data.user.email}!`);
      }
    } catch {
      setAuthError('Unable to connect to PolyGen backend. Please verify the server is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExpiredSession = () => {
    localStorage.removeItem('polygen_token');
    setUser(null);
    setSelectedCreationId(null);
    setSavedCreations(loadGuestCreations());
    setAuthMode('login');
    setAuthError('Your session expired. Please sign in again.');
    setAuthModalOpen(true);
    setMessage('Session expired. Your Studio scene is still open - sign in again to save to the cloud.');
  };

  const handleLogout = () => {
    localStorage.removeItem('polygen_token');
    setUser(null);
    setSelectedCreationId(null);
    setSavedCreations(loadGuestCreations());
    if (activeView === 'profile') {
      setActiveView('studio');
    }
    setMessage('Logged out successfully.');
  };

  // Creations state
  const [selectedCreationId, setSelectedCreationId] = useState<number | null>(null);
  const [savedCreations, setSavedCreations] = useState<SavedCreation[]>(() =>
    loadGuestCreations()
  );
  const [creationsLoading, setCreationsLoading] = useState(false);
  const [creationsError, setCreationsError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load creations from cloud when user is logged in
  const loadCreations = async (currentUser: AuthUser | null) => {
    if (!currentUser) return;
    const token = localStorage.getItem('polygen_token');
    if (!token) return;

    setCreationsLoading(true);
    setCreationsError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/creations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        handleExpiredSession();
        return;
      }
      if (response.ok && data.success && Array.isArray(data.creations)) {
        setSavedCreations(data.creations);
      } else {
        setCreationsError(data.detail || 'Failed to load your cloud creations.');
      }
    } catch (err) {
      console.error('Network error loading cloud creations:', err);
      setCreationsError('Could not connect to PolyGen backend to load creations.');
    } finally {
      setCreationsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('polygen_token');
    if (!token) return;

    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setCreationsLoading(true);
    setCreationsError(null);

    fetch(`${API_BASE_URL}/api/creations`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (res.status === 401) {
          if (!ignore) handleExpiredSession();
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore && data) {
          if (data.success && Array.isArray(data.creations)) {
            setSavedCreations(data.creations);
          } else {
            setCreationsError(data.detail || 'Failed to load your cloud creations.');
          }
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Network error loading cloud creations:', err);
          setCreationsError('Could not connect to PolyGen backend to load creations.');
        }
      })
      .finally(() => {
        if (!ignore) {
          setCreationsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [user]);

  // Persist guest creations to localStorage only when user is NOT logged in
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(
          'polygen-creations',
          JSON.stringify(savedCreations)
        );
      } catch (error) {
        console.error('Unable to save creations in browser storage:', error);
      }
    }
  }, [savedCreations, user]);

  // Create geometry for each supported shape.
  const createGeometry = (shape: ShapeType): THREE.BufferGeometry => {
    switch (shape) {
      case 'sphere':
        return new THREE.SphereGeometry(0.9, 40, 32);
      case 'cylinder':
        return new THREE.CylinderGeometry(0.75, 0.75, 1.5, 40);
      case 'cone':
        return new THREE.ConeGeometry(0.85, 1.7, 40);
      case 'torus':
        return new THREE.TorusGeometry(0.8, 0.28, 20, 60);
      case 'cube':
      default:
        return new THREE.BoxGeometry(1.5, 1.5, 1.5);
    }
  };

  // Get dimensions for each shape.
  const getDimensions = (shape: ShapeType): Dimensions => {
    switch (shape) {
      case 'sphere':
        return { width: '1.80', height: '1.80', depth: '1.80' };
      case 'cylinder':
        return { width: '1.50', height: '1.50', depth: '1.50' };
      case 'cone':
        return { width: '1.70', height: '1.70', depth: '1.70' };
      case 'torus':
        return { width: '2.16', height: '2.16', depth: '0.56' };
      case 'cube':
      default:
        return { width: '1.50', height: '1.50', depth: '1.50' };
    }
  };

  // Reset the camera and every object's rotation in the current scene.
  const resetCamera = () => {
    if (cameraRef.current) {
      cameraRef.current.position.set(3, 2.4, 4);
      cameraRef.current.lookAt(0, 0, 0);
    }

    sceneMeshesRef.current.forEach((mesh) => {
      mesh.rotation.set(0, 0, 0);
    });

    setMessage('Camera and object rotations reset.');
  };

  // Select an object and load its values into the Inspector.
  const selectSceneObject = (id: string) => {
    const selected = sceneObjects.find((item) => item.id === id);
    const mesh = sceneMeshesRef.current.get(id);
    if (!selected || !mesh) return;

    selectedObjectIdRef.current = id;
    setSelectedObjectId(id);
    meshRef.current = mesh;
    setObjectName(selected.name);
    setCurrentShape(selected.shape);
    setColor(selected.color);
    setDimensions({ ...selected.dimensions });
  };

  // Delete one object from the current 3D scene.
  const deleteSceneObject = (id: string) => {
    const mesh = sceneMeshesRef.current.get(id);
    const scene = sceneRef.current;

    if (!mesh || !scene) {
      setMessage('Unable to delete this object.');
      return;
    }

    recordHistorySnapshot();

    scene.remove(mesh);
    disposeMeshResources(mesh);
    sceneMeshesRef.current.delete(id);

    const remainingObjects = sceneObjects.filter((item) => item.id !== id);
    setSceneObjects(remainingObjects);

    if (selectedObjectIdRef.current === id) {
      const nextObject = remainingObjects[0];

      if (nextObject) {
        selectSceneObject(nextObject.id);
      } else {
        selectedObjectIdRef.current = null;
        setSelectedObjectId(null);
        meshRef.current = null;
        setObjectName('');
        setCurrentShape('cube');
        setColor('#8EAA9B');
        setDimensions({
          width: '1.50',
          height: '1.50',
          depth: '1.50',
        });
        setSelectedCreationId(null);
      }
    }

    setMessage('Object deleted from the current scene.');
  };

  // Duplicate the selected object with independent geometry and materials.
  const duplicateSceneObject = (id: string) => {
    const sourceObject = sceneObjects.find((item) => item.id === id);
    const sourceMesh = sceneMeshesRef.current.get(id);
    const scene = sceneRef.current;

    if (!sourceObject || !sourceMesh || !scene) {
      setMessage('Unable to duplicate this object.');
      return;
    }

    recordHistorySnapshot();

    const cloneMaterial = (material: THREE.Material): THREE.Material => {
      const clonedMaterial = material.clone();

      if (
        material instanceof THREE.MeshStandardMaterial &&
        clonedMaterial instanceof THREE.MeshStandardMaterial &&
        material.map
      ) {
        clonedMaterial.map = material.map.clone();
        clonedMaterial.map.needsUpdate = true;
      }

      return clonedMaterial;
    };

    const duplicatedMaterial = Array.isArray(sourceMesh.material)
      ? sourceMesh.material.map(cloneMaterial)
      : cloneMaterial(sourceMesh.material);

    const duplicateMesh = new THREE.Mesh(
      sourceMesh.geometry.clone(),
      duplicatedMaterial
    );

    duplicateMesh.position.copy(sourceMesh.position);
    duplicateMesh.position.x += 2.25;
    duplicateMesh.rotation.copy(sourceMesh.rotation);
    duplicateMesh.scale.copy(sourceMesh.scale);
    duplicateMesh.castShadow = sourceMesh.castShadow;
    duplicateMesh.receiveShadow = sourceMesh.receiveShadow;

    const duplicateId = `duplicate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const duplicateObject: SceneObject = {
      ...sourceObject,
      id: duplicateId,
      name: `${sourceObject.name} Copy`,
      dimensions: { ...sourceObject.dimensions },
      position: {
        x: duplicateMesh.position.x,
        y: duplicateMesh.position.y,
        z: duplicateMesh.position.z,
      },
    };

    scene.add(duplicateMesh);
    sceneMeshesRef.current.set(duplicateId, duplicateMesh);

    setSceneObjects((previous) => [...previous, duplicateObject]);
    selectedObjectIdRef.current = duplicateId;
    setSelectedObjectId(duplicateId);
    meshRef.current = duplicateMesh;
    setObjectName(duplicateObject.name);
    setCurrentShape(duplicateObject.shape);
    setColor(duplicateObject.color);
    setDimensions({ ...duplicateObject.dimensions });
    setSelectedCreationId(null);

    setMessage('Object duplicated successfully.');
  };

  // Create and manage the Three.js scene.
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const sceneMeshes = sceneMeshesRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F7F7F3');
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(container.clientWidth, 1) /
      Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(3, 2.4, 4);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(
      Math.max(container.clientWidth, 1),
      Math.max(container.clientHeight, 1)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Initial cube.
    const material = new THREE.MeshStandardMaterial({
      color: '#8EAA9B',
      roughness: 0.45,
      metalness: 0.12,
    });

    const object = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.5, 1.5),
      material
    );
    object.castShadow = true;
    object.receiveShadow = true;
    scene.add(object);
    meshRef.current = object;
    // Register the initial cube as the first scene object.
    const initialObjectId = 'initial-cube';
    sceneMeshes.clear();
    sceneMeshes.set(initialObjectId, object);
    selectedObjectIdRef.current = initialObjectId;

    setSceneObjects([
      {
        id: initialObjectId,
        name: 'Procedural cube',
        shape: 'cube',
        color: '#8EAA9B',
        dimensions: {
          width: '1.50',
          height: '1.50',
          depth: '1.50',
        },
        position: { x: 0, y: 0, z: 0 },
      },
    ]);

    setSelectedObjectId(initialObjectId);
    // Mouse and touch rotation.
    let isDragging = false;
    let previousX = 0;
    let previousY = 0;

    const canvas = renderer.domElement;

    const handlePointerDown = (event: PointerEvent) => {
  if (event.button !== 0) return;

  isDragging = true;

  previousX = event.clientX;
  previousY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
};

        const handlePointerMove = (event: PointerEvent) => {
      if (!isDragging) return;

      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;

      const selectedMesh = meshRef.current;


if (selectedMesh) {
  selectedMesh.rotation.y += deltaX * 0.01;
  selectedMesh.rotation.x += deltaY * 0.01;
}
      previousX = event.clientX;
      previousY = event.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    // Zoom using mouse wheel.
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const distance = camera.position.length();
      const nextDistance = THREE.MathUtils.clamp(
        distance + event.deltaY * 0.005,
        2.5,
        9
      );
      camera.position.setLength(nextDistance);
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    // Lighting.
    const ambientLight = new THREE.AmbientLight(0xffffff, 2);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 3);
    mainLight.position.set(4, 6, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const softLight = new THREE.DirectionalLight(0xffffff, 1);
    softLight.position.set(-4, 2, -3);
    scene.add(softLight);

    // Studio grid.
    const grid = new THREE.GridHelper(
      10,
      20,
      0xB9C5BD,
      0xE2E6E1
    );
    grid.position.y = -1.1;
    const gridMaterials = Array.isArray(grid.material)
      ? grid.material
      : [grid.material];
    gridMaterials.forEach((item) => {
      item.transparent = true;
      item.opacity = 0.45;
    });
    scene.add(grid);

    // Animation loop.
    let animationId = 0;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Resize the renderer when its container changes size.
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    // Cleanup.
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('wheel', handleWheel);
      sceneMeshes.forEach((mesh) => {
        scene.remove(mesh);
        disposeMeshResources(mesh);
      });
      sceneMeshes.clear();
      grid.geometry.dispose();
      gridMaterials.forEach((item) => item.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      meshRef.current = null;
      cameraRef.current = null;
      sceneRef.current = null;
      selectedObjectIdRef.current = null;
    };
  }, []);

  // Update the selected entry in sceneObjects directly from event handlers.
  const updateSelectedSceneObject = (
  patch: Partial<Pick<SceneObject, 'name' | 'shape' | 'color' | 'dimensions' | 'imageTexture'>>,
    targetId: string | null = selectedObjectIdRef.current
  ) => {
    if (!targetId) return;
    setSceneObjects((previous) =>
      previous.map((item) =>
        item.id === targetId
          ? {
              ...item,
              ...patch,
              dimensions: patch.dimensions
                ? { ...patch.dimensions }
                : item.dimensions,
            }
          : item
      )
    );
  };

  // Capture an independent copy of the complete current scene.
  const captureSceneSnapshot = (): SceneHistorySnapshot => {
    const meshes: HistoryMeshSnapshot[] = [];

    sceneMeshesRef.current.forEach((mesh, id) => {
      const material = Array.isArray(mesh.material)
        ? mesh.material.map(cloneMaterialResource)
        : cloneMaterialResource(mesh.material);

      meshes.push({
        id,
        geometry: mesh.geometry.clone(),
        material,
        position: [mesh.position.x, mesh.position.y, mesh.position.z],
        rotation: [mesh.rotation.x, mesh.rotation.y, mesh.rotation.z],
        scale: [mesh.scale.x, mesh.scale.y, mesh.scale.z],
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
      });
    });

    return {
      objects: sceneObjects.map((item) => ({
        ...item,
        dimensions: { ...item.dimensions },
        position: { ...item.position },
      })),
      selectedId: selectedObjectIdRef.current,
      meshes,
    };
  };

  // Save the current scene before a user action changes it.
  const recordHistorySnapshot = () => {
    const snapshot = captureSceneSnapshot();

    undoStackRef.current.push(snapshot);

    while (undoStackRef.current.length > historyLimit) {
      const oldest = undoStackRef.current.shift();
      if (oldest) disposeHistorySnapshot(oldest);
    }

    redoStackRef.current.forEach(disposeHistorySnapshot);
    redoStackRef.current = [];

    setHistoryVersion((version) => version + 1);
  };

  // Restore a saved snapshot while keeping its history copy reusable.
  const restoreSceneSnapshot = (snapshot: SceneHistorySnapshot) => {
    const scene = sceneRef.current;
    if (!scene) return;

    sceneMeshesRef.current.forEach((mesh) => {
      scene.remove(mesh);
      disposeMeshResources(mesh);
    });
    sceneMeshesRef.current.clear();

    snapshot.meshes.forEach((savedMesh) => {
      const geometry = savedMesh.geometry.clone();
      const material = Array.isArray(savedMesh.material)
        ? savedMesh.material.map(cloneMaterialResource)
        : cloneMaterialResource(savedMesh.material);

      const mesh = new THREE.Mesh(geometry, material);

      mesh.position.set(...savedMesh.position);
      mesh.rotation.set(...savedMesh.rotation);
      mesh.scale.set(...savedMesh.scale);
      mesh.castShadow = savedMesh.castShadow;
      mesh.receiveShadow = savedMesh.receiveShadow;

      scene.add(mesh);
      sceneMeshesRef.current.set(savedMesh.id, mesh);
    });

    const restoredObjects = snapshot.objects.map((item) => ({
      ...item,
      dimensions: { ...item.dimensions },
      position: { ...item.position },
    }));

    setSceneObjects(restoredObjects);

    const restoredSelection = restoredObjects.find(
      (item) => item.id === snapshot.selectedId
    );

    const selectedId = restoredSelection?.id ?? null;
    selectedObjectIdRef.current = selectedId;
    setSelectedObjectId(selectedId);
    meshRef.current = selectedId
      ? sceneMeshesRef.current.get(selectedId) ?? null
      : null;

    if (restoredSelection) {
      setObjectName(restoredSelection.name);
      setCurrentShape(restoredSelection.shape);
      setColor(restoredSelection.color);
      setDimensions({ ...restoredSelection.dimensions });
    } else {
      setObjectName("");
      setCurrentShape("cube");
      setColor("#8EAA9B");
      setDimensions({
        width: "1.50",
        height: "1.50",
        depth: "1.50",
      });
    }

    setSelectedCreationId(null);
    setMessage("Scene history restored successfully.");
  };

  // Undo the most recent recorded scene change.
  const undoScene = () => {
    if (undoStackRef.current.length === 0) return;

    const currentSnapshot = captureSceneSnapshot();
    const previousSnapshot = undoStackRef.current.pop();

    if (!previousSnapshot) return;

    redoStackRef.current.push(currentSnapshot);
    restoreSceneSnapshot(previousSnapshot);
    setHistoryVersion((version) => version + 1);
  };

  // Redo the most recently undone scene change.
  const redoScene = () => {
    if (redoStackRef.current.length === 0) return;

    const currentSnapshot = captureSceneSnapshot();
    const nextSnapshot = redoStackRef.current.pop();

    if (!nextSnapshot) return;

    undoStackRef.current.push(currentSnapshot);

    while (undoStackRef.current.length > historyLimit) {
      const oldest = undoStackRef.current.shift();
      if (oldest) disposeHistorySnapshot(oldest);
    }

    restoreSceneSnapshot(nextSnapshot);
    setHistoryVersion((version) => version + 1);
  };

  // Keyboard shortcuts for scene history. Ignore shortcuts while typing.
  useEffect(() => {
    const handleHistoryShortcut = (event: KeyboardEvent) => {
      const target = event.target;
      const isTypingTarget =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (isTypingTarget || !(event.ctrlKey || event.metaKey)) return;

      const key = event.key.toLowerCase();

      if (key === 'z' && event.shiftKey) {
        if (redoStackRef.current.length === 0) return;
        event.preventDefault();
        redoScene();
      } else if (key === 'z') {
        if (undoStackRef.current.length === 0) return;
        event.preventDefault();
        undoScene();
      } else if (key === 'y') {
        if (redoStackRef.current.length === 0) return;
        event.preventDefault();
        redoScene();
      }
    };

    window.addEventListener('keydown', handleHistoryShortcut);
    return () => window.removeEventListener('keydown', handleHistoryShortcut);
  }, [historyVersion, sceneObjects, selectedObjectId]);

  // Apply Inspector colour and dimensions to the selected mesh.
  useEffect(() => {
    if (!selectedObjectId) return;
    const mesh = sceneMeshesRef.current.get(selectedObjectId);
    if (!mesh) return;

    if (mesh.material instanceof THREE.MeshStandardMaterial) {
      mesh.material.color.set(color);
    }

    const base = getDimensions(currentShape);
    mesh.scale.set(
      Math.max(Number(dimensions.width) / Number(base.width), 0.01),
      Math.max(Number(dimensions.height) / Number(base.height), 0.01),
      Math.max(Number(dimensions.depth) / Number(base.depth), 0.01)
    );
  }, [color, dimensions, currentShape, selectedObjectId]);

  const updateDimension = (key: keyof Dimensions, value: string) => {
    if (value === '') {
      const nextDimensions = { ...dimensions, [key]: value };
      setDimensions(nextDimensions);
      updateSelectedSceneObject({ dimensions: nextDimensions });
      return;
    }
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;
    const nextDimensions = {
      ...dimensions,
      [key]: String(Math.min(10, Math.max(0.1, numericValue))),
    };
    setDimensions(nextDimensions);
    updateSelectedSceneObject({ dimensions: nextDimensions });
  };

  // Validate an uploaded image with the FastAPI backend and show its preview.
  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImageStatus('Unsupported image type. Please choose PNG, JPG or WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageStatus('Image is too large. Please choose a file smaller than 8 MB.');
      event.target.value = '';
      return;
    }

    setImageStatus('Checking image with PolyGen backend...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Could not read the selected image.'));
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.readAsDataURL(file);
      });

      const base64Image = dataUrl.split(',')[1];
      const response = await fetch('http://127.0.0.1:8000/api/image/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          content_type: file.type,
          image_base64: base64Image,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'The backend could not validate this image.');
      }

      setImagePreview(dataUrl);
      setImageName(file.name);
      setImageStatus(`Image verified by backend Ã‚Â· ${(result.size_bytes / 1024).toFixed(1)} KB`);
    } catch (error) {
      console.error('Image upload error:', error);
      setImageStatus(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      event.target.value = '';
    }
  };


  // Generate a basic image-based 3D prototype.
  // This maps the uploaded image onto a sphere.
  const handleGenerateImageModel = () => {
    if (!imagePreview) {
      setImageStatus('Please upload an image first.');
      return;
    }

    const targetObjectId = selectedObjectIdRef.current;
    const currentMesh = targetObjectId
      ? sceneMeshesRef.current.get(targetObjectId)
      : meshRef.current;

    if (!currentMesh) {
      setImageStatus('3D viewer is not ready.');
      return;
    }

    const loader = new THREE.TextureLoader();

    loader.load(
      imagePreview,
      (texture) => {
        if (
          !targetObjectId ||
          sceneMeshesRef.current.get(targetObjectId) !== currentMesh
        ) {
          texture.dispose();
          return;
        }

        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;

        // Replace current geometry with a sphere.
        currentMesh.geometry.dispose();
        currentMesh.geometry = new THREE.SphereGeometry(
          0.9,
          64,
          48
        );

        currentMesh.scale.set(1, 1, 1);
        currentMesh.rotation.set(0, 0, 0);

        // Apply uploaded image as sphere texture.
        const material = currentMesh.material;

        if (material instanceof THREE.MeshStandardMaterial) {
          if (material.map) {
            material.map.dispose();
          }

          material.map = texture;
          material.color.set('#FFFFFF');
          material.roughness = 0.62;
          material.metalness = 0.02;
          material.needsUpdate = true;
        }

        const newDimensions = {
          width: '1.80',
          height: '1.80',
          depth: '1.80'
        };

        if (selectedObjectIdRef.current === targetObjectId) {
          setCurrentShape('sphere');
          setDimensions(newDimensions);
          setColor('#FFFFFF');
          setObjectName('Image-based 3D prototype');
        }
        createStorableTextureDataUrl(imagePreview).then((storableTexture) => {
          updateSelectedSceneObject(
            {
              name: 'Image-based 3D prototype',
              shape: 'sphere',
              color: '#FFFFFF',
              dimensions: newDimensions,
              imageTexture: storableTexture,
            },
            targetObjectId
          );
        });
        setSelectedCreationId(null);
        setPrompt(`Image prototype: ${imageName}`);

        setMessage(
          'Image-based 3D prototype generated successfully!'
        );

        setImageStatus(
          '3D prototype generated from uploaded image.'
        );
      },
      undefined,
      (error) => {
        console.error('Image texture error:', error);

        setImageStatus(
          'Unable to generate prototype. Try another image.'
        );
      }
    );
  };


  // Generate a procedural object from the prompt.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!prompt.trim()) {
      setMessage('Enter an idea to preview your creation.');
      return;
    }

    const normalizedText = normalizePrompt(prompt);
    const promptWords = new Set(normalizedText.split(' '));

    // A modifier-only prompt should update the currently displayed object.
    // Examples: "Narrow", "Patla", "Ã Â¤ÂªÃ Â¤Â¤Ã Â¤Â²Ã Â¤Â¾", "Tall", "Chhota".
    const containsShapeWord = promptHasAny(promptWords, [
      'sphere', 'ball', 'football', 'basketball', 'globe', 'gola', 'gend', 'Ã Â¤â€”Ã Â¥â€¹Ã Â¤Â²Ã Â¤Â¾', 'Ã Â¤â€”Ã Â¥â€¹Ã Â¤Â²', 'Ã Â¤â€”Ã Â¥â€¡Ã Â¤â€šÃ Â¤Â¦',
      'cylinder', 'pipe', 'tube', 'belan', 'Ã Â¤Â¬Ã Â¥â€¡Ã Â¤Â²Ã Â¤Â¨',
      'cone', 'funnel', 'shanku', 'Ã Â¤Â¶Ã Â¤â€šÃ Â¤â€¢Ã Â¥Â',
      'torus', 'ring', 'donut', 'chhalla', 'Ã Â¤â€ºÃ Â¤Â²Ã Â¥ÂÃ Â¤Â²Ã Â¤Â¾',
      'cube', 'box', 'cuboid', 'block', 'ghan', 'dabba', 'Ã Â¤Â¡Ã Â¤Â¿Ã Â¤Â¬Ã Â¥ÂÃ Â¤Â¬Ã Â¤Â¾', 'Ã Â¤Â¡Ã Â¤Â¬Ã Â¥ÂÃ Â¤Â¬Ã Â¤Â¾', 'Ã Â¤ËœÃ Â¤Â¨', 'Ã Â¤ËœÃ Â¤Â¨Ã Â¤Â¾Ã Â¤â€¢Ã Â¤Â¾Ã Â¤Â°',
    ]);

    const containsDimensionWord = promptHasAny(
      promptWords,
      ALL_DIMENSION_MODIFIER_TERMS
    );

    const containsColorWord = COLOR_MODIFIER_RULES.some(([, aliases]) =>
      promptHasAnyText(normalizedText, aliases)
    );

    const hasMultiObjectSeparator = /(?:^|\s)(?:and|aur)(?:\s|$)|Ã Â¤â€Ã Â¤Â°|,|;|&/i.test(prompt);
    const hasNewShapePhrase = promptHasAnyText(normalizedText, [
      'make it a',
      'make it an',
      'turn it into',
      'turn into',
    ]);
    const containsModifyAction = promptHasAnyText(normalizedText, [
      'karo',
      'kar do',
      'modify',
      'update',
      'change',
      'change to',
      'turn',
      'paint',
      'isko',
      'is ko',
      'make it',
      'set',
    ]);

    const isModifierOnlyPrompt =
      (containsDimensionWord || containsColorWord) &&
      (!containsShapeWord ||
        (containsModifyAction && !hasMultiObjectSeparator && !hasNewShapePhrase));
    // Full prompts are analysed by FastAPI. Modifier-only prompts stay local
    // because they modify the object that is already visible in the viewer.
      let backendAnalysis: {
          shape: ShapeType;
          color: string | null;
          dimensions: Dimensions;
          objects: Array<{
          shape: ShapeType;
          color: string | null;
          dimensions: Dimensions;
        }>;
      } | null = null;
    if (!isModifierOnlyPrompt) {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/prompt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: prompt.trim() }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          setMessage(data.message || 'The backend could not understand this prompt.');
          return;
        }

        const validShapes = ['cube', 'sphere', 'cylinder', 'cone', 'torus'];

        const isValidObject = (item: any) =>
          item &&
          validShapes.includes(item.shape) &&
          (item.color === null || typeof item.color === 'string') &&
          item.dimensions &&
          ['width', 'height', 'depth'].every((key) =>
            Number.isFinite(Number(item.dimensions[key]))
          );

        if (
          !Array.isArray(data.objects) ||
          data.objects.length === 0 ||
          data.objects.length > 10 ||
          !data.objects.every(isValidObject)
        ) {
          throw new Error('Backend returned an invalid object description.');
        }

        const normalizedObjects = data.objects.map((item: any) => ({
          shape: item.shape as ShapeType,
          color: item.color as string | null,
          dimensions: {
            width: Number(item.dimensions.width).toFixed(2),
            height: Number(item.dimensions.height).toFixed(2),
            depth: Number(item.dimensions.depth).toFixed(2),
          },
        }));

        backendAnalysis = {
          ...normalizedObjects[0],
          objects: normalizedObjects,
        };
        console.log('PolyGen Backend Analysis:', data);
      } catch (error) {
        console.error('Backend connection error:', error);
        setMessage('Unable to connect to PolyGen backend. Check that FastAPI is running.');
        return;
      }
    }

    // Modifier-only prompts update the selected object. Full prompts create
    // every object returned by the backend and preserve the existing scene.
    if (isModifierOnlyPrompt) {
      const shape: ShapeType = currentShape;
      const currentMesh = selectedObjectId
        ? sceneMeshesRef.current.get(selectedObjectId)
        : null;

      if (!currentMesh) {
        setMessage('Select an object in the scene before modifying it.');
        return;
      }

      const matchedColor = COLOR_MODIFIER_RULES.find(([, aliases]) =>
        promptHasAnyText(normalizedText, aliases)
      );
      const detectedColor = matchedColor ? matchedColor[0] : color;

      const newShapeDimensions = getPromptDimensions(
        shape,
        promptWords,
        dimensions
      );

      recordHistorySnapshot();

      currentMesh.geometry.dispose();
      currentMesh.geometry = createGeometry(shape);
      if (currentMesh.material instanceof THREE.MeshStandardMaterial) {
        currentMesh.material.color.set(detectedColor);
      }

      const updatedName = `Procedural ${shape}`;
      setSelectedCreationId(null);
      setCurrentShape(shape);
      setObjectName(updatedName);
      setDimensions(newShapeDimensions);
      setColor(detectedColor);
      updateSelectedSceneObject(
        {
          name: updatedName,
          shape,
          color: detectedColor,
          dimensions: newShapeDimensions,
        },
        selectedObjectId
      );
      setMessage(`Updated the selected ${shape}!`);
      return;
    }

    const scene = sceneRef.current;
    if (!scene || !backendAnalysis) {
      setMessage('3D scene is not ready. Please try again.');
      return;
    }

    const objectsToCreate = backendAnalysis.objects;
    if (objectsToCreate.length === 0) {
      setMessage('No valid objects were generated. Please try another prompt.');
      return;
    }

    recordHistorySnapshot();

    const createdObjects: SceneObject[] = [];
    let lastCreatedMesh: THREE.Mesh | null = null;

    objectsToCreate.forEach((item, index) => {
      const newObjectId = `object-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`;
      const objectColor = item.color ?? color;
      const objectName = `Procedural ${item.shape}`;
      const newMaterial = new THREE.MeshStandardMaterial({
        color: objectColor,
        roughness: 0.45,
        metalness: 0.12,
      });
      const newMesh = new THREE.Mesh(createGeometry(item.shape), newMaterial);

      // Place new objects in a compact two-column layout, accounting for
      // objects already present in the scene.
      const objectIndex = sceneObjects.length + index;
      const side = objectIndex % 2 === 0 ? 1 : -1;
      const row = Math.floor(objectIndex / 2);
      const position = {
        x: side * 2.5,
        y: 0,
        z: row * -2.5,
      };

      newMesh.position.set(position.x, position.y, position.z);
      newMesh.castShadow = true;
      newMesh.receiveShadow = true;

      const base = getDimensions(item.shape);
      newMesh.scale.set(
        Math.max(Number(item.dimensions.width) / Number(base.width), 0.01),
        Math.max(Number(item.dimensions.height) / Number(base.height), 0.01),
        Math.max(Number(item.dimensions.depth) / Number(base.depth), 0.01)
      );

      scene.add(newMesh);
      sceneMeshesRef.current.set(newObjectId, newMesh);
      createdObjects.push({
        id: newObjectId,
        name: objectName,
        shape: item.shape,
        color: objectColor,
        dimensions: { ...item.dimensions },
        position,
      });
      lastCreatedMesh = newMesh;
    });

    if (createdObjects.length === 0 || !lastCreatedMesh) {
      setMessage('No valid objects were generated. Please try another prompt.');
      return;
    }

    const lastCreatedObject = createdObjects[createdObjects.length - 1];
    meshRef.current = lastCreatedMesh;
    selectedObjectIdRef.current = lastCreatedObject.id;
    setSceneObjects((previous) => [...previous, ...createdObjects]);
    setSelectedObjectId(lastCreatedObject.id);
    setSelectedCreationId(null);
    setCurrentShape(lastCreatedObject.shape);
    setObjectName(lastCreatedObject.name);
    setDimensions({ ...lastCreatedObject.dimensions });
    setColor(lastCreatedObject.color);
    setMessage(
      createdObjects.length === 1
        ? `Added a new ${lastCreatedObject.shape} to the scene. Existing objects were kept.`
        : `Added ${createdObjects.length} objects to the scene. Existing objects were kept.`
    );
  };

  // Export one mesh or the complete scene as a binary GLB file.
  const downloadGLB = (
    meshes: THREE.Mesh | THREE.Mesh[],
    fileName: string,
    disposeTextureMaps = false
  ) => {
    const meshList = Array.isArray(meshes) ? meshes : [meshes];
    if (meshList.length === 0) {
      setMessage('There are no objects to export.');
      return;
    }

    const exportScene = new THREE.Scene();
    const exportMeshes = meshList.map((mesh) => {
      const exportMesh = mesh.clone();
      exportMesh.geometry = mesh.geometry.clone();

      if (Array.isArray(mesh.material)) {
        exportMesh.material = mesh.material.map((material) => material.clone());
      } else {
        exportMesh.material = mesh.material.clone();
      }

      exportScene.add(exportMesh);
      return exportMesh;
    });

    const disposeExportMeshes = () => {
      exportMeshes.forEach((mesh) => {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((material) => {
            if (
              disposeTextureMaps &&
              material instanceof THREE.MeshStandardMaterial &&
              material.map
            ) {
              material.map.dispose();
              material.map = null;
            }
            material.dispose();
          });
        } else {
          if (
            disposeTextureMaps &&
            mesh.material instanceof THREE.MeshStandardMaterial &&
            mesh.material.map
          ) {
            mesh.material.map.dispose();
            mesh.material.map = null;
          }
          mesh.material.dispose();
        }
      });
    };

    const exporter = new GLTFExporter();
    exporter.parse(
      exportScene,
      (result) => {
        if (!(result instanceof ArrayBuffer)) {
          setMessage('Unable to export this model as a GLB file.');
          disposeExportMeshes();
          return;
        }

        const blob = new Blob([result], { type: 'model/gltf-binary' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName.trim().replace(/[^a-z0-9-_]+/gi, '-') || 'polygen-scene'}.glb`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage(`Exported ${meshList.length} scene object(s) as GLB.`);
        disposeExportMeshes();
      },
      (error) => {
        console.error('GLB export failed:', error);
        setMessage('GLB export failed. Please try again.');
        disposeExportMeshes();
      },
      { binary: true }
    );
  };

  // Export every object currently present in Studio.
  const exportCurrentCreation = () => {
    const currentMeshes = Array.from(sceneMeshesRef.current.values());
    if (currentMeshes.length === 0) {
      setMessage('There are no objects in the scene to export.');
      return;
    }
    downloadGLB(currentMeshes, 'polygen-scene');
  };

  // Export every object in a saved scene (or one legacy saved object).
  const exportSavedCreation = async (creation: SavedCreation) => {
    let objects: SceneObject[] = [];

    try {
      const parsed: unknown = creation.creation_data
        ? JSON.parse(creation.creation_data)
        : null;
      if (Array.isArray(parsed)) {
        objects = parsed as SceneObject[];
      }
    } catch (error) {
      console.warn('Could not read saved scene data; exporting legacy object.', error);
    }

    if (objects.length === 0) {
      objects = [{
        id: `legacy-${creation.id}`,
        name: creation.name,
        shape: creation.shape,
        color: creation.color,
        dimensions: { ...creation.dimensions },
        position: { x: 0, y: 0, z: 0 },
      }];
    }

    const loadExportTexture = (url: string): Promise<THREE.Texture | null> =>
      new Promise((resolve) => {
        new THREE.TextureLoader().load(
          url,
          (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = 8;
            resolve(texture);
          },
          undefined,
          () => resolve(null)
        );
      });

    const exportMeshes = await Promise.all(
      objects.map(async (item) => {
        const texture =
          typeof item.imageTexture === 'string' && item.imageTexture.length > 0
            ? await loadExportTexture(item.imageTexture)
            : null;
        const mesh = new THREE.Mesh(
          createGeometry(item.shape),
          new THREE.MeshStandardMaterial({
            color: texture ? '#FFFFFF' : item.color,
            map: texture,
            roughness: texture ? 0.62 : 0.45,
            metalness: texture ? 0.02 : 0.12,
          })
        );
        const base = baseDimensionsForShape(item.shape);
        mesh.scale.set(
          Math.max(Number(item.dimensions.width) / Number(base.width), 0.01),
          Math.max(Number(item.dimensions.height) / Number(base.height), 0.01),
          Math.max(Number(item.dimensions.depth) / Number(base.depth), 0.01)
        );
        mesh.position.set(
          Number(item.position?.x) || 0,
          Number(item.position?.y) || 0,
          Number(item.position?.z) || 0
        );
        return mesh;
      })
    );

    downloadGLB(exportMeshes, creation.name, true);
    exportMeshes.forEach((mesh) => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
  };

  // Add a new creation or update the creation currently open in Studio.
  const saveCreation = async () => {
    if (isSaving) return;
    if (sceneObjects.length === 0) {
      setMessage('Add at least one object to the scene before saving.');
      return;
    }
    const trimmedName = objectName.trim();
    if (!trimmedName) {
      setMessage('Please enter a name before saving your creation.');
      return;
    }

    const token = localStorage.getItem('polygen_token');
    const sceneData = JSON.stringify(sceneObjects);

    // Cloud storage flow when user is authenticated
    if (user && token) {
      setIsSaving(true);
      try {
        const isExisting =
          selectedCreationId !== null &&
          savedCreations.some((item) => item.id === selectedCreationId);

        if (isExisting) {
          // Update existing creation via PUT /api/creations/{id}
          const response = await fetch(`${API_BASE_URL}/api/creations/${selectedCreationId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: trimmedName,
              shape: currentShape,
              color,
              dimensions,
              prompt: prompt.trim(),
              creation_data: sceneData,
            }),
          });

          const data = await response.json().catch(() => ({}));
          if (response.status === 401) {
            handleExpiredSession();
            return;
          }
          if (!response.ok || !data.success) {
            setMessage(data.detail || 'Could not update creation on cloud.');
            return;
          }

          const updated = data.creation;
          setSavedCreations((previous) =>
            previous.map((item) => (item.id === selectedCreationId ? updated : item))
          );
          setMessage(`"${trimmedName}" updated in cloud storage successfully!`);
        } else {
          // Create new creation via POST /api/creations
          const response = await fetch(`${API_BASE_URL}/api/creations`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: trimmedName,
              shape: currentShape,
              color,
              dimensions,
              prompt: prompt.trim(),
              creation_data: sceneData,
            }),
          });

          const data = await response.json().catch(() => ({}));
          if (response.status === 401) {
            handleExpiredSession();
            return;
          }
          if (!response.ok || !data.success) {
            setMessage(data.detail || 'Could not save creation to cloud.');
            return;
          }

          const newCreation = data.creation;
          setSavedCreations((previous) => [newCreation, ...previous]);
          setSelectedCreationId(newCreation.id);
          setMessage(`"${trimmedName}" saved to cloud storage successfully!`);
        }
      } catch (err) {
        console.error('Error saving to cloud:', err);
        setMessage('Network error: Unable to reach PolyGen cloud backend.');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // Guest fallback (local storage)
    const isExistingCreation =
      selectedCreationId !== null &&
      savedCreations.some((item) => item.id === selectedCreationId);

    if (isExistingCreation) {
      const updatedCreation: SavedCreation = {
        id: selectedCreationId,
        name: trimmedName,
        shape: currentShape,
        color,
        dimensions: { ...dimensions },
        prompt,
        creation_data: sceneData,
      };
      const nextCreations = savedCreations.map((item) =>
        item.id === selectedCreationId ? updatedCreation : item
      );
      try {
        localStorage.setItem('polygen-creations', JSON.stringify(nextCreations));
      } catch {
        setMessage('Browser storage is full. Sign in for cloud storage or delete older creations.');
        return;
      }

      setSavedCreations(nextCreations);
      setMessage('Saved locally. Sign in to sync your creations to the cloud!');
    } else {
      let creationId = Date.now();
      while (savedCreations.some((item) => item.id === creationId)) {
        creationId += 1;
      }

      const newCreation: SavedCreation = {
        id: creationId,
        name: trimmedName,
        shape: currentShape,
        color,
        dimensions: { ...dimensions },
        prompt,
        creation_data: sceneData,
      };
      const nextCreations = [...savedCreations, newCreation];
      try {
        localStorage.setItem('polygen-creations', JSON.stringify(nextCreations));
      } catch {
        setMessage('Browser storage is full. Sign in for cloud storage or delete older creations.');
        return;
      }

      setSavedCreations(nextCreations);
      setSelectedCreationId(creationId);
      setMessage('Saved locally. Sign in to sync your creations to the cloud!');
    }
  };

  // Reopen a saved object in the Studio.
const openCreation = (creation: SavedCreation) => {
  const scene = sceneRef.current;

  if (!scene) {
    setMessage('3D viewer is not ready. Please try again.');
    return;
  }

  // Read the saved scene. Older creations may not have scene data.
  let restoredObjects: SceneObject[] = [];

  try {
    if (creation.creation_data) {
      const parsed = JSON.parse(creation.creation_data);
      if (Array.isArray(parsed)) {
        restoredObjects = parsed.filter((item): item is SceneObject =>
          item &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          ['cube', 'sphere', 'cylinder', 'cone', 'torus'].includes(item.shape) &&
          typeof item.color === 'string' &&
          item.dimensions &&
          Number.isFinite(Number(item.dimensions.width)) &&
          Number.isFinite(Number(item.dimensions.height)) &&
          Number.isFinite(Number(item.dimensions.depth))
        ).map((item) => ({
          ...item,
          imageTexture:
            typeof item.imageTexture === 'string' && item.imageTexture.length > 0
              ? item.imageTexture
              : undefined,
          dimensions: {
            width: String(item.dimensions.width),
            height: String(item.dimensions.height),
            depth: String(item.dimensions.depth),
          },
          position: {
            x: Number(item.position?.x) || 0,
            y: Number(item.position?.y) || 0,
            z: Number(item.position?.z) || 0,
          },
        }));
      }
    }
  } catch {
    restoredObjects = [];
  }

  // Backward compatibility for older single-object creations.
  if (restoredObjects.length === 0) {
    restoredObjects = [{
      id: 'restored-' + creation.id,
      name: creation.name,
      shape: creation.shape,
      color: creation.color,
      dimensions: { ...creation.dimensions },
      position: { x: 0, y: 0, z: 0 },
    }];
  }

  // Remove old meshes from the Three.js scene.
  sceneMeshesRef.current.forEach((mesh) => {
    scene.remove(mesh);
    disposeMeshResources(mesh);
  });

  sceneMeshesRef.current.clear();

  // Recreate every saved object.
  restoredObjects.forEach((item) => {
    const material = new THREE.MeshStandardMaterial({
      color: item.imageTexture ? '#FFFFFF' : item.color,
      roughness: item.imageTexture ? 0.62 : 0.45,
      metalness: item.imageTexture ? 0.02 : 0.12,
    });
    const mesh = new THREE.Mesh(
      createGeometry(item.shape),
      material
    );

    if (item.imageTexture) {
      new THREE.TextureLoader().load(
        item.imageTexture,
        (texture) => {
          if (sceneMeshesRef.current.get(item.id) !== mesh) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 8;
          material.map = texture;
          material.color.set('#FFFFFF');
          material.needsUpdate = true;
        },
        undefined,
        (error) => {
          console.error('Unable to restore image texture:', error);
        }
      );
    }

    const base = getDimensions(item.shape);

    mesh.scale.set(
      Math.max(Number(item.dimensions.width) / Number(base.width), 0.01),
      Math.max(Number(item.dimensions.height) / Number(base.height), 0.01),
      Math.max(Number(item.dimensions.depth) / Number(base.depth), 0.01)
    );

    mesh.position.set(
      item.position.x,
      item.position.y,
      item.position.z
    );

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
    sceneMeshesRef.current.set(item.id, mesh);
  });

  // Select the first restored object.
  const firstObject = restoredObjects[0];
  const firstMesh = sceneMeshesRef.current.get(firstObject.id);

  if (firstMesh) {
    meshRef.current = firstMesh;
    selectedObjectIdRef.current = firstObject.id;
    setSelectedObjectId(firstObject.id);
  }

  setSceneObjects(restoredObjects);
  setSelectedCreationId(creation.id);
  setObjectName(creation.name);
  setCurrentShape(firstObject.shape);
  setDimensions({ ...firstObject.dimensions });
  setColor(firstObject.color);
  setPrompt(creation.prompt);

  setMessage('Saved scene reopened successfully!');
  setActiveView('studio');
};

  // Delete a saved object.
  const deleteCreation = async (id: number) => {
    const token = localStorage.getItem('polygen_token');

    if (user && token) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/creations/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));
        if (response.status === 401) {
          handleExpiredSession();
          return;
        }
        if (!response.ok) {
          setMessage(data.detail || 'Could not delete creation from cloud.');
          return;
        }

        setSavedCreations((previous) => previous.filter((item) => item.id !== id));
        if (selectedCreationId === id) {
          setSelectedCreationId(null);
        }
        setMessage('Creation deleted from cloud.');
      } catch (err) {
        console.error('Error deleting creation:', err);
        setMessage('Network error: Could not delete creation.');
      }
      return;
    }

    // Guest delete
    const nextCreations = savedCreations.filter((creation) => creation.id !== id);
    try {
      localStorage.setItem('polygen-creations', JSON.stringify(nextCreations));
    } catch {
      setMessage('Unable to update browser storage.');
      return;
    }
    setSavedCreations(nextCreations);
    if (selectedCreationId === id) {
      setSelectedCreationId(null);
    }
    setMessage('Creation deleted.');
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          polygen<span>.</span>
          <small>CREATIVE STUDIO</small>
        </div>

        <div className="sidebar-section">
          <p className="side-label">WORKSPACE</p>

          <button
            type="button"
            className={`nav-item ${activeView === 'studio' ? 'active' : ''
              }`}
            onClick={() => setActiveView('studio')}
          >
            <PanelsTopLeft size={18} strokeWidth={1.8} />
            Studio
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'creations' ? 'active' : ''
              }`}
            onClick={() => setActiveView('creations')}
          >
            <Layers3 size={18} strokeWidth={1.8} />
            My creations
            <span style={{ marginLeft: 'auto', fontSize: '12px' }}>
              {savedCreations.length}
            </span>
          </button>

          {user && (
            <button
              type="button"
              className={`nav-item ${activeView === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveView('profile')}
            >
              <User size={18} strokeWidth={1.8} />
              User profile
            </button>
          )}

          <button
            type="button"
            className="nav-item"
            onClick={() => setActiveView('recent')}
          >
            <Clock3 size={18} strokeWidth={1.8} />
            Recent projects
          </button>
        </div>

        <div className="sidebar-bottom">
          <div
            className="profile-mark"
            style={{
              background: user ? '#D7E5DC' : '#E5ECE6',
              color: '#252B27',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {user ? user.email.charAt(0).toUpperCase() : 'P'}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <strong
              style={{
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: '12px',
              }}
              title={user ? user.email : 'PolyGen Guest'}
            >
              {user ? user.email : 'PolyGen Guest'}
            </strong>
            <small style={{ color: user ? '#587363' : '#68716B' }}>
              {user ? 'Verified User Ã‚Â· v0.1' : 'Personal studio Ã‚Â· v0.1'}
            </small>
          </div>
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#68716B',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogOut size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
                setAuthModalOpen(true);
              }}
              title="Log in"
              aria-label="Log in"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#587363',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogIn size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* Main workspace */}
      <main className="studio-main">
        <header className="studio-header">
          <div>
            <p className="eyebrow">YOUR CREATIVE WORKSPACE / 001</p>
            <h1>
              Make something <span>different.</span>
            </h1>
            <p className="header-description">
              Shape your ideas into interactive 3D creations.
            </p>
          </div>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="save-status">
              <span className="status-dot" />
              Local workspace
            </span>

            {user ? (
              <>
                <div className="user-badge" title={`Signed in as ${user.email}`}>
                  <User size={13} color="#587363" />
                  <span>{user.email}</span>
                </div>
                <button
                  type="button"
                  className={`auth-action-btn ${activeView === 'profile' ? 'primary' : ''}`}
                  onClick={() => setActiveView(activeView === 'profile' ? 'studio' : 'profile')}
                >
                  <ShieldCheck size={14} />
                  Profile
                </button>
                <button
                  type="button"
                  className="auth-action-btn"
                  onClick={handleLogout}
                  title="Sign out of PolyGen"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="auth-action-btn"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthModalOpen(true);
                  }}
                >
                  <LogIn size={14} />
                  Log in
                </button>
                <button
                  type="button"
                  className="auth-action-btn primary"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError(null);
                    setAuthModalOpen(true);
                  }}
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </header>

        {/* Studio stays mounted so the Three.js canvas is not destroyed. */}
        <section
          className="studio-layout"
          style={{
            display: activeView === 'studio' ? 'grid' : 'none',
          }}
        >
          <div className="canvas-column">
            <div className="canvas-card">
              <div className="canvas-toolbar">
                <div>
                  <p className="eyebrow">LIVE PREVIEW</p>
                  <h2>{objectName}</h2>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span className="object-tag">{sceneObjects.length} OBJECT(S)</span>

                  <button
                    type="button"
                    onClick={undoScene}
                    disabled={undoStackRef.current.length === 0}
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo"
                    className="create-button"
                    style={{ padding: '9px 11px', opacity: undoStackRef.current.length === 0 ? 0.45 : 1 }}
                  >
                    <Undo2 size={15} />
                    Undo
                  </button>

                  <button
                    type="button"
                    onClick={redoScene}
                    disabled={redoStackRef.current.length === 0}
                    title="Redo (Ctrl+Y)"
                    aria-label="Redo"
                    className="create-button"
                    style={{ padding: '9px 11px', opacity: redoStackRef.current.length === 0 ? 0.45 : 1 }}
                  >
                    <Redo2 size={15} />
                    Redo
                  </button>

                  <button
                    type="button"
                    onClick={saveCreation}
                    className="create-button"
                    disabled={isSaving}
                  >
                    <FolderOpen size={15} />
                    {isSaving
                      ? 'Saving...'
                      : selectedCreationId !== null
                        ? 'Save changes'
                        : 'Save creation'}
                  </button>

                  <button
                    type="button"
                    onClick={exportCurrentCreation}
                    className="create-button"
                    title="Download current model as GLB"
                  >
                    <Download size={15} />
                    Export GLB
                  </button>
                </div>
              </div>

              <div className="viewer" ref={mountRef}>
                <button
                  type="button"
                  className="reset-camera"
                  onClick={resetCamera}
                >
                  <RotateCcw size={13} />
                  Reset view
                </button>
              </div>

              <div className="canvas-footer">
                <span>Drag to rotate Ã‚Â· Scroll to zoom</span>
                <span>{sceneObjects.length} object(s) in scene</span>
              </div>
            </div>

            {/* Idea console */}
            <div className="idea-card">
              <div className="idea-heading">
                <div>
                  <p className="eyebrow">IDEA TO OBJECT</p>
                  <h2>What are you imagining?</h2>
                </div>
                <span className="idea-number">01 Ã¢â‚¬â€ 03</span>
              </div>

              <form onSubmit={handleSubmit}>
                <textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Try: Create a red sphere / laal gola / Ã Â¤Â¨Ã Â¥â‚¬Ã Â¤Â²Ã Â¤Â¾ Ã Â¤ËœÃ Â¤Â¨ / green cylinder..."
                />

                <div className="idea-submit-row">
                  <p>{message}</p>
                  <button type="submit" className="create-button">
                    Preview idea
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              </form>

              <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid #E2E6E1' }}>
                <p className="eyebrow">IMAGE TO 3D / PREPARATION</p>
                <h3 style={{ margin: '6px 0 12px', fontSize: '16px' }}>Upload a reference image</h3>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  aria-label="Upload a reference image"
                />
                <p style={{ color: '#68716B', fontSize: '12px', margin: '9px 0' }}>{imageStatus}</p>
                {imagePreview && (
                  <div style={{ marginTop: '12px' }}>
                    <img
                      src={imagePreview}
                      alt="Uploaded image preview"
                      style={{ display: 'block', maxWidth: '100%', maxHeight: '240px', objectFit: 'contain', borderRadius: '10px', border: '1px solid #E2E6E1', background: '#FFFFFF' }}
                    />
                    <p style={{ color: '#68716B', fontSize: '12px', marginTop: '7px' }}>{imageName}</p>


                    <button
                      type="button"
                      className="create-button"
                      onClick={handleGenerateImageModel}
                      style={{ marginTop: '10px' }}
                    >
                      <Sparkles size={15} />
                      Generate basic 3D prototype
                    </button>

                    <p
                      style={{
                        color: '#68716B',
                        fontSize: '11px',
                        lineHeight: 1.5,
                        marginTop: '8px'
                      }}
                    >
                      Creates a basic sphere with your uploaded image
                      applied as a texture. This is not full AI
                      object reconstruction.
                    </p>

                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Properties inspector */}
          <aside className="inspector">
            <div className="inspector-heading">
              <p className="eyebrow">OBJECT SETTINGS</p>
              <h2>
                <SlidersHorizontal size={19} strokeWidth={1.8} />
                Inspector
              </h2>
            </div>

            <div className="inspector-section">
              <p className="section-label">SCENE OBJECTS ({sceneObjects.length})</p>
              <div style={{ display: 'grid', gap: '7px' }}>
                {sceneObjects.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSceneObject(item.id)}
                    aria-pressed={selectedObjectId === item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      width: '100%',
                      padding: '9px 10px',
                      border: selectedObjectId === item.id
                        ? '1px solid #789483'
                        : '1px solid #E2E6E1',
                      borderRadius: '8px',
                      background: selectedObjectId === item.id ? '#EDF3EE' : '#FFFFFF',
                      color: '#252B27',
                      cursor: 'pointer',
                      textAlign: 'left',
                      font: 'inherit',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: '12px',
                        height: '12px',
                        flexShrink: 0,
                        borderRadius: '50%',
                        background: item.color,
                        border: '1px solid rgba(0,0,0,0.12)',
                      }}
                    />
                    <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px' }}>
                      {item.name || `${item.shape} ${index + 1}`}
                    </span>
                    <span style={{ color: '#8F9992', fontSize: '10px' }}>
                      {item.shape}
                    </span>
                  </button>
                ))}
              </div>

              {sceneObjects.length === 0 && (
                <p style={{ color: '#68716B', fontSize: '12px', margin: '8px 0' }}>
                  Scene is empty. Generate a shape to get started.
                </p>
              )}

              <button
                type="button"
                onClick={() => selectedObjectId && duplicateSceneObject(selectedObjectId)}
                disabled={!selectedObjectId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  marginTop: '10px',
                  padding: '9px',
                  border: '1px solid #C9D9CE',
                  borderRadius: '8px',
                  background: selectedObjectId ? '#EDF3EE' : '#F5F5F5',
                  color: selectedObjectId ? '#587363' : '#A0A0A0',
                  cursor: selectedObjectId ? 'pointer' : 'not-allowed',
                  font: 'inherit',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <Layers3 size={15} />
                Duplicate selected object
              </button>

              <button
                type="button"
                onClick={() => selectedObjectId && deleteSceneObject(selectedObjectId)}
                disabled={!selectedObjectId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  marginTop: '10px',
                  padding: '9px',
                  border: '1px solid #E8C9C9',
                  borderRadius: '8px',
                  background: selectedObjectId ? '#FFF5F5' : '#F5F5F5',
                  color: selectedObjectId ? '#B04444' : '#A0A0A0',
                  cursor: selectedObjectId ? 'pointer' : 'not-allowed',
                  font: 'inherit',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <Trash2 size={15} />
                Delete selected object
              </button>
            </div>

            <div className="inspector-section">
              <p className="section-label">SELECTED OBJECT</p>
              {!selectedObjectId && (
                <p style={{ color: '#68716B', fontSize: '12px' }}>
                  No object selected.
                </p>
              )}
              <div className="selected-object">
                <div className="object-thumbnail">
                  <Box size={23} strokeWidth={1.6} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <input
                    type="text"
                    value={objectName}
                    disabled={!selectedObjectId}
                    onChange={(event) => {
                      const nextName = event.target.value;
                      setObjectName(nextName);
                      updateSelectedSceneObject({ name: nextName });
                    }}
                    placeholder="Creation name"
                    aria-label="Creation name"
                    style={{
                      width: '100%',
                      padding: '5px 8px',
                      border: '1px solid #E2E6E1',
                      borderRadius: '6px',
                      background: '#FFFFFF',
                      color: '#252B27',
                      fontSize: '12px',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  />
                  <small style={{ display: 'block', marginTop: '4px', color: '#68716B', fontSize: '9px' }}>
                    Mesh Ã‚Â· Basic geometry
                  </small>
                </div>
              </div>
            </div>

            <div className="inspector-section">
              <p className="section-label">
                <Palette size={14} />
                APPEARANCE
              </p>

              <label className="property-label">
                Object colour
                <input
                  type="color"
                  value={color}
                  disabled={!selectedObjectId}
                  onChange={(event) => {
                    const nextColor = event.target.value;
                    setColor(nextColor);
                    updateSelectedSceneObject({ color: nextColor });
                  }}
                />
              </label>

              <div className="color-value">
                <span>Colour value</span>
                <strong>{color.toUpperCase()}</strong>
              </div>
            </div>

            <div className="inspector-section">
              <p className="section-label">
                <Ruler size={14} />
                DIMENSIONS
              </p>

              {(['width', 'height', 'depth'] as const).map((key) => (
                <label
                  className="dimension-row"
                  key={key}
                  style={{ alignItems: 'center', gap: '12px' }}
                >
                  <span style={{ textTransform: 'capitalize' }}>{key}</span>
                  <input
                    type="number"
                    disabled={!selectedObjectId}
                    min="0.1"
                    max="10"
                    step="0.1"
                    value={dimensions[key]}
                    onChange={(event) => updateDimension(key, event.target.value)}
                    onBlur={() => {
                      if (!dimensions[key] || Number(dimensions[key]) < 0.1) {
                        const nextDimensions = { ...dimensions, [key]: '0.1' };
                        setDimensions(nextDimensions);
                        updateSelectedSceneObject({ dimensions: nextDimensions });
                      }
                    }}
                    aria-label={`${key} dimension`}
                    style={{
                      width: '86px',
                      padding: '7px 9px',
                      border: '1px solid #E2E6E1',
                      borderRadius: '7px',
                      background: '#FFFFFF',
                      color: '#252B27',
                      font: 'inherit',
                      textAlign: 'right',
                    }}
                  />
                </label>
              ))}
            </div>

            <div className="inspector-note">
              <Sparkles size={17} />
              <p>
                Adjust width, height and depth to resize your object.
                Values are saved and included in GLB exports.
              </p>
            </div>
          </aside>
        </section>

        {/* My Creations view */}
        {activeView === 'creations' && (
          <section style={{ padding: '30px 0' }}>
            <div
              style={{
                marginBottom: '25px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <p className="eyebrow">
                  {user ? 'CLOUD WORKSPACE / LIBRARY' : 'LOCAL WORKSPACE / LIBRARY'}
                </p>
                <h2 style={{ fontSize: '28px', margin: '8px 0' }}>
                  My creations
                </h2>
                <p style={{ color: '#68716B', margin: 0 }}>
                  {user
                    ? `Your cloud-stored 3D creations (${user.email}).`
                    : 'Your saved 3D objects in local browser storage.'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {user ? (
                  <>
                    <span className="cloud-badge" title="Creations synced to SQLite backend">
                      <Cloud size={14} />
                      Cloud Storage
                    </span>
                    <button
                      type="button"
                      className="auth-action-btn"
                      onClick={() => loadCreations(user)}
                      disabled={creationsLoading}
                      title="Reload creations from cloud"
                    >
                      <RefreshCw size={13} className={creationsLoading ? 'spin' : ''} />
                      {creationsLoading ? 'Syncing...' : 'Refresh'}
                    </button>
                  </>
                ) : (
                  <span
                    className="cloud-badge"
                    style={{ background: '#FFF7E6', borderColor: '#FFE2A8', color: '#8A5D00' }}
                  >
                    Local storage only
                  </span>
                )}
              </div>
            </div>

            {!user && (
              <div className="guest-banner">
                <div>
                  <strong style={{ display: 'block', color: '#5A4305', fontSize: '13px' }}>
                    Want cloud access across all devices?
                  </strong>
                  <p className="guest-banner-text">
                    Sign in or create an account to save and access your 3D creations securely from our cloud database.
                  </p>
                </div>
                <button
                  type="button"
                  className="auth-action-btn primary"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                >
                  <LogIn size={14} />
                  Sign in to sync
                </button>
              </div>
            )}

            {creationsLoading ? (
              <div className="creations-loading-box">
                <RefreshCw size={32} className="spin" color="#8EAA9B" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ margin: '0 0 6px' }}>Loading your creations...</h3>
                <p style={{ color: '#68716B', fontSize: '13px', margin: 0 }}>
                  Retrieving your 3D assets from the PolyGen cloud database.
                </p>
              </div>
            ) : creationsError ? (
              <div className="creations-error-box">
                <AlertCircle size={32} color="#B02A37" style={{ margin: '0 auto 10px' }} />
                <h3 style={{ margin: '0 0 6px', color: '#B02A37' }}>Failed to load creations</h3>
                <p className="creations-error-message">{creationsError}</p>
                <button
                  type="button"
                  className="create-button"
                  onClick={() => loadCreations(user)}
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              </div>
            ) : savedCreations.length === 0 ? (
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E6E1',
                  borderRadius: '14px',
                  padding: '45px 20px',
                  textAlign: 'center',
                }}
              >
                <Box size={35} color="#8EAA9B" />
                <h3>No creations yet</h3>
                <p style={{ color: '#68716B' }}>
                  {user
                    ? 'Create a 3D object in Studio and click "Save creation" to store it in the cloud.'
                    : 'Create a 3D object in Studio and save it here.'}
                </p>
                <button
                  type="button"
                  className="create-button"
                  onClick={() => setActiveView('studio')}
                >
                  Go to Studio
                  <ArrowUpRight size={16} />
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fill, minmax(230px, 1fr))',
                  gap: '18px',
                }}
              >
                {savedCreations.map((creation) => (
                  <div
                    key={creation.id}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E6E1',
                      borderRadius: '14px',
                      padding: '20px',
                    }}
                  >
                    <CreationThumbnail creation={creation} />
                    <h3 style={{ margin: '0 0 6px' }}>
                      {creation.name}
                    </h3>
                    <p style={{ color: '#68716B', fontSize: '13px', margin: '0 0 6px' }}>
                      {creation.shape.toUpperCase()} Ã‚Â· {creation.color}
                    </p>
                    {creation.created_at && (
                      <p style={{ color: '#8F9992', fontSize: '11px', margin: '0 0 12px' }}>
                        Saved {new Date(creation.created_at).toLocaleDateString()}
                      </p>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        marginTop: creation.created_at ? '0' : '16px',
                      }}
                    >
                      <button
                        type="button"
                        className="create-button"
                        onClick={() => openCreation(creation)}
                      >
                        Open
                        <ArrowUpRight size={15} />
                      </button>

                      <button
                        type="button"
                        className="create-button"
                        onClick={() => exportSavedCreation(creation)}
                        title={`Export ${creation.name} as GLB`}
                      >
                        <Download size={15} />
                        Export
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteCreation(creation.id)}
                        aria-label={`Delete ${creation.name}`}
                        style={{
                          border: '1px solid #E2E6E1',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          color: '#68716B',
                        }}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Recent Projects view */}
        {activeView === 'recent' && (
          <section style={{ padding: '30px 0' }}>
            <div style={{ marginBottom: '25px' }}>
              <p className="eyebrow">WORKSPACE / RECENT ACTIVITY</p>
              <h2 style={{ fontSize: '28px', margin: '8px 0' }}>Recent Projects</h2>
              <p style={{ color: '#68716B' }}>
                Your five most recently saved 3D projects.
              </p>
            </div>

            {savedCreations.length === 0 ? (
              <div style={{
                background: '#FFFFFF',
                border: '1px solid #E2E6E1',
                borderRadius: '14px',
                padding: '45px 20px',
                textAlign: 'center'
              }}>
                <Box size={35} color="#8EAA9B" />
                <h3>No recent projects</h3>
                <p style={{ color: '#68716B' }}>
                  Your saved projects will appear here.
                </p>
                <button
                  type="button"
                  className="create-button"
                  onClick={() => setActiveView('studio')}
                >
                  Go to Studio
                  <ArrowUpRight size={16} />
                </button>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '18px'
              }}>
                {(user
                  ? savedCreations.slice(0, 5)
                  : [...savedCreations].reverse().slice(0, 5)
                ).map((creation) => (
                  <div
                    key={creation.id}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E6E1',
                      borderRadius: '14px',
                      padding: '20px'
                    }}
                  >
                    <CreationThumbnail creation={creation} />
                    <h3 style={{ margin: '12px 0 6px' }}>
                      {creation.name}
                    </h3>
                    <p style={{
                      color: '#68716B',
                      fontSize: '13px',
                      margin: '0 0 14px'
                    }}>
                      {creation.shape.toUpperCase()} · {creation.color}
                    </p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="create-button"
                        onClick={() => openCreation(creation)}
                      >
                        Open <ArrowUpRight size={15} />
                      </button>
                      <button
                        type="button"
                        className="create-button"
                        onClick={() => exportSavedCreation(creation)}
                      >
                        <Download size={15} /> Export
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
        {/* User Profile View */}
        {activeView === 'profile' && (
          <section style={{ padding: '30px 0' }}>
            <div style={{ marginBottom: '25px', textAlign: 'center' }}>
              <p className="eyebrow">ACCOUNT / SECURITY</p>
              <h2 style={{ fontSize: '28px', margin: '8px 0' }}>User Profile</h2>
              <p style={{ color: '#68716B' }}>Protected profile verified with JWT authentication.</p>
            </div>

            {user ? (
              <div className="profile-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    marginBottom: '20px',
                    paddingBottom: '16px',
                    borderBottom: '1px solid var(--line)',
                  }}
                >
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      background: '#D7E5DC',
                      color: '#252B27',
                      fontSize: '22px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '18px' }}>{user.email}</h3>
                    <span style={{ fontSize: '12px', color: '#2E7D32', fontWeight: 600 }}>
                      Ã¢â€”Â Active session verified
                    </span>
                  </div>
                </div>

                <div className="profile-field">
                  <span className="profile-label">User ID</span>
                  <span className="profile-value">#{user.id}</span>
                </div>

                <div className="profile-field">
                  <span className="profile-label">Email Address</span>
                  <span className="profile-value">{user.email}</span>
                </div>

                <div className="profile-field">
                  <span className="profile-label">Authentication Method</span>
                  <span className="profile-value">PBKDF2-HMAC-SHA256 & HS256 JWT</span>
                </div>

                {user.created_at && (
                  <div className="profile-field">
                    <span className="profile-label">Member Since</span>
                    <span className="profile-value">
                      {new Date(user.created_at).toLocaleString()}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button
                    type="button"
                    className="create-button"
                    onClick={() => setActiveView('studio')}
                    style={{ flex: 1 }}
                  >
                    Back to Studio
                  </button>
                  <button
                    type="button"
                    className="create-button"
                    onClick={handleLogout}
                    style={{ background: '#F1F4F1', color: '#252B27' }}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="profile-card" style={{ textAlign: 'center' }}>
                <p>Please log in to view your protected user profile.</p>
                <button
                  type="button"
                  className="create-button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthModalOpen(true);
                  }}
                  style={{ marginTop: '16px' }}
                >
                  <LogIn size={15} />
                  Sign In
                </button>
              </div>
            )}
          </section>
        )}

        <footer className="studio-footer">
          <span>POLYGEN Ã‚Â© 2026</span>
          <span>GENERATIVE TEXT-TO-3D ASSET PIPELINE</span>
        </footer>
      </main>

      {/* Authentication Modal */}
      {authModalOpen && (
        <div
          className="auth-modal-backdrop"
          onClick={() => setAuthModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="auth-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="auth-modal-close"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close authentication modal"
            >
              <X size={18} />
            </button>

            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab ${authMode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError(null);
                }}
              >
                Create Account
              </button>
            </div>

            {authError && <div className="auth-error">{authError}</div>}

            <form
              onSubmit={authMode === 'login' ? handleLogin : handleSignup}
              className="auth-form"
            >
              <label>
                Email address
                <input
                  type="email"
                  required
                  className="auth-input"
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={authMode === 'signup' ? 8 : 1}
                  className="auth-input"
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                  placeholder={
                    authMode === 'signup'
                      ? 'At least 8 characters'
                      : 'Enter your password'
                  }
                />
              </label>

              {authMode === 'signup' && (
                <label>
                  Confirm Password
                  <input
                    type="password"
                    required
                    minLength={8}
                    className="auth-input"
                    value={authConfirmPassword}
                    onChange={(event) => setAuthConfirmPassword(event.target.value)}
                    placeholder="Confirm your password"
                  />
                </label>
              )}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={authLoading}
              >
                {authLoading ? (
                  'Processing...'
                ) : authMode === 'login' ? (
                  <>
                    <LogIn size={16} />
                    Sign In
                  </>
                ) : (
                  <>
                    <User size={16} />
                    Create Account
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
