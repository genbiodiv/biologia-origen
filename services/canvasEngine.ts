
import { Particle, Language } from '../types';

interface ExtendedParticle extends Particle {
  nearCount?: number;
  bondTimers?: Map<string, number>;
  permanentBonds?: Set<string>;
  inLargeAggregate?: boolean;
  hasJoinedAggregate?: boolean;
  targetPool?: number;
  onLand?: boolean;
  settled?: boolean;
  settledFrames?: number; 
  isRolling?: boolean;
  currentPoolIndex?: number;
  targetPoolIndex?: number;
  migrationProgress?: number;
  stabilityScore?: number;
  isResident?: boolean;
  isFavored?: boolean; 
  isPhotosynthetic?: boolean;
  isCandidate?: boolean; // For Step 5 niche potential
}

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface Pond {
  x: number;
  y: number;
  r: number;
  id: number;
  material: keyof typeof MOLECULE_TYPES;
  nicheColor: string;
}

interface Rock {
  x: number;
  y: number;
  w: number;
  h: number;
  points: {x: number, y: number}[];
  baseColor: string;
  accentColor: string;
  outlineColor: string;
  patches: {px: number, py: number, r: number, color: string, type: 'blob' | 'speck'}[];
  rotation: number;
  greenScore: number;
}

// Persistent states
let particles: ExtendedParticle[] = [];
let bubbles: Bubble[] = [];
const binSize = 5;
let landHeights: number[] = new Array(1000).fill(0);
let soupLevels: number[] = new Array(1000).fill(0); 
let baseTerrain: number[] = [];
let lastSeaLevel = -1;
let distributionPonds: Pond[] = [];
let seafloorRocks: Rock[] = [];
let frame_counter = 0;

const generateId = () => Math.random().toString(36).substring(2, 9);

const initBaseTerrain = (w: number) => {
  const numBins = Math.ceil(w / binSize) + 10;
  baseTerrain = new Array(numBins).fill(0);
  for (let i = 0; i < numBins; i++) {
    const x = i * binSize;
    const h1 = Math.exp(-Math.pow((x - w * 0.1) / (w * 0.1), 2)) * 150;
    const h2 = Math.exp(-Math.pow((x - w * 0.3) / (w * 0.08), 2)) * 120;
    const h3 = Math.exp(-Math.pow((x - w * 0.5) / (w * 0.15), 2)) * 220;
    const h4 = Math.exp(-Math.pow((x - w * 0.7) / (w * 0.07), 2)) * 140;
    const h5 = Math.exp(-Math.pow((x - w * 0.9) / (w * 0.12), 2)) * 170;
    const v1 = -Math.exp(-Math.pow((x - w * 0.2) / (w * 0.05), 2)) * 90;
    const v2 = -Math.exp(-Math.pow((x - w * 0.4) / (w * 0.04), 2)) * 60;
    const v3 = -Math.exp(-Math.pow((x - w * 0.6) / (w * 0.06), 2)) * 110;
    const v4 = -Math.exp(-Math.pow((x - w * 0.8) / (w * 0.05), 2)) * 80;
    const ridge = Math.sin(x * 0.04) * 10 + Math.sin(x * 0.12) * 4;
    baseTerrain[i] = Math.max(10, h1 + h2 + h3 + h4 + h5 + v1 + v2 + v3 + v4 + ridge + 30);
  }
  landHeights = new Array(numBins).fill(0);
  soupLevels = new Array(numBins).fill(0);
};

export const clearParticles = () => {
  particles = [];
  bubbles = [];
  landHeights = new Array(1000).fill(0);
  soupLevels = new Array(1000).fill(0);
  baseTerrain = [];
  lastSeaLevel = -1;
  distributionPonds = [];
  seafloorRocks = [];
};

const MOLECULE_TYPES = {
  lipid: { color: '#4ade80', name: 'Lipid' },
  protein: { color: '#fbbf24', name: 'Protein' },
  nucleic: { color: '#f87171', name: 'Nucleic' },
  carbo: { color: '#60a5fa', name: 'Carbo' }
};

