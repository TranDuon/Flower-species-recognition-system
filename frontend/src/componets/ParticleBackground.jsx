import { useEffect, useRef } from "react";
import * as THREE from "three";


const COLS          = 5;
const ROWS          = 3;
const PER_FLOWER    = 60;
const HOVER_RADIUS  = 70;
const ATTRACT_SPEED = 0.10;
const SCATTER_SPEED = 0.030;
const BG_COUNT      = 200;
const SHAPE_PX      = 128; 
const REAL_R        = 22;


const vertexShader =`
  attribute float aSize;
  attribute float aAlpha;
  attribute float aActive;

  varying float vAlpha;
  varying float vActive;

  void main() {
    vAlpha  = aAlpha;
    vActive = aActive;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (350.0 / -mv.z);
    gl_Position  = projectionMatrix * mv;
  }
`;

const fragmentShader =`
  uniform vec3 uColorNormal;
  uniform vec3 uColorActive;

  varying float vAlpha;
  varying float vActive;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float a     = smoothstep(0.5, 0.1, d) * vAlpha;
    vec3  color = mix(uColorNormal, uColorActive, vActive);
    gl_FragColor = vec4(color, a);
  }
`;

function buildShapeTargets(k, count) {
  const off = document.createElement("canvas");
  off.width = off.height = SHAPE_PX;
  const ctx = off.getContext("2d");
  ctx.strokeStyle = "#fff";
  ctx.lineWidth   = 3;
  ctx.beginPath();
  let penDown = false;
  for (let i = 0; i <= 4000; i++) {
    const theta = (i / 4000) * Math.PI * 2;
    const r     = (SHAPE_PX / 2 - 6) * Math.cos(k * theta);
    if (r < 0) { penDown = false; continue; }
    const x = SHAPE_PX / 2 + r * Math.cos(theta);
    const y = SHAPE_PX / 2 + r * Math.sin(theta);
    if (!penDown) { ctx.moveTo(x, y); penDown = true; }
    else            ctx.lineTo(x, y);
  }
  ctx.stroke();

  const data = ctx.getImageData(0, 0, SHAPE_PX, SHAPE_PX).data;
  const lit  = [];
  for (let y = 0; y < SHAPE_PX; y++)
    for (let x = 0; x < SHAPE_PX; x++)
      if (data[(y * SHAPE_PX + x) * 4 + 3] > 80) lit.push([x, y]);

  if (!lit.length) return [];
  const step = Math.max(1, Math.floor(lit.length / count));
  return Array.from({ length: count }, (_, i) => {
    const [px, py] = lit[(i * step) % lit.length];
    return {
      x: ((px / SHAPE_PX) - 0.5) * REAL_R * 2,
      y: ((py / SHAPE_PX) - 0.5) * REAL_R * 2,
    };
  });
}

function rand(a, b) { return a + Math.random() * (b - a); }

export default function ParticleBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const W = window.innerWidth, H = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-W/2, W/2, H/2, -H/2, 0.1, 1000);
    camera.position.z = 100;

    const cellW = W / COLS, cellH = H / ROWS;
    const kOpts = [2, 3, 4, 5];
    const particles = [];

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cx = cellW  * (col + rand(0.2, 0.8)) - W / 2;
        const cy = H / 2  - cellH * (row + rand(0.2, 0.8));
        const k  = kOpts[Math.floor(Math.random() * kOpts.length)];
        const targets = buildShapeTargets(k, PER_FLOWER);

        for (let i = 0; i < PER_FLOWER; i++) {
          const hx = cellW * col + rand(3, cellW - 3) - W / 2;
          const hy = H / 2 - (cellH * row + rand(3, cellH - 3));
          const t  = targets[i] || targets[0];
          particles.push({
            x: hx, y: hy,
            hx, hy,
            tx: cx + t.x,
            ty: cy - t.y,  
            vx: rand(-0.08, 0.08),
            vy: rand(-0.08, 0.08),
            r:       rand(0.9, 2.2),
            alpha:   rand(0.15, 0.52),
            fCx: cx, fCy: cy,
            active:  0,
            isBg:    false,
          });
        }
      }
    }


    for (let i = 0; i < BG_COUNT; i++) {
      particles.push({
        x: rand(-W/2, W/2),
        y: rand(-H/2, H/2),
        hx: 0, hy: 0, tx: 0, ty: 0,
        vx: rand(-0.09, 0.09),
        vy: rand(-0.1, 0.1),
        r:     rand(0.4, 1.4),
        alpha: rand(0.05, 0.18),
        fCx: 0, fCy: 0,
        active: 0,
        isBg:   true,
      });
    }

    const N = particles.length;
    const posArr    = new Float32Array(N * 3);
    const sizeArr   = new Float32Array(N);
    const alphaArr  = new Float32Array(N);
    const activeArr = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      const p = particles[i];
      posArr[i*3]   = p.x;
      posArr[i*3+1] = p.y;
      posArr[i*3+2] = 0;
      sizeArr[i]    = p.r;
      alphaArr[i]   = p.alpha;
      activeArr[i]  = 0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(posArr,    3));
    geometry.setAttribute("aSize",    new THREE.BufferAttribute(sizeArr,   1));
    geometry.setAttribute("aAlpha",   new THREE.BufferAttribute(alphaArr,  1));
    geometry.setAttribute("aActive",  new THREE.BufferAttribute(activeArr, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uColorNormal: { value: new THREE.Color(1.0, 1.0, 1.0) },
        uColorActive: { value: new THREE.Color(0.7, 0.8, 1.0) },
      },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending, 
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const mouse = { x: -99999, y: -99999 };
    const onMouseMove  = (e) => {
      mouse.x =  e.clientX - W / 2;
      mouse.y = -(e.clientY - H / 2);
    };
    const onMouseLeave = () => { mouse.x = -99999; mouse.y = -99999; };
    window.addEventListener("mousemove",  onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => {
      const nW = window.innerWidth, nH = window.innerHeight;
      renderer.setSize(nW, nH);
      camera.left   = -nW / 2; camera.right  = nW / 2;
      camera.top    =  nH / 2; camera.bottom = -nH / 2;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    const posAttr    = geometry.attributes.position;
    const activeAttr = geometry.attributes.aActive;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);

      for (let i = 0; i < N; i++) {
        const p = particles[i];

        if (p.isBg) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -W/2) p.x = W/2;
          if (p.x >  W/2) p.x = -W/2;
          if (p.y < -H/2) p.y = H/2;
          if (p.y >  H/2) p.y = -H/2;
        } else {
          const dx  = p.fCx - mouse.x;
          const dy  = p.fCy - mouse.y;
          const hit = dx*dx + dy*dy < HOVER_RADIUS * HOVER_RADIUS;

          if (hit) {
            p.x     += (p.tx - p.x) * ATTRACT_SPEED;
            p.y     += (p.ty - p.y) * ATTRACT_SPEED;
            p.active = Math.min(p.active + 0.07, 1.0);
          } else {
            p.x     += (p.hx - p.x) * SCATTER_SPEED + p.vx;
            p.y     += (p.hy - p.y) * SCATTER_SPEED + p.vy;
            p.active = Math.max(p.active - 0.04, 0.0);
          }
        }

        posAttr.array[i*3]     = p.x;
        posAttr.array[i*3 + 1] = p.y;
        activeAttr.array[i]    = p.active;
      }

      posAttr.needsUpdate    = true;
      activeAttr.needsUpdate = true;
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove",  onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize",     onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
