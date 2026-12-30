import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, ExternalLink, Github, X } from 'lucide-react';
import './rotunda-projects.css';

export interface RotundaProject {
  n: string;
  name: string;
  type?: string;
  badge?: string;
  description: string;
  tags?: string[];
  url?: string;
  github?: string;
  accent?: string;
  tint?: string;
  previewSrc?: string;
  previewImages?: string[];
  previews?: Array<{ src?: string } | string>;
}

export interface RotundaProjectsProps {
  projects: RotundaProject[];
  onOpenProject: (project: RotundaProject) => void;
  className?: string;
}

const DEFAULT_ACCENT = '#f5b864';
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function resolveProjectAccent(project?: RotundaProject | null): string {
  if (project?.tint && HEX_COLOR_RE.test(project.tint.trim())) {
    return project.tint.trim();
  }
  if (project?.accent && HEX_COLOR_RE.test(project.accent.trim())) {
    return project.accent.trim();
  }
  return DEFAULT_ACCENT;
}
const TIERS_COUNT = 12;
const PANELS_PER_TIER = 14;
const TOTAL_SCREENS = TIERS_COUNT * PANELS_PER_TIER; // 168 screens
const ROTUNDA_RADIUS = 8.4;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(245, 184, 100, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createCurvedScreenGeometry(
  arcAngle: number,
  height: number,
  radius: number,
  segX = 20
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfH = height / 2;

  for (let iy = 0; iy <= 1; iy++) {
    const v = iy;
    const y = -halfH + iy * height;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const theta = -arcAngle / 2 + u * arcAngle;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const x = radius * sinT;
      const z = -radius * cosT;

      positions.push(x, y, z);
      normals.push(-sinT, 0, cosT);
      uvs.push(u, v);
    }
  }

  const rowStride = segX + 1;
  for (let ix = 0; ix < segX; ix++) {
    const v00 = ix;
    const v10 = ix + 1;
    const v01 = rowStride + ix;
    const v11 = rowStride + ix + 1;

    indices.push(v00, v10, v11);
    indices.push(v00, v11, v01);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  return geometry;
}

function getProjectImageUrls(project: RotundaProject): string[] {
  const urls: string[] = [];
  if (Array.isArray(project.previewImages)) {
    for (const u of project.previewImages) {
      if (typeof u === 'string' && u.length > 0) urls.push(u);
    }
  }
  if (Array.isArray(project.previews)) {
    for (const item of project.previews) {
      const src = typeof item === 'string' ? item : item?.src;
      if (typeof src === 'string' && src.length > 0 && !urls.includes(src)) {
        urls.push(src);
      }
    }
  }
  if (project.previewSrc && !urls.includes(project.previewSrc)) {
    urls.unshift(project.previewSrc);
  }
  return urls;
}

function drawFullBleedScreen(
  canvas: HTMLCanvasElement,
  project: RotundaProject,
  img: HTMLImageElement | null
) {
  const width = 1024;
  const height = 640;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const accent = resolveProjectAccent(project);

  ctx.fillStyle = '#090c12';
  ctx.fillRect(0, 0, width, height);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = width / height;

    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (imgAspect > boxAspect) {
      sw = img.naturalHeight * boxAspect;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxAspect;
      sy = 0; // top-aligned
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
  } else {
    const grad = ctx.createRadialGradient(
      width * 0.78,
      height * 0.25,
      20,
      width * 0.78,
      height * 0.25,
      440
    );
    grad.addColorStop(0, hexToRgba(accent, 0.24));
    grad.addColorStop(1, 'rgba(9, 12, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = accent;
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.fillText(`// ${project.n}`, 48, 120);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '300 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(project.name, 48, 190);
  }

  // Crisp 1px subtle edge highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);
}

function loadScreenTexture(
  project: RotundaProject,
  imageUrl: string | undefined,
  maxAnisotropy: number,
  isDisposed: () => boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  drawFullBleedScreen(canvas, project, null);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;

  if (imageUrl) {
    const img = new Image();
    if (!imageUrl.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (isDisposed()) return;
      drawFullBleedScreen(canvas, project, img);
      texture.needsUpdate = true;
    };
    img.src = imageUrl;
  }

  return texture;
}

function createCreamAmberFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    12,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, '#f2e2c6');
  grad.addColorStop(0.28, '#b89362');
  grad.addColorStop(0.62, '#3d2c1c');
  grad.addColorStop(1, '#050608');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createTrenchcoatSilhouetteTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#07080b';

  // Head
  ctx.beginPath();
  ctx.ellipse(128, 58, 19, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  // Collar / neck
  ctx.beginPath();
  ctx.moveTo(116, 78);
  ctx.lineTo(140, 78);
  ctx.lineTo(146, 100);
  ctx.lineTo(110, 100);
  ctx.closePath();
  ctx.fill();

  // Tailored trenchcoat & shoulders
  ctx.beginPath();
  ctx.moveTo(80, 106);
  ctx.quadraticCurveTo(128, 92, 176, 106);
  ctx.lineTo(190, 210);
  ctx.lineTo(176, 352);
  ctx.lineTo(80, 352);
  ctx.lineTo(66, 210);
  ctx.closePath();
  ctx.fill();

  // Left leg & boot
  ctx.beginPath();
  ctx.moveTo(96, 350);
  ctx.lineTo(122, 350);
  ctx.lineTo(118, 488);
  ctx.lineTo(98, 494);
  ctx.lineTo(92, 488);
  ctx.closePath();
  ctx.fill();

  // Right leg & boot
  ctx.beginPath();
  ctx.moveTo(134, 350);
  ctx.lineTo(160, 350);
  ctx.lineTo(164, 488);
  ctx.lineTo(158, 494);
  ctx.lineTo(138, 488);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(5, 6, 8, 0.78)');
  grad.addColorStop(0.55, 'rgba(5, 6, 8, 0.28)');
  grad.addColorStop(1, 'rgba(5, 6, 8, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBloomHaloTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    10,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.28)');
  grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface PanelData {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  screenMat: THREE.MeshBasicMaterial;
  haloMat: THREE.MeshBasicMaterial;
  projectIndex: number;
  tier: number;
  col: number;
  angle: number;
  baseY: number;
  imageIndex: number;
}

export const RotundaProjects: React.FC<RotundaProjectsProps> = ({
  projects,
  onOpenProject,
  className = '',
}) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const isInViewRef = useRef<boolean>(false);
  const fullscreenOpenRef = useRef<boolean>(false);
  const syncLoopRef = useRef<(() => void) | null>(null);
  const closeFullscreenBtnRef = useRef<HTMLButtonElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState<number>(0);
  const [hoveredProject, setHoveredProject] = useState<RotundaProject | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [depthMeters, setDepthMeters] = useState<number>(28.1);
  const [isAtFloor, setIsAtFloor] = useState<boolean>(false);

  const lastDepthStrRef = useRef<string>('28.1');
  const lastAtFloorRef = useRef<boolean>(false);

  const activeIndexRef = useRef<number>(0);
  const selectedIndexRef = useRef<number | null>(null);
  const selectedPanelRef = useRef<PanelData | null>(null);
  const hoveredPanelRef = useRef<PanelData | null>(null);

  const targetScrollProgressRef = useRef<number>(0);
  const currentScrollProgressRef = useRef<number>(0);

  const targetRotationRef = useRef<number>(0);
  const currentRotationRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const parallaxRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragTravelRef = useRef<number>(0);

  const onOpenProjectRef = useRef(onOpenProject);
  onOpenProjectRef.current = onOpenProject;

  const projectsRef = useRef(projects);
  projectsRef.current = projects;

  const panelsRef = useRef<PanelData[]>([]);
  const maxAnisotropyRef = useRef<number>(4);
  const sharedTexturesRef = useRef<THREE.CanvasTexture[]>([]);

  const scrollToFloor = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const targetY = window.scrollY + rect.top + (runway.offsetHeight - window.innerHeight);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const scrollToTop = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const targetY = window.scrollY + rect.top;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const rotateToProject = useCallback(
    (projectIndex: number, pullOut: boolean) => {
      const count = projectsRef.current.length;
      if (count === 0) return;
      const wrapped = ((projectIndex % count) + count) % count;

      if (currentScrollProgressRef.current < 0.85) {
        scrollToFloor();
      }

      const floorPanels = panelsRef.current.filter(
        (p) => p.tier === 0 && p.projectIndex === wrapped
      );
      const chosen = floorPanels[0] || panelsRef.current[0];
      if (!chosen) return;

      const desired = chosen.angle;
      const current = targetRotationRef.current;
      let diff = (desired - current) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;

      targetRotationRef.current = current + diff;
      velocityRef.current = 0;
      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);

      if (pullOut) {
        selectedIndexRef.current = wrapped;
        selectedPanelRef.current = chosen;
        setSelectedIndex(wrapped);
      } else {
        selectedIndexRef.current = null;
        selectedPanelRef.current = null;
        setSelectedIndex(null);
      }
    },
    [scrollToFloor]
  );

  const handleHangBack = useCallback(() => {
    selectedIndexRef.current = null;
    selectedPanelRef.current = null;
    setSelectedIndex(null);
  }, []);

  const alignRotundaToProject = useCallback((projectIndex: number) => {
    const count = projectsRef.current.length;
    if (count === 0) return;
    const wrapped = ((projectIndex % count) + count) % count;
    const floorPanels = panelsRef.current.filter(
      (p) => p.tier === 0 && p.projectIndex === wrapped
    );
    const chosen = floorPanels[0] || panelsRef.current[0];
    if (chosen) {
      const desired = chosen.angle;
      const current = targetRotationRef.current;
      let diff = (desired - current) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      targetRotationRef.current = current + diff;
      velocityRef.current = 0;
      selectedPanelRef.current = chosen;
    }
    activeIndexRef.current = wrapped;
    selectedIndexRef.current = wrapped;
    setActiveIndex(wrapped);
    setSelectedIndex(wrapped);
  }, []);

  const openFullscreenPreview = useCallback(
    (projectIndex: number, imageIdx = 0) => {
      const count = projectsRef.current.length;
      if (count === 0) return;
      const wrapped = ((projectIndex % count) + count) % count;
      if (reticleRef.current) {
        reticleRef.current.style.opacity = '0';
      }
      hoveredPanelRef.current = null;
      setHoveredProject(null);
      setFullscreenImageIndex(Math.max(0, imageIdx));
      setFullscreenIndex(wrapped);
    },
    []
  );

  const closeFullscreenPreview = useCallback(() => {
    setFullscreenIndex(null);
  }, []);

  const stepFullscreenProject = useCallback(
    (delta: number) => {
      const count = projectsRef.current.length;
      if (count === 0) return;
      setFullscreenIndex((prev) => {
        const base = prev ?? activeIndexRef.current;
        const next = ((base + delta) % count + count) % count;
        alignRotundaToProject(next);
        return next;
      });
      setFullscreenImageIndex(0);
    },
    [alignRotundaToProject]
  );

  // Pause 3D rAF loop, lock page scroll, and wire keyboard navigation while full-screen preview is open
  useEffect(() => {
    const isOpen = fullscreenIndex !== null;
    fullscreenOpenRef.current = isOpen;
    syncLoopRef.current?.();

    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeFullscreenBtnRef.current?.focus();

    const onFullscreenKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') {
        e.preventDefault();
        closeFullscreenPreview();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepFullscreenProject(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFullscreenProject(-1);
      }
    };

    window.addEventListener('keydown', onFullscreenKeyDown, true);
    document.addEventListener('keydown', onFullscreenKeyDown, true);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onFullscreenKeyDown, true);
      document.removeEventListener('keydown', onFullscreenKeyDown, true);
    };
  }, [fullscreenIndex, closeFullscreenPreview, stepFullscreenProject]);

  // Scroll progress tracking
  useEffect(() => {
    const updateScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      targetScrollProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 720;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#050608', 0.02);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 120);
    camera.position.set(0, 26, 0.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    maxAnisotropyRef.current = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Warm glowing cream-amber floor at y = -1.35
    const floorTexture = createCreamAmberFloorTexture();
    const floorGeo = new THREE.CircleGeometry(ROTUNDA_RADIUS + 1.2, 64);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTexture,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.35;
    scene.add(floorMesh);

    // Refined trenchcoat silhouetted standing figure at (0, -0.35, -0.8)
    const figureTex = createTrenchcoatSilhouetteTexture();
    const figureMat = new THREE.SpriteMaterial({
      map: figureTex,
      transparent: true,
      depthWrite: false,
    });
    const figureSprite = new THREE.Sprite(figureMat);
    figureSprite.scale.set(1.0, 2.0, 1);
    figureSprite.position.set(0, -0.35, -0.8);
    scene.add(figureSprite);

    // Soft elongated shadow beneath/behind boots on the bright floor
    const shadowTex = createSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.1, 2.1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.34, -0.15);
    scene.add(shadowMesh);

    // Tall 12-tier cylindrical shaft
    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const thetaStep = (Math.PI * 2) / PANELS_PER_TIER;
    const screenArc = thetaStep * 0.91;
    const screenWidth = ROTUNDA_RADIUS * screenArc;
    const screenHeight = screenWidth * (10 / 16); // 16:10 aspect ratio
    const tierSpacing = screenHeight * 1.07;

    const screenGeo = createCurvedScreenGeometry(screenArc, screenHeight, ROTUNDA_RADIUS, 20);
    const haloTex = createBloomHaloTexture();
    const haloGeo = new THREE.PlaneGeometry(screenWidth * 1.7, screenHeight * 1.85);

    const materials: THREE.MeshBasicMaterial[] = [];
    const haloMaterials: THREE.MeshBasicMaterial[] = [];
    const panels: PanelData[] = [];

    const initialAccent = resolveProjectAccent(projectsRef.current[0]);
    const accentColor = new THREE.Color(initialAccent);

    for (let tier = 0; tier < TIERS_COUNT; tier++) {
      const baseY = 0.65 + tier * tierSpacing;

      for (let col = 0; col < PANELS_PER_TIER; col++) {
        const count = Math.max(1, projectsRef.current.length);
        const projectIndex = (col + tier * 2) % count;
        const imageIndex = tier % 3;
        const angle = col * thetaStep;

        const screenMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color('#d8d8e2'),
          toneMapped: false,
          transparent: true,
          opacity: 1,
        });
        materials.push(screenMat);

        const haloMat = new THREE.MeshBasicMaterial({
          map: haloTex,
          color: accentColor,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        haloMaterials.push(haloMat);

        const panelGroup = new THREE.Group();
        panelGroup.rotation.y = -angle;
        panelGroup.position.y = baseY;

        const screenMesh = new THREE.Mesh(screenGeo, screenMat);
        screenMesh.userData = { panelIndex: panels.length };

        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.position.set(0, 0, -ROTUNDA_RADIUS - 0.12);

        panelGroup.add(haloMesh, screenMesh);
        carouselGroup.add(panelGroup);

        panels.push({
          group: panelGroup,
          screenMesh,
          screenMat,
          haloMat,
          projectIndex,
          tier,
          col,
          angle,
          baseY,
          imageIndex,
        });
      }
    }
    panelsRef.current = panels;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const domElem = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      dragStartXRef.current = e.clientX;
      dragTravelRef.current = 0;
      velocityRef.current = 0;
      if (domElem.setPointerCapture) {
        try {
          domElem.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failure
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = domElem.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const inside =
        localX >= 0 && localX <= rect.width && localY >= 0 && localY <= rect.height;

      if (reticleRef.current) {
        if (inside) {
          reticleRef.current.style.transform = `translate3d(${localX}px, ${localY}px, 0) translate(-50%, -50%)`;
          reticleRef.current.style.opacity = '1';
        } else {
          reticleRef.current.style.opacity = '0';
        }
      }

      if (inside) {
        parallaxRef.current.x = (localX / rect.width - 0.5) * 2;
        parallaxRef.current.y = (localY / rect.height - 0.5) * 2;
      }

      if (isDraggingRef.current) {
        const dx = e.clientX - dragStartXRef.current;
        dragStartXRef.current = e.clientX;
        dragTravelRef.current += Math.abs(dx);
        const deltaRot = dx * 0.0045;
        targetRotationRef.current += deltaRot;
        velocityRef.current = deltaRot;
        return;
      }

      if (!inside) {
        if (hoveredPanelRef.current !== null) {
          hoveredPanelRef.current = null;
          setHoveredProject(null);
        }
        return;
      }

      pointer.x = (localX / rect.width) * 2 - 1;
      pointer.y = -(localY / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        panels.map((p) => p.screenMesh),
        false
      );
      if (hits.length > 0) {
        const pIdx = hits[0].object.userData.panelIndex as number;
        const hitPanel = panels[pIdx];
        if (hoveredPanelRef.current !== hitPanel) {
          hoveredPanelRef.current = hitPanel;
          setHoveredProject(projectsRef.current[hitPanel.projectIndex] || null);
        }
      } else if (hoveredPanelRef.current !== null) {
        hoveredPanelRef.current = null;
        setHoveredProject(null);
      }
    };

    const onPointerLeave = () => {
      if (reticleRef.current) {
        reticleRef.current.style.opacity = '0';
      }
      hoveredPanelRef.current = null;
      setHoveredProject(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      if (domElem.hasPointerCapture?.(e.pointerId)) {
        try {
          domElem.releasePointerCapture(e.pointerId);
        } catch {
          // ignore release failure
        }
      }

      if (dragTravelRef.current < 6) {
        const rect = domElem.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(
          panels.map((p) => p.screenMesh),
          false
        );
        if (hits.length > 0) {
          const pIdx = hits[0].object.userData.panelIndex as number;
          const hitPanel = panels[pIdx];
          const desired = hitPanel.angle;
          const current = targetRotationRef.current;
          let diff = (desired - current) % (Math.PI * 2);
          if (diff > Math.PI) diff -= Math.PI * 2;
          if (diff < -Math.PI) diff += Math.PI * 2;
          targetRotationRef.current = current + diff;
          velocityRef.current = 0;

          activeIndexRef.current = hitPanel.projectIndex;
          setActiveIndex(hitPanel.projectIndex);
          selectedIndexRef.current = hitPanel.projectIndex;
          selectedPanelRef.current = hitPanel;
          setSelectedIndex(hitPanel.projectIndex);

          openFullscreenPreview(hitPanel.projectIndex, hitPanel.imageIndex);
        }
      }
    };

    // Wheel-to-rotate ONLY when Shift is held or horizontal trackpad swipe
    const onWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (e.shiftKey || isHorizontal) {
        e.preventDefault();
        const delta = -(e.deltaX || e.deltaY) * 0.0014;
        targetRotationRef.current += delta;
        velocityRef.current = delta * 0.5;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (fullscreenOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (selectedIndexRef.current !== null) {
          handleHangBack();
        }
        return;
      }

      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;

      const runway = runwayRef.current;
      const activeEl = document.activeElement as HTMLElement | null;
      const isFocusedInside = Boolean(runway && activeEl && runway.contains(activeEl));

      if (!isFocusedInside) {
        // Do not hijack when another interactive widget or section has focus
        if (activeEl && activeEl !== document.body && activeEl !== document.documentElement) {
          return;
        }
        if (!isInViewRef.current || !runway) return;
        const rect = runway.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        if (rect.top > vh * 0.5 || rect.bottom < vh * 0.5) {
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        rotateToProject(activeIndexRef.current + 1, selectedIndexRef.current !== null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        rotateToProject(activeIndexRef.current - 1, selectedIndexRef.current !== null);
      }
    };

    domElem.addEventListener('pointerdown', onPointerDown);
    domElem.addEventListener('pointermove', onPointerMove);
    domElem.addEventListener('pointerleave', onPointerLeave);
    domElem.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('pointercancel', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let isRunning = false;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let frameCount = 0;
    let lastFpsTime = performance.now();

    const colorHero = new THREE.Color('#ffffff');
    const colorActive = new THREE.Color('#d8d8e2');
    const colorDimmed = new THREE.Color('#5c5e6a');
    const floorNeutral = new THREE.Color('#ffffff');
    const floorTintTarget = new THREE.Color();

    const animate = () => {
      if (!isRunning) return;
      rafId = requestAnimationFrame(animate);

      frameCount++;
      const now = performance.now();
      if (now - lastFpsTime >= 500) {
        setFps(Math.round((frameCount * 1000) / (now - lastFpsTime)));
        frameCount = 0;
        lastFpsTime = now;
      }

      const prevProg = currentScrollProgressRef.current;
      const nextProg =
        prevProg + (targetScrollProgressRef.current - prevProg) * 0.08;
      currentScrollProgressRef.current = nextProg;

      const descentVel = nextProg - prevProg;
      if (Math.abs(descentVel) > 0.0001) {
        targetRotationRef.current += descentVel * 3.8;
      }

      const depth = Math.max(0, (1 - nextProg) * 28.1);
      const depthStr = depth.toFixed(1);
      if (depthStr !== lastDepthStrRef.current) {
        lastDepthStrRef.current = depthStr;
        setDepthMeters(Number(depthStr));
      }
      const floorReached = nextProg >= 0.85;
      if (floorReached !== lastAtFloorRef.current) {
        lastAtFloorRef.current = floorReached;
        setIsAtFloor(floorReached);
      }

      if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.0001) {
        targetRotationRef.current += velocityRef.current;
        velocityRef.current *= 0.92;
      }

      currentRotationRef.current +=
        (targetRotationRef.current - currentRotationRef.current) * 0.085;
      carouselGroup.rotation.y = currentRotationRef.current;

      // Camera descent: y: 26 -> 0.35, z: 0.4 -> 3.5, lookAt: (0, -1.35, -0.5) -> (0, 1.25, -8.4)
      const camY = 26 + (0.35 - 26) * nextProg;
      const camZ = 0.4 + (3.5 - 0.4) * nextProg;
      const lookY = -1.35 + (1.25 - -1.35) * nextProg;
      const lookZ = -0.5 + (-ROTUNDA_RADIUS - -0.5) * nextProg;

      camera.position.x += (parallaxRef.current.x * 0.35 - camera.position.x) * 0.06;
      camera.position.y = camY - parallaxRef.current.y * 0.16;
      camera.position.z = camZ;
      camera.lookAt(0, lookY, lookZ);

      if (selectedPanelRef.current === null) {
        const normalized =
          ((currentRotationRef.current / thetaStep) % PANELS_PER_TIER +
            PANELS_PER_TIER) %
          PANELS_PER_TIER;
        const closestCol = Math.round(normalized) % PANELS_PER_TIER;
        const closestPanel = panels.find(
          (p) => p.tier === 0 && p.col === closestCol
        );
        if (closestPanel && closestPanel.projectIndex !== activeIndexRef.current) {
          activeIndexRef.current = closestPanel.projectIndex;
          setActiveIndex(closestPanel.projectIndex);
        }
      }

      const hasSelection = selectedPanelRef.current !== null;

      panels.forEach((p) => {
        const isSelected = selectedPanelRef.current === p;
        const isHovered = hoveredPanelRef.current === p && !isSelected;

        // Pull selected screen forward along its local +Z toward center stage above the figure
        const targetPull = isSelected ? 5.1 : isHovered ? 0.35 : 0;
        const targetY = isSelected ? 1.55 : p.baseY;
        const targetScale = isSelected ? 1.18 : isHovered ? 1.02 : 1;

        p.group.position.x += (0 - p.group.position.x) * 0.1;
        p.group.position.y += (targetY - p.group.position.y) * 0.1;
        p.group.position.z += (targetPull - p.group.position.z) * 0.1;
        p.group.scale.setScalar(
          p.group.scale.x + (targetScale - p.group.scale.x) * 0.1
        );

        const targetColor = isSelected
          ? colorHero
          : hasSelection
          ? colorDimmed
          : colorActive;
        p.screenMat.color.lerp(targetColor, 0.1);

        const targetHalo = isSelected ? 0.55 : 0;
        p.haloMat.opacity += (targetHalo - p.haloMat.opacity) * 0.1;
      });

      // Subtle floor tint shift toward active project accent when pulled out
      if (hasSelection) {
        const activeProj = projectsRef.current[activeIndexRef.current];
        floorTintTarget
          .set(resolveProjectAccent(activeProj))
          .lerp(floorNeutral, 0.72);
        floorMat.color.lerp(floorTintTarget, 0.06);
      } else {
        floorMat.color.lerp(floorNeutral, 0.06);
      }

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (isRunning || !isInView || !isTabVisible || fullscreenOpenRef.current) return;
      isRunning = true;
      frameCount = 0;
      lastFpsTime = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (!isRunning) return;
      isRunning = false;
      cancelAnimationFrame(rafId);
    };

    const syncLoop = () => {
      if (isInView && isTabVisible && !fullscreenOpenRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    syncLoopRef.current = syncLoop;

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        isInViewRef.current = isInView;
        syncLoop();
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(runwayRef.current || container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    syncLoop();

    return () => {
      syncLoopRef.current = null;
      stopLoop();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      domElem.removeEventListener('pointerdown', onPointerDown);
      domElem.removeEventListener('pointermove', onPointerMove);
      domElem.removeEventListener('pointerleave', onPointerLeave);
      domElem.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('pointercancel', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);

      screenGeo.dispose();
      haloGeo.dispose();
      haloTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTexture.dispose();
      figureTex.dispose();
      figureMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      sharedTexturesRef.current.forEach((t) => t.dispose());
      sharedTexturesRef.current = [];
      materials.forEach((m) => m.dispose());
      haloMaterials.forEach((m) => m.dispose());
      renderer.dispose();

      if (domElem.parentNode === container) {
        container.removeChild(domElem);
      }
    };
  }, [rotateToProject, handleHangBack, openFullscreenPreview]);

  // Shared Texture Pool: build ONE CanvasTexture per unique (project, previewImageUrl)
  useEffect(() => {
    const panels = panelsRef.current;
    if (!panels.length || !projects.length) return;

    let disposed = false;
    const isDisposed = () => disposed;

    const oldTextures = sharedTexturesRef.current;
    const pool = new Map<string, THREE.CanvasTexture>();

    const getOrCreateTexture = (proj: RotundaProject, imageUrl: string | undefined) => {
      const key = `${proj.n}::${imageUrl || 'fallback'}`;
      let tex = pool.get(key);
      if (!tex) {
        tex = loadScreenTexture(proj, imageUrl, maxAnisotropyRef.current, isDisposed);
        pool.set(key, tex);
      }
      return tex;
    };

    panels.forEach((p) => {
      const projIndex = (p.col + p.tier * 2) % projects.length;
      p.projectIndex = projIndex;
      const proj = projects[projIndex];
      const urls = getProjectImageUrls(proj);
      const imgUrl = urls.length > 0 ? urls[p.imageIndex % urls.length] : undefined;

      const tex = getOrCreateTexture(proj, imgUrl);
      p.screenMat.map = tex;
      p.screenMat.needsUpdate = true;
      p.haloMat.color.set(resolveProjectAccent(proj));
    });

    sharedTexturesRef.current = Array.from(pool.values());
    oldTextures.forEach((t) => t.dispose());

    return () => {
      disposed = true;
    };
  }, [projects]);

  const selectedProject =
    selectedIndex !== null ? projects[selectedIndex] : null;
  const activeProject = projects[activeIndex] || projects[0];
  const formattedCount = String(projects.length).padStart(2, '0');

  return (
    <div ref={runwayRef} className={`rotunda-runway ${className}`}>
      <div className="rotunda-sticky" tabIndex={-1}>
        <div ref={mountRef} className="rotunda-mount" />
        <div className="rotunda-scrim" />

        {/* Custom Circular Reticle Cursor */}
        <div
          ref={reticleRef}
          className={`rotunda-reticle ${hoveredProject ? 'is-hovered' : ''}`}
          style={{ opacity: 0 }}
          aria-hidden="true"
        >
          <div className="rotunda-reticle-ring">
            <span className="rotunda-reticle-dot" />
          </div>
          {hoveredProject && (
            <span className="rotunda-reticle-pill">
              Full preview
            </span>
          )}
        </div>

        {/* Top-left: Concentric ring SVG + Kishore Studio */}
        <div className="rotunda-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
            <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
          </svg>
          <span>Kishore Studio</span>
        </div>

        {/* Top-right: Live monospace micro-telemetry + quick jump */}
        <div className="rotunda-telemetry">
          <span className="rotunda-telemetry-readout">
            FPS {fps} | DEPTH {depthMeters.toFixed(1)} M | {TOTAL_SCREENS} SCREENS
          </span>
          <button
            type="button"
            className="rotunda-jump-btn"
            onClick={isAtFloor ? scrollToTop : scrollToFloor}
          >
            {isAtFloor ? 'Ascend ↑' : 'Drop to floor ↓'}
          </button>
        </div>

        {/* Right-side vertical project index */}
        <nav aria-label="Rotunda project index" className="rotunda-index">
          {projects.map((proj, idx) => {
            const isActive = idx === activeIndex;
            const accent = resolveProjectAccent(proj);
            return (
              <button
                key={`${proj.n}-${proj.name}`}
                type="button"
                onClick={() => rotateToProject(idx, true)}
                className={`rotunda-index-item ${isActive ? 'is-active' : ''}`}
              >
                <span>{proj.name}</span>
                <span
                  className="rotunda-index-dot"
                  style={
                    isActive
                      ? { backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </nav>

        {/* Bottom-left HUD: Descent readout vs Floor-level Editorial Caption */}
        {!isAtFloor && !selectedProject && activeProject && (
          <div className="rotunda-descent-label">
            <p className="rotunda-descent-kicker">NOW SHOWING</p>
            <p className="rotunda-descent-title">{activeProject.name}</p>
          </div>
        )}

        {(isAtFloor || selectedProject) && (selectedProject || activeProject) && (
          <div className="rotunda-caption">
            {(() => {
              const p = selectedProject || activeProject;
              return (
                <>
                  <div className="rotunda-caption-index">
                    <span style={{ color: resolveProjectAccent(p) }}>{p.n}</span>
                    <span className="rotunda-caption-rule" />
                    <span>{formattedCount}</span>
                  </div>

                  <h3 className="rotunda-caption-title">{p.name}</h3>
                  <p className="rotunda-caption-desc">{p.description}</p>
                  {(p.type || p.badge) && (
                    <p className="rotunda-caption-tagline">{p.badge || p.type}</p>
                  )}

                  <div className="rotunda-caption-actions">
                    <button
                      type="button"
                      className="rotunda-action-link"
                      onClick={() => {
                        const idx = selectedIndex ?? activeIndex;
                        openFullscreenPreview(idx, 0);
                      }}
                    >
                      Full preview →
                    </button>
                    <button
                      type="button"
                      className="rotunda-action-link is-muted"
                      onClick={() => onOpenProject(p)}
                    >
                      Open folder ↓
                    </button>
                    {selectedProject && (
                      <button
                        type="button"
                        className="rotunda-action-link is-muted"
                        onClick={handleHangBack}
                      >
                        Hang it back
                      </button>
                    )}
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rotunda-action-link is-muted"
                      >
                        Live Site ↗
                      </a>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Full-Screen Project Preview Overlay */}
      {fullscreenIndex !== null &&
        typeof document !== 'undefined' &&
        projects[fullscreenIndex] &&
        createPortal(
          (() => {
            const fsProject = projects[fullscreenIndex];
            const fsAccent = resolveProjectAccent(fsProject);
            const fsImages = getProjectImageUrls(fsProject);
            const safeImgIdx =
              fsImages.length > 0 ? fullscreenImageIndex % fsImages.length : 0;
            const currentImg = fsImages[safeImgIdx];

            return (
              <div
                className="rotunda-fs-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label={`${fsProject.name} full-screen preview`}
                onClick={closeFullscreenPreview}
              >
                <div
                  className="rotunda-fs-shell"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Top Glass HUD */}
                  <header className="rotunda-fs-topbar">
                    <div className="rotunda-fs-title-group">
                      <span className="rotunda-fs-index">
                        <span
                          className="rotunda-fs-dot"
                          style={{
                            backgroundColor: fsAccent,
                            boxShadow: `0 0 10px ${fsAccent}`,
                          }}
                          aria-hidden="true"
                        />
                        {fsProject.n} / {formattedCount}
                      </span>
                      <div className="rotunda-fs-heading-wrap">
                        <h3 className="rotunda-fs-title">{fsProject.name}</h3>
                        {(fsProject.type || fsProject.badge) && (
                          <span className="rotunda-fs-subtitle">
                            {fsProject.type || fsProject.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      ref={closeFullscreenBtnRef}
                      type="button"
                      className="rotunda-fs-close"
                      onClick={closeFullscreenPreview}
                      aria-label="Close full-screen preview"
                    >
                      <span className="rotunda-fs-esc" aria-hidden="true">
                        ESC
                      </span>
                      <X size={18} aria-hidden="true" />
                    </button>
                  </header>

                  {/* Center Full-Screen Preview Canvas */}
                  <div className="rotunda-fs-stage">
                    {currentImg ? (
                      <img
                        key={`${fsProject.n}-${safeImgIdx}`}
                        src={currentImg}
                        alt={`${fsProject.name} preview screen ${safeImgIdx + 1}`}
                        className="rotunda-fs-image"
                      />
                    ) : (
                      <div className="rotunda-fs-placeholder">
                        <span style={{ color: fsAccent }}>// {fsProject.n}</span>
                        <h4>{fsProject.name}</h4>
                      </div>
                    )}

                    {fsImages.length > 1 && (
                      <div
                        className="rotunda-fs-slides"
                        role="group"
                        aria-label="Project preview screens"
                      >
                        {fsImages.map((src, idx) => (
                          <button
                            key={src}
                            type="button"
                            className={`rotunda-fs-slide-dot ${
                              idx === safeImgIdx ? 'is-active' : ''
                            }`}
                            onClick={() => setFullscreenImageIndex(idx)}
                            aria-label={`View screen ${idx + 1} of ${fsImages.length}`}
                            aria-pressed={idx === safeImgIdx}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom Glass HUD */}
                  <footer className="rotunda-fs-bottombar">
                    <div className="rotunda-fs-info">
                      <p className="rotunda-fs-desc">{fsProject.description}</p>
                      {Array.isArray(fsProject.tags) && fsProject.tags.length > 0 && (
                        <div className="rotunda-fs-tags">
                          {fsProject.tags.slice(0, 5).map((tag) => (
                            <span key={tag} className="rotunda-fs-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rotunda-fs-controls">
                      <div className="rotunda-fs-nav">
                        <button
                          type="button"
                          className="rotunda-fs-btn"
                          onClick={() => stepFullscreenProject(-1)}
                          aria-label="Previous project"
                        >
                          <ChevronLeft size={16} aria-hidden="true" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          className="rotunda-fs-btn"
                          onClick={() => stepFullscreenProject(1)}
                          aria-label="Next project"
                        >
                          <span>Next</span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="rotunda-fs-links">
                        {fsProject.github && (
                          <a
                            href={fsProject.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rotunda-fs-btn"
                          >
                            <Github size={15} aria-hidden="true" />
                            <span>GitHub</span>
                          </a>
                        )}
                        {fsProject.url && (
                          <a
                            href={fsProject.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rotunda-fs-btn is-primary"
                          >
                            <span>Live Demo</span>
                            <ExternalLink size={15} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </footer>
                </div>
              </div>
            );
          })(),
          document.body
        )}
    </div>
  );
};

export default RotundaProjects;