const drawShape = (ctx: CanvasRenderingContext2D, p: ExtendedParticle) => {
  if (!p) return;
  const { x, y, size, type, life } = p;
  
  if (type === 'protocell') {
    ctx.save();
    ctx.globalAlpha = life || 1;
    
    if (p.isPhotosynthetic) {
      const pulse = Math.sin(frame_counter * 0.05) * 0.3 + 0.7;
      const glowGrad = ctx.createRadialGradient(x, y, size * 0.5, x, y, size * 1.8);
      glowGrad.addColorStop(0, 'rgba(45, 212, 191, 0.4)');
      glowGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = glowGrad;
      ctx.globalAlpha = (life || 1) * pulse;
      ctx.beginPath();
      ctx.arc(x, y, size * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = life || 1;
    }

    if (p.settledFrames && p.settledFrames > 100) {
      const calcification = Math.min(1, (p.settledFrames - 100) / 400);
      ctx.beginPath();
      ctx.arc(x, y, size + 4 * calcification, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 170, 150, ${0.5 * calcification})`; 
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, size + 2 * calcification, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(210, 200, 180, ${0.8 * calcification})`;
      ctx.lineWidth = 1 + calcification;
      ctx.stroke();
    }

    if (p.isBursting) {
      const progress = (p.stabilityTimer || 0) % 60;
      const burstAlpha = Math.max(0, 1 - progress / 60);
      ctx.globalAlpha = burstAlpha;
      ctx.beginPath();
      ctx.arc(x, y, size * (1 + progress * 0.05), 0, Math.PI * 2);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI * 0.33 + progress * 0.1;
        const dist = size * (1 + progress * 0.08);
        const dx = x + Math.cos(angle) * dist;
        const dy = y + Math.sin(angle) * dist;
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(dx, dy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.strokeStyle = p.settledFrames && p.settledFrames > 150 ? '#94a3b8' : MOLECULE_TYPES.lipid.color;
    ctx.lineWidth = p.settledFrames && p.settledFrames > 150 ? 3 : 2;
    ctx.stroke();
    
    if (p.isResident) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    } else if (p.settledFrames && p.settledFrames > 100) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.3)'; 
    } else {
      ctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
    }
    ctx.fill();

    const contents = p.contents || [];
    contents.forEach((typeStr, idx) => {
      const angle = (idx / contents.length) * Math.PI * 2 + (p.stabilityTimer || 0) * 0.03 + (frame_counter * 0.02);
      const dist = size * 0.55;
      const cx = x + Math.cos(angle) * dist;
      const cy = y + Math.sin(angle) * dist;
      ctx.fillStyle = MOLECULE_TYPES[typeStr as keyof typeof MOLECULE_TYPES]?.color || '#fff';
      ctx.beginPath();
      if (typeStr === 'nucleic') {
        ctx.moveTo(cx, cy - 2.5);
        ctx.lineTo(cx - 2.2, cy + 1.5);
        ctx.lineTo(cx + 2.2, cy + 1.5);
        ctx.closePath();
      } else if (typeStr === 'protein') {
        ctx.rect(cx - 1.8, cy - 1.8, 3.6, 3.6);
      } else if (typeStr === 'carbo') {
        ctx.moveTo(cx, cy - 2.2);
        ctx.lineTo(cx + 2.2, cy);
        ctx.lineTo(cx, cy + 2.2);
        ctx.lineTo(cx - 2.2, cy);
        ctx.closePath();
      } else {
        ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha = life;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawSynthesis = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, seaLevelFactor: number, fallingRate: number, rainIntensity: number, lang: Language) => {
  frame_counter = frame;
  const groundBaseline = h / 2 + 120; 
  const waterY = groundBaseline - (seaLevelFactor * 2.4); 

  if (lastSeaLevel !== -1 && lastSeaLevel !== seaLevelFactor) {
    for (let i = 0; i < baseTerrain.length; i++) {
      const landSurfaceY = groundBaseline - (baseTerrain[i] || 0);
      if (landSurfaceY >= waterY - 5) {
        landHeights[i] = 0;
        soupLevels[i] = 0;
      }
    }
    particles = particles.filter(p => p.type === 'organic' && p.y < waterY);
  }
  lastSeaLevel = seaLevelFactor;
  
  if (baseTerrain.length === 0 || baseTerrain.length < w / binSize) {
    initBaseTerrain(w);
  }

  ctx.fillStyle = '#05050a'; 
  ctx.fillRect(0, 0, w, h);
  
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, groundBaseline);
  for (let i = 0; i < baseTerrain.length; i++) {
    const tx = i * binSize;
    if (tx > w) break;
    const ty = groundBaseline - (baseTerrain[i] || 0);
    ctx.lineTo(tx, ty);
  }
  ctx.lineTo(w, groundBaseline);
  ctx.lineTo(w, h);
  ctx.fillStyle = '#78350f'; 
  ctx.fill();
  
  ctx.beginPath();
  for (let i = baseTerrain.length - 1; i >= 0; i--) {
    const tx = i * binSize;
    if (tx > w) continue;
    const landY = groundBaseline - (baseTerrain[i] || 0);
    const ty = landY - (landHeights[i] || 0);
    if (i === baseTerrain.length - 1) ctx.moveTo(tx, ty);
    else ctx.lineTo(tx, ty);
  }
  for (let i = 0; i < baseTerrain.length; i++) {
    const tx = i * binSize;
    if (tx > w) break;
    const ty = groundBaseline - (baseTerrain[i] || 0);
    ctx.lineTo(tx, ty);
  }
  ctx.closePath();
  const organicsGrad = ctx.createLinearGradient(0, groundBaseline - 200, 0, groundBaseline);
  organicsGrad.addColorStop(0, 'rgba(234, 88, 12, 0.8)');
  organicsGrad.addColorStop(1, 'rgba(154, 52, 18, 0.9)');
  ctx.fillStyle = organicsGrad;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 0); 
  ctx.lineTo(w, 0); 
  ctx.lineTo(w, h); 
  for (let i = baseTerrain.length - 1; i >= 0; i--) {
    const tx = i * binSize;
    if (tx > w) continue;
    const ty = groundBaseline - (baseTerrain[i] || 0) - (landHeights[i] || 0);
    ctx.lineTo(tx, ty);
  }
  ctx.closePath();
  ctx.clip(); 

  const valleyPositions = [0.2, 0.4, 0.6, 0.8];
  const valleyWidth = w * 0.14; 
  
  valleyPositions.forEach((vPos, idx) => {
    const centerBin = Math.floor((w * vPos) / binSize);
    const startX = w * vPos - valleyWidth / 2;
    const endX = w * vPos + valleyWidth / 2;
    let totalSoup = 0;
    let count = 0;
    for (let b = Math.floor(startX / binSize); b <= Math.floor(endX / binSize); b++) {
      if (b >= 0 && b < soupLevels.length) {
        totalSoup += soupLevels[b];
        count++;
      }
    }
    if (count > 0 && totalSoup / count > 2) {
      const avgSoup = totalSoup / count;
      const calderaSurfaceY = groundBaseline - (baseTerrain[centerBin] || 0) - (landHeights[centerBin] || 0);
      if (calderaSurfaceY < waterY) {
        const soupDepth = Math.min(35, avgSoup * 0.45);
        const surfaceY = calderaSurfaceY - soupDepth;
        ctx.fillStyle = 'rgba(185, 28, 28, 0.7)'; 
        ctx.fillRect(startX, surfaceY, valleyWidth, 150); 
        ctx.strokeStyle = 'rgba(239, 68, 68, 1)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(startX, surfaceY);
        ctx.lineTo(startX + valleyWidth, surfaceY);
        ctx.stroke();
        const shimmer = Math.sin(frame * 0.1 + idx * 5) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmer * 0.25})`;
        ctx.fillRect(startX, surfaceY, valleyWidth, 1.5);
      }
    }
  });
  ctx.restore();

  ctx.fillStyle = 'rgba(30, 64, 175, 0.65)';
  ctx.fillRect(0, waterY, w, h - waterY);
  ctx.beginPath();
  ctx.moveTo(0, waterY);
  ctx.lineTo(w, waterY);
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const spawnFreq = Math.max(1, Math.floor(10 / (fallingRate / 5 + 1)));
  const spawnCount = Math.max(1, Math.floor(fallingRate / 15));

  if (frame % spawnFreq === 0 && particles.length < 1500) {
    for (let j = 0; j < spawnCount; j++) {
      particles.push({
        id: generateId(), 
        x: Math.random() * w, 
        y: -20,
        vx: (Math.random() - 0.5) * 2, 
        vy: (2.5 + Math.random() * 3) * (fallingRate / 10 + 0.5), 
        size: 2 + Math.random() * 2, 
        color: '#fb923c', 
        life: 1,
        settled: false,
        isRolling: false,
        type: 'organic' as any
      });
    }
  }

  if (Math.random() * 100 < rainIntensity) {
    particles.push({
      id: generateId(),
      x: Math.random() * w,
      y: -20,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (6 + Math.random() * 4),
      size: 1.5,
      color: 'rgba(96, 165, 250, 0.8)',
      life: 1,
      type: 'water'
    });
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const bin = Math.floor(p.x / binSize);
    const landH = (bin >= 0 && bin < baseTerrain.length) ? baseTerrain[bin] : 0;
    const accH = (bin >= 0 && bin < landHeights.length) ? landHeights[bin] : 0;
    const landTopY = groundBaseline - landH - accH;
    const landSurfaceY = groundBaseline - landH;
    const isSubmerged = landSurfaceY > waterY;

    if (p.y < waterY) {
      p.y += p.vy;
      p.x += p.vx;
    } else {
      p.y += p.vy * 0.6;
      p.x += p.vx * 0.6 + Math.sin(frame * 0.05 + p.y * 0.1) * 0.3;
      if (p.type !== 'water') {
        p.life -= 0.012; 
        p.color = `rgba(251, 146, 60, ${p.life})`;
      } else {
        p.life -= 0.1; 
      }
    }

    let removed = false;
    if (p.y >= landTopY) {
      if (!isSubmerged && p.life > 0.1) {
        if (p.type === 'water') {
          if (bin >= 0 && bin < soupLevels.length) soupLevels[bin] = Math.min(100, soupLevels[bin] + 25);
          particles.splice(i, 1);
          removed = true;
        } else {
          const leftBin = bin - 1;
          const rightBin = bin + 1;
          const curH = landH + accH;
          const lH = (leftBin >= 0 && leftBin < baseTerrain.length) ? (baseTerrain[leftBin] + landHeights[leftBin]) : curH;
          const rH = (rightBin >= 0 && rightBin < baseTerrain.length) ? (baseTerrain[rightBin] + landHeights[rightBin]) : curH;
          if (curH > lH + 1.8 && curH >= rH) {
            p.vx = -3.5; p.vy = 2.0; p.isRolling = true; p.x += p.vx; p.y = landTopY - 1;
          } else if (curH > rH + 1.8 && curH >= lH) {
            p.vx = 3.5; p.vy = 2.0; p.isRolling = true; p.x += p.vx; p.y = landTopY - 1;
          } else {
            if (bin >= 0 && bin < landHeights.length) landHeights[bin] += 0.8;
            particles.splice(i, 1);
            removed = true;
          }
        }
      } else {
        particles.splice(i, 1);
        removed = true;
      }
    }
    
    if (!removed) {
      if (p.type === 'water') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.5, p.y - p.vy * 1.5);
        ctx.stroke();
      } else {
        drawShape(ctx, p);
      }
      if (p.life <= 0 || p.y > h + 50 || p.x < -50 || p.x > w + 50) {
        particles.splice(i, 1);
      }
    }
  }

  if (frame % 8 === 0) {
    for (let i = 0; i < soupLevels.length; i++) {
      if (soupLevels[i] > 0) {
        if (groundBaseline - baseTerrain[i] > waterY) {
           soupLevels[i] = 0;
           landHeights[i] *= 0.8; 
        } else {
           soupLevels[i] *= 0.99; 
        }
      }
    }
  }
};

export const drawConcentration = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, heat: number, lang: Language) => {
  frame_counter = frame;
  const cx = w / 2; const cy = h / 2; const poolR = 280;
  ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, w, h);
  const poolGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, poolR);
  poolGrad.addColorStop(0, '#0f0f15'); poolGrad.addColorStop(0.7, '#13131c'); poolGrad.addColorStop(1, '#1a1a25');
  ctx.beginPath(); ctx.arc(cx, cy, poolR, 0, Math.PI * 2); ctx.fillStyle = poolGrad; ctx.fill();
  ctx.strokeStyle = `rgba(249, 115, 22, ${0.2 + (heat / 100) * 0.6})`;
  ctx.lineWidth = 4 + (heat / 20); ctx.stroke();

  if (frame % Math.max(1, Math.floor(25 - heat / 4)) === 0) {
    bubbles.push({ x: cx + (Math.random() - 0.5) * poolR * 1.8, y: cy + (Math.random() - 0.5) * poolR * 1.8, vx: (Math.random() - 0.5) * 1, vy: -(1 + heat / 30), size: 2 + Math.random() * 5, alpha: 0.6 });
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i]; b.x += b.vx; b.y += b.vy; b.alpha -= 0.005;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255, 255, 255, ${b.alpha})`;
    ctx.lineWidth = 1; ctx.stroke();
    if (b.alpha <= 0 || b.y < -50) bubbles.splice(i, 1);
  }

  if (particles.length < 150) {
    const types: (keyof typeof MOLECULE_TYPES)[] = ['lipid', 'protein', 'nucleic', 'carbo'];
    const type = types[Math.floor(Math.random() * types.length)];
    particles.push({ id: generateId(), x: cx + (Math.random() - 0.5) * poolR * 1.5, y: cy + (Math.random() - 0.5) * poolR * 1.5, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, size: 5, color: MOLECULE_TYPES[type].color, type: type as any, life: 1, permanentBonds: new Set<string>() });
  }

  const vib = heat / 35;
  const fProb = heat < 25 ? 0.008 : (heat < 70 ? 0.06 : (heat < 90 ? 0.12 : 0));
  const bProb = heat < 25 ? 0.0003 : (heat < 70 ? 0.004 : (heat < 90 ? 0.08 : 1.0));

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (!p.permanentBonds) p.permanentBonds = new Set<string>();
    p.vx += (Math.random() - 0.5) * vib; p.vy += (Math.random() - 0.5) * vib;
    p.vx *= 0.94; p.vy *= 0.94; p.x += p.vx; p.y += p.vy;
    const dx = p.x - cx; const dy = p.y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > poolR - 10) {
      const angle = Math.atan2(dy, dx);
      p.x = cx + Math.cos(angle) * (poolR - 11); p.y = cy + Math.sin(angle) * (poolR - 11);
      p.vx *= -0.7; p.vy *= -0.7;
    }
    p.permanentBonds.forEach(tid => {
      if (Math.random() < bProb) {
        p.permanentBonds!.delete(tid);
        const t = particles.find(pt => pt.id === tid);
        if (t && t.permanentBonds) t.permanentBonds.delete(p.id!);
      }
    });
    if (fProb > 0 && Math.random() < fProb && p.permanentBonds.size < 3) {
      for (let j = 0; j < particles.length; j++) {
        if (i === j) continue;
        const o = particles[j];
        if (!o.permanentBonds) o.permanentBonds = new Set<string>();
        if (o.permanentBonds.size >= 3) continue;
        if (heat < 15 && p.color !== o.color) continue;
        const distSq = Math.pow(o.x - p.x, 2) + Math.pow(o.y - p.y, 2);
        if (distSq < 1200) { p.permanentBonds.add(o.id!); o.permanentBonds.add(p.id!); if (p.permanentBonds.size >= 3) break; }
      }
    }
    p.permanentBonds.forEach(tid => {
      const t = particles.find(pt => pt.id === tid);
      if (t) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = `rgba(${heat > 70 ? '255, 100, 100' : '255, 255, 255'}, ${0.3 + heat / 250})`;
        ctx.lineWidth = 2.5; ctx.stroke();
        const adx = t.x - p.x; const ady = t.y - p.y; const adist = Math.sqrt(adx * adx + ady * ady);
        if (adist > 15) { p.vx += (adx / adist) * 0.12; p.vy += (ady / adist) * 0.12; }
      } else { p.permanentBonds!.delete(tid); }
    });
    drawShape(ctx, p);
  }
};

export const drawCycling = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, wet: number, dry: number, lang: Language) => {
  frame_counter = frame;
  const cx = w / 2; const cy = h / 2; const maxR = 260; const minR = 90;
  const wF = wet * 60, dF = dry * 60, totalF = wF + dF;
  const cycle = frame % totalF;
  const isWet = cycle < wF;
  const trans = isWet ? cycle / wF : (cycle - wF) / dF;
  const curR = isWet ? minR + (trans * (maxR - minR)) : maxR - (trans * (maxR - minR));
  ctx.fillStyle = isWet ? '#050a14' : '#140a05'; ctx.fillRect(0, 0, w, h);
  ctx.beginPath(); ctx.arc(cx, cy, curR, 0, Math.PI * 2); ctx.fillStyle = isWet ? '#0f172a' : '#2a170f'; ctx.fill();
  let pCount = 0; particles.forEach(p => { if (p.type === 'protocell') pCount++; });
  if (particles.length < (pCount > 20 ? 120 : 280)) {
    const keys = Object.keys(MOLECULE_TYPES);
    const type = keys[Math.floor(Math.random() * keys.length)] as keyof typeof MOLECULE_TYPES;
    particles.push({ id: generateId(), x: cx + (Math.random() - 0.5) * maxR, y: cy + (Math.random() - 0.5) * maxR, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, size: type === 'lipid' ? 5 : 3, color: MOLECULE_TYPES[type].color, type, life: 1.0, contents: [] });
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type !== 'protocell') { p.life -= 0.0012; if (p.life <= 0) { particles.splice(i, 1); continue; } }
    if (!isWet) {
      const pull = 0.04 + trans * 0.06; p.vx += (cx - p.x) * pull * 0.1; p.vy += (cy - p.y) * pull * 0.1; p.vx *= 0.85; p.vy *= 0.85;
      if (p.type === 'lipid') {
        for (let j = particles.length - 1; j >= 0; j--) {
          const o = particles[j]; if (i === j || o.type === 'lipid' || o.type === 'protocell') continue;
          if (Math.pow(p.x - o.x, 2) + Math.pow(p.y - o.y, 2) < 400) {
            if (!p.contents) p.contents = []; p.contents.push(o.type!); p.size = Math.min(22, p.size + 0.4);
            particles.splice(j, 1); if (j < i) i--;
          }
        }
      }
    } else {
      p.vx += (Math.random() - 0.5) * 0.7; p.vy += (Math.random() - 0.5) * 0.7; p.vx *= 0.95; p.vy *= 0.95;
      if (p.type === 'lipid' && (p.contents?.length || 0) > 0) {
        p.type = 'protocell'; p.stabilityTimer = 0; p.isBursting = false; p.size = 14 + (p.contents?.length || 0) * 0.5; p.life = 1.0; 
      }
      if (p.type === 'protocell') {
        p.stabilityTimer = (p.stabilityTimer || 0) + 1;
        const c = p.contents?.length || 0, unique = new Set(p.contents).size;
        if ((c > 6 || c < 3 || unique < 3 || Math.random() < 0.0015) && !p.isBursting) { p.isBursting = true; p.stabilityTimer = 0; }
        if (p.isBursting) {
          if (p.stabilityTimer && p.stabilityTimer > 100) {
            p.contents?.forEach(t => {
              particles.push({ id: generateId(), x: p.x, y: p.y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8, size: 3, color: MOLECULE_TYPES[t as keyof typeof MOLECULE_TYPES].color, type: t as any, life: 0.8, contents: [] });
            });
            particles.splice(i, 1); continue;
          }
        } else { p.size = 14 + c * 1.5; }
      }
    }
    p.x += p.vx; p.y += p.vy; const distSq = Math.pow(p.x - cx, 2) + Math.pow(p.y - cy, 2);
    if (distSq > Math.pow(curR - p.size, 2)) {
      const angle = Math.atan2(p.y - cy, p.x - cx); p.x = cx + Math.cos(angle) * (curR - p.size); p.y = cy + Math.sin(angle) * (curR - p.size); p.vx *= -0.5; p.vy *= -0.5;
    }
    drawShape(ctx, p);
  }
};

export const drawDistribution = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, current: number, lang: Language) => {
  frame_counter = frame;
  const MUTATION_RATE = 0.15; 
  const keys = Object.keys(MOLECULE_TYPES) as (keyof typeof MOLECULE_TYPES)[];

  if (distributionPonds.length === 0) {
    distributionPonds = [
      { id: 0, x: w * 0.15, y: h * 0.25, r: 60, material: 'lipid', nicheColor: 'rgba(74, 222, 128, 0.1)' }, 
      { id: 1, x: w * 0.40, y: h * 0.20, r: 65, material: 'protein', nicheColor: 'rgba(251, 191, 36, 0.1)' }, 
      { id: 2, x: w * 0.20, y: h * 0.65, r: 85, material: 'nucleic', nicheColor: 'rgba(248, 113, 113, 0.1)' }, 
      { id: 3, x: w * 0.75, y: h * 0.45, r: 90, material: 'carbo', nicheColor: 'rgba(96, 165, 250, 0.1)' }, 
      { id: 4, x: w * 0.60, y: h * 0.85, r: 100, material: 'lipid', nicheColor: 'rgba(74, 222, 128, 0.1)' }, 
      { id: 5, x: w * 0.70, y: h * 0.15, r: 70, material: 'protein', nicheColor: 'rgba(251, 191, 36, 0.1)' }, 
      { id: 6, x: w * 0.45, y: h * 0.50, r: 80, material: 'nucleic', nicheColor: 'rgba(248, 113, 113, 0.1)' }
    ];
  }

  // RE-CALCULATE POND SIGNATURES based on MOST ABUNDANT element OUTSIDE a protocell
  if (frame % 30 === 0) {
    distributionPonds.forEach(pond => {
      const counts: Record<string, number> = { lipid: 0, protein: 0, nucleic: 0, carbo: 0 };
      particles.forEach(part => {
        const d = Math.hypot(part.x - pond.x, part.y - pond.y);
        if (d < pond.r) {
          if (part.type && part.type !== 'protocell' && counts[part.type] !== undefined) {
             counts[part.type]++;
          }
        }
      });
      
      let maxKey: keyof typeof MOLECULE_TYPES = pond.material; 
      let maxVal = -1;
      for(const k of keys) {
        if(counts[k] > maxVal) {
          maxVal = counts[k];
          maxKey = k;
        }
      }
      
      if (maxVal > 0) {
        pond.material = maxKey;
        const color = MOLECULE_TYPES[maxKey].color;
        const r = parseInt(color.slice(1,3), 16), g = parseInt(color.slice(3,5), 16), b = parseInt(color.slice(5,7), 16);
        pond.nicheColor = `rgba(${r}, ${g}, ${b}, 0.1)`;
      }
    });
  }

  ctx.fillStyle = '#0a0d0a'; ctx.fillRect(0, 0, w, h);
  
  const flowPaths = [[0, 1], [1, 5], [1, 6], [5, 3], [6, 3], [6, 2], [3, 4], [2, 4]];
  flowPaths.forEach(([aIdx, bIdx]) => {
    const a = distributionPonds[aIdx], b = distributionPonds[bIdx];
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.bezierCurveTo(a.x, b.y, b.x, a.y, b.x, b.y); ctx.stroke();
  });

  distributionPonds.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.nicheColor; ctx.fill(); 
    const borderColor = MOLECULE_TYPES[p.material].color;
    ctx.strokeStyle = `${borderColor}4D`; 
    ctx.lineWidth = 2; ctx.stroke();
  });

  // Spawn initial ancestors SPREAD OUT in the first pond
  if (frame % 80 === 0 && particles.filter(p => p.type === 'protocell' && p.currentPoolIndex === 0).length < 12) {
    const count = 4 + Math.floor(Math.random() * 3);
    const content = Array.from({length: count}, () => keys[Math.floor(Math.random() * 4)]);
    const s = distributionPonds[0];
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * s.r * 0.7;
    particles.push({ 
      id: generateId(), x: s.x + Math.cos(angle) * dist, y: s.y + Math.sin(angle) * dist, vx: (Math.random()-0.5)*2, vy: (Math.random()-0.5)*2, 
      size: 10.5, color: '#4ade80', type: 'protocell', life: 1.0, 
      contents: content, currentPoolIndex: 0, targetPoolIndex: 1, 
      migrationProgress: 0, stabilityScore: 0.5 
    });
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type === 'protocell') {
      const cur = distributionPonds[p.currentPoolIndex || 0];
      if (cur && p.contents) {
        const counts = p.contents.reduce((acc, c) => { acc[c] = (acc[c] || 0) + 1; return acc; }, {} as Record<string, number>);
        const fitness = (counts[cur.material] || 0) / p.contents.length;
        p.isFavored = fitness > 0.35; 
        
        if (p.isFavored) {
          p.size = 10.5 + Math.sin(frame * 0.1) * 1.5;
        } else {
          p.size = 10.5;
        }
      }

      if (p.targetPoolIndex !== undefined && p.targetPoolIndex !== -1) {
        // MIGRATION PHASE
        const target = distributionPonds[p.targetPoolIndex];
        const currentSpeed = 0.006 * (current / 3);
        p.migrationProgress = (p.migrationProgress || 0) + currentSpeed * (p.isFavored ? 1.3 : 0.85);
        const t = p.migrationProgress;
        p.x = (1-t)*cur.x + t*target.x; p.y = (1-t)*cur.y + t*target.y;
        
        if (p.migrationProgress >= 1) {
          p.currentPoolIndex = p.targetPoolIndex; 
          p.migrationProgress = 0;
          
          // SPREAD THEM into the new pond immediately upon arrival
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * (distributionPonds[p.currentPoolIndex].r * 0.8);
          p.x = distributionPonds[p.currentPoolIndex].x + Math.cos(angle) * dist;
          p.y = distributionPonds[p.currentPoolIndex].y + Math.sin(angle) * dist;
          p.vx = (Math.random() - 0.5) * 2;
          p.vy = (Math.random() - 0.5) * 2;

          if (p.contents && p.contents.length < 10 && Math.random() < 0.7) {
            p.contents.push(distributionPonds[p.currentPoolIndex].material);
          }

          if (Math.random() < (p.isFavored ? 0.85 : 0.05)) {
            const childContents = [...(p.contents || [])];
            if (Math.random() < MUTATION_RATE) {
                const mutIdx = Math.floor(Math.random() * childContents.length);
                childContents[mutIdx] = keys[Math.floor(Math.random() * keys.length)];
            }
            particles.push({ 
              ...p, id: generateId(), contents: childContents, 
              x: p.x + (Math.random()-0.5)*20, y: p.y + (Math.random()-0.5)*20, 
              targetPoolIndex: -1, isResident: Math.random() < 0.3, life: 1.0 
            });
          }

          const nextOptions = flowPaths.filter(([a]) => a === p.currentPoolIndex).map(([, b]) => b);
          p.targetPoolIndex = nextOptions.length > 0 ? nextOptions[Math.floor(Math.random()*nextOptions.length)] : -1;
        }
      } else {
        // RESIDENT PHASE - Keep them spread out with Brownian motion
        const curPond = distributionPonds[p.currentPoolIndex || 0];
        
        // Wandering motion
        p.vx += (Math.random() - 0.5) * 0.15;
        p.vy += (Math.random() - 0.5) * 0.15;
        p.x += p.vx; p.y += p.vy; 
        p.vx *= 0.97; p.vy *= 0.97;
        
        // POND BOUNDARY constraint
        const dx = p.x - curPond.x;
        const dy = p.y - curPond.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist > curPond.r - p.size) {
            const angle = Math.atan2(dy, dx);
            p.x = curPond.x + Math.cos(angle) * (curPond.r - p.size);
            p.vx *= -0.5; p.vy *= -0.5;
        }

        p.life! -= p.isFavored ? 0.0002 : 0.008; 
        
        if (p.life! <= 0) {
          if (!p.isFavored) {
             p.isBursting = true; p.stabilityTimer = (p.stabilityTimer || 0) + 1;
             if (p.stabilityTimer > 40) {
                if (p.contents) {
                  p.contents.forEach(partType => {
                    particles.push({
                      id: generateId(), x: p.x, y: p.y, 
                      vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, 
                      size: 3, color: MOLECULE_TYPES[partType as keyof typeof MOLECULE_TYPES].color, 
                      type: partType as any, life: 0.8
                    });
                  });
                }
                particles.splice(i, 1);
                continue;
             }
          } else {
             if (Math.random() < 0.4 && p.contents) {
                const k = p.contents[Math.floor(Math.random() * p.contents.length)];
                particles.push({
                  id: generateId(), x: p.x, y: p.y, 
                  vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, 
                  size: 3, color: MOLECULE_TYPES[k as keyof typeof MOLECULE_TYPES].color, 
                  type: k as any, life: 0.5
                });
             }
             particles.splice(i, 1);
             continue;
          }
        }
      }
    } else { 
      // Individual component particles (loose material) drift and decay
      p.vx += (Math.random() - 0.5) * 0.12;
      p.vy += (Math.random() - 0.5) * 0.12;
      p.x += p.vx; p.y += p.vy; p.vx *= 0.98; p.vy *= 0.98;
      p.life -= 0.003; 
      if (p.life <= 0) { particles.splice(i, 1); continue; } 
    }
    drawShape(ctx, p);
  }
};

export const drawColonization = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, vitality: number, selectivity: number = 20, lang: Language) => {
  frame_counter = frame;
  const seafloorY = h / 2;
  const MUTATION_RATE = 0.12;
  const keys = Object.keys(MOLECULE_TYPES) as (keyof typeof MOLECULE_TYPES)[];

  if (seafloorRocks.length === 0) {
    const rockCount = 8;
    for (let i = 0; i < rockCount; i++) {
        const rw = 100 + Math.random() * 120, rh = 70 + Math.random() * 110, pts = [];
        for (let j = 0; j <= 30; j++) {
            const tParam = j / 30, baseArc = -Math.sin(tParam * Math.PI) * rh;
            const noise = (Math.sin(tParam * Math.PI * 6) * 8) + (Math.sin(tParam * Math.PI * 18) * 3);
            pts.push({ x: tParam * rw, y: baseArc + noise * Math.sin(tParam * Math.PI) });
        }
        const t = i / (rockCount - 1);
        const r = Math.floor(180 * (1 - t) + 40); 
        const g = Math.floor(100 + 155 * t); 
        const b = Math.floor(80 + 100 * (1 - t));
        
        seafloorRocks.push({ 
          x: (i / rockCount) * w, y: seafloorY, w: rw, h: rh, points: pts, 
          baseColor: `rgb(${r}, ${g}, ${b})`, 
          accentColor: '', outlineColor: `rgb(${Math.floor(r*0.8)},${Math.floor(g*0.8)},${Math.floor(b*0.8)})`, 
          patches: [], rotation: (Math.random()-0.5)*0.05,
          greenScore: t * 100
        });
    }
  }

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#010411'); bg.addColorStop(0.5, '#0b1122'); bg.addColorStop(1, '#1e2538');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#6a7d9e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, seafloorY); ctx.lineTo(w, seafloorY); ctx.stroke();

  seafloorRocks.forEach(rock => {
    ctx.save(); ctx.translate(rock.x + rock.w / 2, seafloorY); ctx.rotate(rock.rotation); ctx.translate(-(rock.w / 2), 0);
    ctx.beginPath(); ctx.moveTo(0, 0); rock.points.forEach(pt => ctx.lineTo(pt.x, pt.y)); ctx.lineTo(rock.w, 0); ctx.closePath();
    ctx.fillStyle = rock.baseColor; ctx.fill(); 
    if (rock.greenScore >= selectivity) {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    ctx.restore();
  });

  if (frame % Math.max(1, Math.floor(60 / (vitality / 40 + 1))) === 0 && particles.length < vitality * 4) {
    const spawnX = Math.random() * w;
    const contents = [];
    for (let i = 0; i < 5; i++) {
        contents.push(keys[Math.floor(Math.random() * 4)]);
    }
    particles.push({ 
      id: generateId(), x: spawnX, y: -20, 
      vx: (Math.random() - 0.5) * 1, vy: 1 + Math.random() * 1.2, 
      size: 9, color: '#4ade80', life: 1.0, type: 'protocell', 
      contents, settled: false, settledFrames: 0, 
      isCandidate: true 
    });
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type === 'protocell') {
      if (p.settled) {
        p.settledFrames = (p.settledFrames || 0) + 1;
        p.life! -= 0.0001; 
        p.isPhotosynthetic = true;
        
        if (frame % 220 === 0 && Math.random() < 0.12 * (vitality / 80)) {
           const childContents = [...(p.contents || [])];
           if (Math.random() < MUTATION_RATE) {
              childContents[Math.floor(Math.random() * childContents.length)] = keys[Math.floor(Math.random() * 4)];
           }
           particles.push({ 
             id: generateId(), x: p.x + (Math.random()-0.5)*15, y: p.y - 10, 
             vx: (Math.random()-0.5)*2, vy: -1.5, size: 9, color: '#4ade80', 
             life: 1.0, type: 'protocell', contents: childContents, 
             settled: false, settledFrames: 0, isCandidate: true 
           });
        }
        if (p.life! <= 0) { particles.splice(i, 1); continue; }
      } else {
        if (p.isCandidate) {
            p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy += 0.05;
            let gy = seafloorY;
            let targetRock: Rock | null = null;

            seafloorRocks.forEach(rock => { 
                if (p.x > rock.x && p.x < rock.x + rock.w) { 
                    const idx = Math.floor(((p.x - rock.x) / rock.w) * 30); 
                    const rockY = (rock.points[idx]?.y || 0) + seafloorY;
                    if (rockY < gy) {
                        gy = rockY;
                        targetRock = rock;
                    }
                } 
            });
            
            particles.forEach(s => { 
                if (s.settled && Math.abs(s.x - p.x) < p.size * 1.1) {
                    const sy = s.y - p.size * 1.5;
                    if (sy < gy) gy = sy;
                }
            });

            if (p.y >= gy) { 
                if (targetRock && (targetRock as Rock).greenScore < selectivity) {
                   p.life! -= 0.2; 
                   p.vy *= -0.5; p.vx += (Math.random()-0.5)*4;
                } else {
                   p.y = gy; p.settled = true; p.vx = 0; p.vy = 0; 
                }
            }
        } else {
            p.vx += (Math.random() - 0.5) * 0.4; p.vy += (Math.random() - 0.5) * 0.4;
            const distFromFloor = seafloorY - p.y;
            if (distFromFloor < 100) p.vy -= 0.15;
            if (p.y < 50) p.vy += 0.1;
            p.vx *= 0.98; p.vy *= 0.98;
            p.x += p.vx; p.y += p.vy;
            p.life! -= 0.0005; 
            if (frame % 300 === 0 && Math.random() < 0.08 * (vitality / 100)) {
                const childContents = [...(p.contents || [])];
                if (Math.random() < MUTATION_RATE) {
                  childContents[Math.floor(Math.random() * childContents.length)] = keys[Math.floor(Math.random() * 4)];
                }
                particles.push({ 
                  id: generateId(), x: p.x, y: p.y, 
                  vx: (Math.random()-0.5)*3, vy: (Math.random()-0.5)*3, 
                  size: 8, color: '#4ade80', life: 0.9, type: 'protocell', 
                  contents: childContents, settled: false, 
                  settledFrames: 0, isCandidate: false 
                });
            }
        }
        if (p.life! <= 0 || p.x < -120 || p.x > w + 120 || p.y > h + 100) { 
            particles.splice(i, 1); 
            continue; 
        }
      }
    }
    drawShape(ctx, p);
  }

  for (let bi = bubbles.length - 1; bi >= 0; bi--) {
    const b = bubbles[bi]; b.y += b.vy; b.alpha -= 0.003;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2); ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha})`; ctx.fill();
    if (b.alpha <= 0) bubbles.splice(bi, 1);
  }
};
