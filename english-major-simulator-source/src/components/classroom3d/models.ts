import * as THREE from 'three';
import { CLASSROOM_CONFIG, DeskConfig } from '@/data/classroom3d';

// ============================================================================
// 1. Texture Registry：低解析度粗糙 2D 貼圖 + NearestFilter（銳利不模糊）
// ============================================================================

export interface ClassroomTextures {
  floor: THREE.CanvasTexture;
  wall: THREE.CanvasTexture;
  ceiling: THREE.CanvasTexture;
  blackboard: THREE.CanvasTexture;
  window2d: THREE.CanvasTexture;
  door: THREE.CanvasTexture;
  deskWood: THREE.CanvasTexture;
  podiumWood: THREE.CanvasTexture;
  dispose: () => void;
}

function makePixelTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createClassroomTextures(): ClassroomTextures {
  // 磨石子教室地板（經典台灣高中灰綠白斑點地磚）
  const floor = makePixelTexture(
    64,
    64,
    (ctx, w, h) => {
      const rand = seededRand(101);
      ctx.fillStyle = '#aeb3aa';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 360; i++) {
        const x = Math.floor(rand() * w);
        const y = Math.floor(rand() * h);
        const c = rand();
        ctx.fillStyle = c < 0.35 ? '#8c9288' : c < 0.7 ? '#c9cec4' : '#71786e';
        ctx.fillRect(x, y, rand() > 0.7 ? 2 : 1, 1);
      }
      // 磨石子分隔銅條感
      ctx.fillStyle = '#7b8077';
      ctx.fillRect(0, 0, w, 1);
      ctx.fillRect(0, 0, 1, h);
      ctx.fillRect(0, h / 2, w, 1);
      ctx.fillRect(w / 2, 0, 1, h);
    },
    6,
    7
  );

  // 台灣高中教室牆面（上米白水泥漆 + 下經典淡豆綠壁裙）
  const wall = makePixelTexture(64, 64, (ctx, w, h) => {
    const rand = seededRand(202);
    // 上半米白
    ctx.fillStyle = '#e2dfd3';
    ctx.fillRect(0, 0, w, 40);
    // 下半淡綠油漆壁裙
    ctx.fillStyle = '#9db3a0';
    ctx.fillRect(0, 40, w, 24);
    // 分隔線
    ctx.fillStyle = '#758b79';
    ctx.fillRect(0, 39, w, 2);
    // 粗糙顆粒噪點
    for (let i = 0; i < 420; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      ctx.fillStyle =
        y < 40
          ? rand() > 0.5
            ? 'rgba(0,0,0,0.06)'
            : 'rgba(255,255,255,0.12)'
          : rand() > 0.5
            ? 'rgba(0,0,0,0.08)'
            : 'rgba(255,255,255,0.09)';
      ctx.fillRect(x, y, 2, 1);
    }
  });

  // 天花板（簡約輕鋼架紋理）
  const ceiling = makePixelTexture(
    64,
    64,
    (ctx, w, h) => {
      const rand = seededRand(303);
      ctx.fillStyle = '#d4d6d1';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 1, 1);
      }
      ctx.fillStyle = '#a9ada7';
      ctx.fillRect(0, 0, w, 2);
      ctx.fillRect(0, 0, 2, h);
    },
    5,
    6
  );

  // 深綠黑板（粗糙粉筆灰痕 + 簡單板書筆觸）
  const blackboard = makePixelTexture(128, 48, (ctx, w, h) => {
    const rand = seededRand(404);
    ctx.fillStyle = '#1f3d2d';
    ctx.fillRect(0, 0, w, h);
    // 擦拭粉筆霧感
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(235,245,238,0.07)' : 'rgba(12,26,18,0.12)';
      ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 4, 2);
    }
    // 幾行粗糙像素板書筆畫
    ctx.fillStyle = 'rgba(238, 244, 236, 0.72)';
    const lines = [
      [10, 10, 34],
      [10, 17, 48],
      [10, 24, 28],
      [68, 12, 36],
      [68, 19, 44],
      [68, 26, 30],
    ];
    for (const [sx, sy, len] of lines) {
      let cx = sx;
      while (cx < sx + len) {
        const seg = 2 + Math.floor(rand() * 5);
        ctx.fillRect(cx, sy + (rand() > 0.7 ? 1 : 0), seg, 2);
        cx += seg + 2;
      }
    }
    // 鋁框邊緣
    ctx.strokeStyle = '#9aa19d';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  });

  // 窗戶上貼的粗糙 2D 貼圖（鋁窗框 + 台灣校園藍天白雲、遠方校舍與綠樹）
  const window2d = makePixelTexture(96, 64, (ctx, w, h) => {
    const rand = seededRand(505);
    // 晴空漸層（色階分明的粗糙像素天空）
    ctx.fillStyle = '#7bb8e6';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillStyle = '#a4d3f2';
    ctx.fillRect(0, 24, w, 14);
    ctx.fillStyle = '#cde6f7';
    ctx.fillRect(0, 38, w, 10);

    // 粗糙白雲
    ctx.fillStyle = '#f2f6fa';
    ctx.fillRect(10, 9, 22, 6);
    ctx.fillRect(14, 6, 14, 4);
    ctx.fillRect(58, 13, 24, 5);
    ctx.fillRect(64, 10, 12, 4);

    // 遠方台灣校園教學樓剪影
    ctx.fillStyle = '#d6cfc2';
    ctx.fillRect(4, 34, 42, 26);
    ctx.fillStyle = '#c2b9a8';
    ctx.fillRect(52, 38, 40, 22);
    // 遠方校舍小窗格
    ctx.fillStyle = '#5c7285';
    for (let bx = 8; bx < 42; bx += 7) {
      ctx.fillRect(bx, 39, 4, 4);
      ctx.fillRect(bx, 47, 4, 4);
    }
    for (let bx = 56; bx < 88; bx += 7) {
      ctx.fillRect(bx, 43, 4, 4);
      ctx.fillRect(bx, 51, 4, 4);
    }

    // 校園綠樹
    ctx.fillStyle = '#4c7c48';
    ctx.fillRect(0, 50, w, 14);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#3a6637' : '#639458';
      ctx.fillRect(Math.floor(rand() * w), 47 + Math.floor(rand() * 14), 5, 4);
    }

    // 窗戶粗糙玻璃斜反光
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(12 + i, 4 + i * 2, 4, 2);
      ctx.fillRect(58 + i, 6 + i * 2, 3, 2);
    }

    // 經典鋁門窗十字格框
    ctx.fillStyle = '#7c848a';
    ctx.fillRect(0, 0, w, 4);
    ctx.fillRect(0, h - 4, w, 4);
    ctx.fillRect(0, 0, 4, h);
    ctx.fillRect(w - 4, 0, 4, h);
    ctx.fillRect(Math.floor(w / 2) - 2, 0, 4, h);
    ctx.fillRect(0, 20, w, 3);
    ctx.fillStyle = '#adb5ba';
    ctx.fillRect(1, 1, w - 2, 1);
    ctx.fillRect(Math.floor(w / 2) - 1, 0, 1, h);
  });

  // 教室木門（不可開啟，上毛玻璃下木板）
  const door = makePixelTexture(48, 88, (ctx, w, h) => {
    const rand = seededRand(606);
    ctx.fillStyle = '#8e6b4a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(60,35,15,0.12)' : 'rgba(255,220,180,0.08)';
      ctx.fillRect(0, y, w, 2);
    }
    // 上方玻璃視窗
    ctx.fillStyle = '#b9c9cf';
    ctx.fillRect(9, 10, 30, 26);
    ctx.fillStyle = '#6c5036';
    ctx.fillRect(9, 22, 30, 2);
    ctx.fillRect(23, 10, 2, 26);
    // 門把
    ctx.fillStyle = '#d3d7db';
    ctx.fillRect(36, 48, 5, 3);
    // 門框
    ctx.strokeStyle = '#5c432c';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  });

  // 課桌椅粗糙木紋
  const deskWood = makePixelTexture(32, 32, (ctx, w, h) => {
    const rand = seededRand(707);
    ctx.fillStyle = '#b98b56';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      ctx.fillStyle = rand() > 0.5 ? '#a87b47' : '#c69862';
      ctx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = 'rgba(72,44,18,0.22)';
      ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 4, 1);
    }
  });

  // 講台深木紋
  const podiumWood = makePixelTexture(32, 32, (ctx, w, h) => {
    const rand = seededRand(808);
    ctx.fillStyle = '#7e5938';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = rand() > 0.5 ? '#704d2f' : '#8b6441';
      ctx.fillRect(0, y, w, 2);
    }
  });

  const all = [floor, wall, ceiling, blackboard, window2d, door, deskWood, podiumWood];
  return {
    floor,
    wall,
    ceiling,
    blackboard,
    window2d,
    door,
    deskWood,
    podiumWood,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}

// ============================================================================
// 2. 共用低面數稜角材質與模型管理工具
// ============================================================================

function facetedMat(
  color: number,
  options?: {
    map?: THREE.Texture;
    emissive?: number;
    emissiveIntensity?: number;
    roughness?: number;
  }
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    map: options?.map,
    emissive: options?.emissive ?? 0x000000,
    emissiveIntensity: options?.emissiveIntensity ?? 0,
    roughness: options?.roughness ?? 0.88,
    metalness: 0.04,
    flatShading: true,
  });
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) m.dispose();
    }
  });
}

// ============================================================================
// 3. Model 1：極簡台灣高中教室外殼（ClassroomShell）
// ============================================================================

export interface ClassroomShellModel {
  group: THREE.Group;
}

export function createClassroomShellModel(
  textures: ClassroomTextures
): ClassroomShellModel {
  const C = CLASSROOM_CONFIG;
  const group = new THREE.Group();
  group.name = 'ClassroomShell';

  const floorMat = facetedMat(0xffffff, { map: textures.floor, roughness: 0.92 });
  const wallMat = facetedMat(0xffffff, { map: textures.wall, roughness: 0.94 });
  const ceilingMat = facetedMat(0xffffff, { map: textures.ceiling, roughness: 0.95 });

  // 地板
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(C.width, C.depth), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 天花板
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(C.width, C.depth), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = C.height;
  group.add(ceiling);

  // 四面牆（前黑板牆、後牆、左窗牆、右門牆）
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(C.width, C.height), wallMat);
  frontWall.position.set(0, C.height / 2, -C.depth / 2);
  frontWall.receiveShadow = true;
  group.add(frontWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(C.width, C.height), wallMat);
  backWall.position.set(0, C.height / 2, C.depth / 2);
  backWall.rotation.y = Math.PI;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(C.depth, C.height), wallMat);
  leftWall.position.set(-C.width / 2, C.height / 2, 0);
  leftWall.rotation.y = Math.PI / 2;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(C.depth, C.height), wallMat);
  rightWall.position.set(C.width / 2, C.height / 2, 0);
  rightWall.rotation.y = -Math.PI / 2;
  group.add(rightWall);

  // 深綠黑板 + 粉筆槽
  const boardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.32, 0.06),
    facetedMat(0xffffff, { map: textures.blackboard, roughness: 0.85 })
  );
  boardMesh.position.set(0, 1.78, -C.depth / 2 + 0.04);
  group.add(boardMesh);

  const chalkTray = new THREE.Mesh(
    new THREE.BoxGeometry(4.44, 0.06, 0.14),
    facetedMat(0x98a09c)
  );
  chalkTray.position.set(0, 1.1, -C.depth / 2 + 0.09);
  group.add(chalkTray);

  // 木講台
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(C.podium.width, C.podium.height, C.podium.depth),
    facetedMat(0xffffff, { map: textures.podiumWood })
  );
  podium.position.set(C.podium.x, C.podium.height / 2, C.podium.z);
  podium.receiveShadow = true;
  podium.castShadow = true;
  group.add(podium);

  // 木講桌（位於講台右側）
  const lectern = new THREE.Mesh(
    new THREE.BoxGeometry(C.lectern.width, C.lectern.height, C.lectern.depth),
    facetedMat(0xffffff, { map: textures.deskWood })
  );
  lectern.position.set(
    C.lectern.x,
    C.podium.height + C.lectern.height / 2,
    C.lectern.z
  );
  lectern.castShadow = true;
  lectern.receiveShadow = true;
  group.add(lectern);

  // 左牆 3 扇大型窗戶（貼上粗糙 2D 貼圖）
  const windowMat = facetedMat(0xffffff, {
    map: textures.window2d,
    emissive: 0x3b4d5c,
    emissiveIntensity: 0.35,
    roughness: 0.65,
  });
  const windowZPositions = [-2.6, 0.2, 3.0];
  for (const wz of windowZPositions) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.45), windowMat);
    win.position.set(-C.width / 2 + 0.025, 1.88, wz);
    win.rotation.y = Math.PI / 2;
    group.add(win);
  }

  // 右牆前後門（不可開啟）
  const doorMat = facetedMat(0xffffff, { map: textures.door });
  for (const d of C.doors) {
    const doorMesh = new THREE.Mesh(new THREE.PlaneGeometry(d.width, d.height), doorMat);
    doorMesh.position.set(C.width / 2 - 0.025, d.height / 2, d.z);
    doorMesh.rotation.y = -Math.PI / 2;
    group.add(doorMesh);
  }

  // 簡易日光燈條（僅作基本教室頂部照明視覺錨點，不做繁複細節）
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xf6f8f2 });
  for (const lz of [-2.2, 1.6]) {
    for (const lx of [-1.8, 1.8]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.14), lampMat);
      lamp.position.set(lx, C.height - 0.04, lz);
      group.add(lamp);
    }
  }

  return { group };
}

// ============================================================================
// 4. Model 2：管理式課桌椅組
// ============================================================================

export interface DeskChairModel {
  id: string;
  group: THREE.Group;
}

export function createDeskChairModel(
  config: DeskConfig,
  textures: ClassroomTextures
): DeskChairModel {
  const S = CLASSROOM_CONFIG.deskSize;
  const group = new THREE.Group();
  group.name = `DeskChair_${config.id}`;

  const woodMat = facetedMat(0xffffff, { map: textures.deskWood });
  const darkWoodMat = facetedMat(0x8e673d);
  const frameMat = facetedMat(0x4b5159);

  // 桌面
  const top = new THREE.Mesh(new THREE.BoxGeometry(S.width, 0.045, S.depth), woodMat);
  top.position.set(0, S.height, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // 抽屜箱（左右板 + 底板 + 前擋板，朝向學生側 +Z 鏤空方便看到隱藏按鈕）
  const drawerH = 0.13;
  const drawerY = S.height - 0.022 - drawerH / 2;
  const drawerBottom = new THREE.Mesh(
    new THREE.BoxGeometry(S.width - 0.08, 0.022, S.depth - 0.08),
    darkWoodMat
  );
  drawerBottom.position.set(0, S.height - 0.15, 0);
  group.add(drawerBottom);

  const sideGeo = new THREE.BoxGeometry(0.025, drawerH, S.depth - 0.08);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(sideGeo, darkWoodMat);
    side.position.set(sx * (S.width / 2 - 0.05), drawerY, 0);
    group.add(side);
  }
  const frontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(S.width - 0.08, drawerH, 0.025),
    darkWoodMat
  );
  frontPanel.position.set(0, drawerY, -(S.depth / 2 - 0.05));
  group.add(frontPanel);

  // 四支桌腳
  const legGeo = new THREE.BoxGeometry(0.045, S.height - 0.02, 0.045);
  for (const lx of [-1, 1]) {
    for (const lz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(
        lx * (S.width / 2 - 0.05),
        (S.height - 0.02) / 2,
        lz * (S.depth / 2 - 0.05)
      );
      leg.castShadow = true;
      group.add(leg);
    }
  }

  // 課椅（位於課桌後方 +Z）
  const chairZ = S.chairOffsetZ;
  const seatH = 0.43;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.036, 0.38), woodMat);
  seat.position.set(0, seatH, chairZ);
  seat.castShadow = true;
  group.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.032), woodMat);
  backrest.position.set(0, seatH + 0.29, chairZ + 0.175);
  backrest.castShadow = true;
  group.add(backrest);

  const chairLegGeo = new THREE.BoxGeometry(0.035, seatH, 0.035);
  for (const cx of [-0.17, 0.17]) {
    for (const cz of [-0.16, 0.16]) {
      const cLeg = new THREE.Mesh(chairLegGeo, frameMat);
      cLeg.position.set(cx, seatH / 2, chairZ + cz);
      group.add(cLeg);
    }
    const backPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.38, 0.032),
      frameMat
    );
    backPost.position.set(cx, seatH + 0.19, chairZ + 0.17);
    group.add(backPost);
  }

  group.position.set(config.initialPos.x, 0, config.initialPos.z);

  return {
    id: config.id,
    group,
  };
}

// ============================================================================
// 5. Model 3 & 4：管理式低面數稜角人形骨架（講師 160cm + 玩家 174cm）
// ============================================================================

export interface HumanoidRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  rightHandMount: THREE.Group;
  leftHandMount: THREE.Group;
}

function buildLowPolyHumanoid(params: {
  name: string;
  height: number;
  skinColor: number;
  torsoColor: number;
  accentColor: number;
  pantsColor: number;
  shoeColor: number;
  shoulderWidth: number;
}): HumanoidRig {
  const s = params.height / 1.7;
  const root = new THREE.Group();
  root.name = params.name;

  const skinMat = facetedMat(params.skinColor);
  const torsoMat = facetedMat(params.torsoColor);
  const accentMat = facetedMat(params.accentColor);
  const pantsMat = facetedMat(params.pantsColor);
  const shoeMat = facetedMat(params.shoeColor);

  const pelvisY = 0.84 * s;
  const pelvis = new THREE.Group();
  pelvis.position.set(0, pelvisY, 0);
  root.add(pelvis);

  // 骨盆稜角塊
  const hipMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145 * s, 0.155 * s, 0.14 * s, 6),
    pantsMat
  );
  hipMesh.castShadow = true;
  pelvis.add(hipMesh);

  // 軀幹
  const torso = new THREE.Group();
  torso.position.set(0, 0.06 * s, 0);
  pelvis.add(torso);

  const chestMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      params.shoulderWidth * 0.56 * s,
      0.14 * s,
      0.48 * s,
      6
    ),
    torsoMat
  );
  chestMesh.position.y = 0.24 * s;
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // 領口／內搭撞色塊
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095 * s, 0.115 * s, 0.12 * s, 6),
    accentMat
  );
  collar.position.set(0, 0.44 * s, 0.03 * s);
  torso.add(collar);

  // 頭部（6 邊稜角頭型，看的見清晰稜角）
  const head = new THREE.Group();
  head.position.set(0, 0.5 * s, 0);
  torso.add(head);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052 * s, 0.06 * s, 0.09 * s, 5),
    skinMat
  );
  neck.position.y = 0.03 * s;
  head.add(neck);

  const headMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.128 * s, 1),
    skinMat
  );
  headMesh.scale.set(0.92, 1.08, 0.96);
  headMesh.position.y = 0.175 * s;
  headMesh.castShadow = true;
  head.add(headMesh);

  // 眼睛（面對 +Z 方向）
  const eyeMat = facetedMat(0x1b1f27);
  for (const ex of [-0.044, 0.044]) {
    const eye = new THREE.Mesh(
      new THREE.BoxGeometry(0.024 * s, 0.018 * s, 0.015 * s),
      eyeMat
    );
    eye.position.set(ex * s, 0.185 * s, 0.112 * s);
    head.add(eye);
  }

  // 四肢建構幫手（面對 +Z 時：-X 為右手側、+X 為左手側；使用 ZYX 歐拉順序確保揮劍完全沿平面軌跡）
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = 'ZYX';
    shoulder.position.set(side * (params.shoulderWidth * 0.58) * s, 0.43 * s, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048 * s, 0.042 * s, 0.27 * s, 5),
      torsoMat
    );
    upper.position.y = -0.135 * s;
    upper.castShadow = true;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.27 * s;
    shoulder.add(forearm);

    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04 * s, 0.034 * s, 0.25 * s, 5),
      skinMat
    );
    lower.position.y = -0.125 * s;
    lower.castShadow = true;
    forearm.add(lower);

    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.044 * s, 0), skinMat);
    fist.position.y = -0.27 * s;
    forearm.add(fist);

    const mount = new THREE.Group();
    mount.position.set(0, -0.27 * s, 0.02 * s);
    forearm.add(mount);

    return { arm: shoulder, forearm, mount };
  };

  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095 * s, -0.05 * s, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068 * s, 0.056 * s, 0.4 * s, 5),
      pantsMat
    );
    thigh.position.y = -0.2 * s;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Group();
    shin.position.y = -0.4 * s;
    hip.add(shin);

    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054 * s, 0.044 * s, 0.36 * s, 5),
      pantsMat
    );
    calf.position.y = -0.18 * s;
    calf.castShadow = true;
    shin.add(calf);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.095 * s, 0.065 * s, 0.19 * s),
      shoeMat
    );
    shoe.position.set(0, -0.37 * s, 0.04 * s);
    shoe.castShadow = true;
    shin.add(shoe);

    return { leg: hip, shin };
  };

  // 面對 +Z：-X 為角色真正的右手，+X 為角色真正的左手
  const rightA = makeArm(-1);
  const leftA = makeArm(1);
  const rightL = makeLeg(-1);
  const leftL = makeLeg(1);

  return {
    root,
    pelvis,
    torso,
    head,
    leftArm: leftA.arm,
    leftForearm: leftA.forearm,
    rightArm: rightA.arm,
    rightForearm: rightA.forearm,
    leftLeg: leftL.leg,
    leftShin: leftL.shin,
    rightLeg: rightL.leg,
    rightShin: rightL.shin,
    leftHandMount: leftA.mount,
    rightHandMount: rightA.mount,
  };
}

// ============================================================================
// 黃瀞儀講師模型（160cm、黑白相間灰髮、硬朗稜角、第二階段氣場光環）
// ============================================================================

export interface LecturerModel extends HumanoidRig {
  auraRing: THREE.Mesh;
  tomoeAura: THREE.Group;
  pointingFinger: THREE.Mesh;
  bossKatana: THREE.Group;
  bossBow: THREE.Group;
  bossSlashArc: THREE.Mesh;
  setHitFlash: (amount: number) => void;
}

export function createLecturerModel(): LecturerModel {
  const rig = buildLowPolyHumanoid({
    name: 'Lecturer_Huang',
    height: CLASSROOM_CONFIG.characters.lecturerHeight,
    skinColor: 0xe9c9b0,
    torsoColor: 0x2b303a, // 深灰西裝外套
    accentColor: 0xeceff4, // 白色內搭領口
    pantsColor: 0x1e222a,
    shoeColor: 0x17191e,
    shoulderWidth: 0.35,
  });

  const s = CLASSROOM_CONFIG.characters.lecturerHeight / 1.7;

  // 灰色低面數稜角髮型（以協調的深中淺灰切面展現立體稜角）
  const darkGrayHair = facetedMat(0x5e6572);
  const midGrayHair = facetedMat(0x7d8594);
  const lightGrayHair = facetedMat(0x9aa2b0);

  // 主髮冠（中灰基底）
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145 * s, 0), midGrayHair);
  crown.scale.set(1.04, 0.88, 1.08);
  crown.position.set(0, 0.22 * s, -0.02 * s);
  crown.castShadow = true;
  rig.head.add(crown);

  // 低面數灰髮層次切塊
  const streakSpecs: Array<[number, number, number, number, number, number, THREE.Material]> = [
    [-0.08, 0.25, 0.04, 0.055, 0.14, 0.13, lightGrayHair],
    [-0.02, 0.27, 0.05, 0.05, 0.12, 0.14, darkGrayHair],
    [0.045, 0.26, 0.045, 0.055, 0.13, 0.13, midGrayHair],
    [0.105, 0.18, 0.0, 0.05, 0.22, 0.15, midGrayHair],
    [-0.108, 0.18, 0.0, 0.05, 0.22, 0.15, darkGrayHair],
    [-0.06, 0.13, -0.115, 0.065, 0.24, 0.08, lightGrayHair],
    [0.0, 0.13, -0.125, 0.065, 0.25, 0.08, midGrayHair],
    [0.06, 0.13, -0.115, 0.065, 0.24, 0.08, darkGrayHair],
    [0.095, 0.14, 0.065, 0.038, 0.15, 0.05, lightGrayHair],
    [-0.092, 0.14, 0.065, 0.038, 0.15, 0.05, midGrayHair],
  ];
  for (const [x, y, z, w, h, d, mat] of streakSpecs) {
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(w * s, h * s, d * s), mat);
    chunk.position.set(x * s, y * s, z * s);
    chunk.castShadow = true;
    rig.head.add(chunk);
  }

  // 嚴厲黑框眼鏡（提升老師辨識度）
  const frameMat = facetedMat(0x111318);
  for (const gx of [-0.045, 0.045]) {
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(0.052 * s, 0.034 * s, 0.012 * s),
      frameMat
    );
    rim.position.set(gx * s, 0.185 * s, 0.122 * s);
    rig.head.add(rim);
  }
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.03 * s, 0.01 * s, 0.012 * s),
    frameMat
  );
  bridge.position.set(0, 0.19 * s, 0.123 * s);
  rig.head.add(bridge);

  // 指人時的延伸食指幾何（罵人階段展開）
  const pointingFinger = new THREE.Mesh(
    new THREE.BoxGeometry(0.022 * s, 0.085 * s, 0.022 * s),
    facetedMat(0xe9c9b0)
  );
  pointingFinger.position.set(0, -0.06 * s, 0);
  pointingFinger.visible = false;
  rig.rightHandMount.add(pointingFinger);

  // 第二階段武器 1：弦一郎長太刀（沿前臂 -Y 方向延伸，確保揮劍沿精確平面軌跡）
  const bossKatana = new THREE.Group();
  bossKatana.name = 'BossKatanaModel';
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.02, 0.28, 6),
    facetedMat(0x1f1a1c)
  );
  hilt.position.set(0, -0.02, 0);
  bossKatana.add(hilt);

  const tsuba = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.016, 6),
    facetedMat(0xd4a33b)
  );
  tsuba.position.set(0, 0.12, 0);
  bossKatana.add(tsuba);

  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 1.18, 0.042),
    facetedMat(0xd8e0ea, { emissive: 0x1e293b, emissiveIntensity: 0.25, roughness: 0.35 })
  );
  blade.position.set(0, 0.72, 0);
  blade.castShadow = true;
  bossKatana.add(blade);
  bossKatana.rotation.set(Math.PI * 0.96, 0, 0);
  bossKatana.visible = false;
  rig.rightHandMount.add(bossKatana);

  // 第二階段武器 2：弦一郎大弓（拉弓射箭時於左手顯現）
  const bossBow = new THREE.Group();
  bossBow.name = 'BossGreatbowModel';
  const bowMat = facetedMat(0x4a3120);
  const bowMid = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.62, 0.042), bowMat);
  bossBow.add(bowMid);
  const bowUpper = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.56, 0.034), bowMat);
  bowUpper.position.set(0, 0.52, -0.14);
  bowUpper.rotation.x = 0.45;
  bossBow.add(bowUpper);
  const bowLower = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.56, 0.034), bowMat);
  bowLower.position.set(0, -0.52, -0.14);
  bowLower.rotation.x = -0.45;
  bossBow.add(bowLower);
  const bowString = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 1.48, 4),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
  );
  bowString.position.set(0, 0, -0.26);
  bossBow.add(bowString);
  bossBow.visible = false;
  rig.leftHandMount.add(bossBow);

  // Boss 劍氣／櫻舞花嵐／巴流雷電斬擊軌跡弧
  const bossSlashArc = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.68, 14, 1, 0, Math.PI * 1.15),
    new THREE.MeshBasicMaterial({
      color: 0xfda4af,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  bossSlashArc.position.set(0, 1.15, 0.12);
  bossSlashArc.visible = false;
  rig.root.add(bossSlashArc);

  // 第二階段腳底紅金威壓光環
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 8),
    new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.03;
  rig.root.add(auraRing);

  // 第三條血：巴流雷電環繞電弧群
  const tomoeAura = new THREE.Group();
  const boltMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 6; i++) {
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.03), boltMat);
    const a = (i / 6) * Math.PI * 2;
    shard.position.set(Math.cos(a) * 0.56, 0.55 + (i % 3) * 0.36, Math.sin(a) * 0.56);
    shard.rotation.set(0.3, a, 0.45 * (i % 2 === 0 ? 1 : -1));
    tomoeAura.add(shard);
  }
  tomoeAura.visible = false;
  rig.root.add(tomoeAura);

  // 蒐集講師身上所有標準材質以供受擊閃白回饋
  const flashableMats: THREE.MeshStandardMaterial[] = [];
  rig.root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
      flashableMats.push(obj.material);
    }
  });
  const uniqueFlashMats = Array.from(new Set(flashableMats));

  const setHitFlash = (amount: number) => {
    const clamped = Math.max(0, Math.min(1, amount));
    for (const m of uniqueFlashMats) {
      if (clamped > 0.01) {
        m.emissive.setHex(0xfff1d6);
        m.emissiveIntensity = clamped * 0.85;
      } else {
        m.emissive.setHex(0x000000);
        m.emissiveIntensity = 0;
      }
    }
  };

  return {
    ...rig,
    auraRing,
    tomoeAura,
    pointingFinger,
    bossKatana,
    bossBow,
    bossSlashArc,
    setHitFlash,
  };
}

// ============================================================================
// 玩家模型（174cm 台灣高中生 + 木棍模型 + 揮劍軌跡弧 + 血瓶模型）
// ============================================================================

export interface PlayerModel extends HumanoidRig {
  woodenStick: THREE.Group;
  slashArc: THREE.Mesh;
  healBottle: THREE.Group;
}

export function createPlayerModel(textures: ClassroomTextures): PlayerModel {
  const rig = buildLowPolyHumanoid({
    name: 'Player_Student',
    height: CLASSROOM_CONFIG.characters.playerHeight,
    skinColor: 0xefcbb0,
    torsoColor: 0xeef2f6, // 台灣高中白襯衫制服
    accentColor: 0x243b63, // 校徽/領口深藍點綴
    pantsColor: 0x222c42, // 深藍制服長褲
    shoeColor: 0xdbe2ea, // 運動鞋
    shoulderWidth: 0.4,
  });

  const s = CLASSROOM_CONFIG.characters.playerHeight / 1.7;
  const hairMat = facetedMat(0x1f222b);

  // 學生短髮稜角塊
  const hairTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * s, 0), hairMat);
  hairTop.scale.set(1.02, 0.8, 1.06);
  hairTop.position.set(0, 0.23 * s, -0.015 * s);
  hairTop.castShadow = true;
  rig.head.add(hairTop);

  const bangs = new THREE.Mesh(
    new THREE.BoxGeometry(0.21 * s, 0.065 * s, 0.09 * s),
    hairMat
  );
  bangs.position.set(0, 0.24 * s, 0.08 * s);
  rig.head.add(bangs);

  // 管理式武器模型：長木棍（類武士刀比例，揮擊更修長外放）
  const woodenStick = new THREE.Group();
  woodenStick.name = 'WoodenStickModel';
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.025, 1.26, 6),
    facetedMat(0xffffff, { map: textures.deskWood, roughness: 0.8 })
  );
  shaft.position.set(0, 0.44, 0);
  shaft.castShadow = true;
  woodenStick.add(shaft);

  const gripTape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.027, 0.027, 0.26, 6),
    facetedMat(0x2b2520)
  );
  gripTape.position.set(0, -0.04, 0);
  woodenStick.add(gripTape);

  // 握持角度：沿前臂 -Y 方向筆直延伸，揮劍時 100% 沿著精準圓弧平面掃出
  woodenStick.rotation.set(Math.PI * 0.96, 0, 0);
  woodenStick.visible = false;
  rig.rightHandMount.add(woodenStick);

  // 管理式劍氣弧線模型（與手臂揮劍平面 1:1 對齊）
  const slashArc = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.56, 14, 1, 0, Math.PI * 1.05),
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  slashArc.name = 'SlashArcModel';
  slashArc.position.set(0, 1.24, 0.08);
  slashArc.visible = false;
  rig.root.add(slashArc);

  // 管理式消耗品模型：血瓶（隻狼傷藥葫蘆風格低面數瓶身）
  const healBottle = new THREE.Group();
  healBottle.name = 'HealBottleModel';
  const bottleBody = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.068, 0),
    facetedMat(0x16a34a, { emissive: 0x15803d, emissiveIntensity: 0.45 })
  );
  bottleBody.scale.set(0.85, 1.25, 0.85);
  healBottle.add(bottleBody);

  const bottleNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.032, 0.065, 6),
    facetedMat(0xd97706)
  );
  bottleNeck.position.y = 0.09;
  healBottle.add(bottleNeck);

  healBottle.visible = false;
  rig.leftHandMount.add(healBottle);

  return { ...rig, woodenStick, slashArc, healBottle };
}

// ============================================================================
// Model 5：一階段右鍵投擲大便模型（低面數稜角螺旋造型）
// ============================================================================

export function createPoopProjectileModel(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'PoopProjectileModel';

  const poopMat = facetedMat(0x6b4423, { roughness: 0.78 });
  const poopDarkMat = facetedMat(0x543318, { roughness: 0.82 });

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.085, 7), poopMat);
  tier1.position.y = 0.04;
  tier1.castShadow = true;
  group.add(tier1);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.11, 0.08, 7),
    poopDarkMat
  );
  tier2.position.set(0.008, 0.115, 0);
  tier2.castShadow = true;
  group.add(tier2);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.095, 6), poopMat);
  tip.position.set(-0.01, 0.195, 0);
  tip.rotation.z = 0.24;
  tip.castShadow = true;
  group.add(tip);

  group.visible = false;
  return group;
}

// ============================================================================
// Model 6：第二階段碎裂在教室周圍的課桌椅殘骸（不擋路）
// ============================================================================

export function createDeskDebrisGroup(textures: ClassroomTextures): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ShatteredDeskDebris';
  const rand = seededRand(909);
  const woodMat = facetedMat(0xffffff, { map: textures.deskWood });
  const darkWoodMat = facetedMat(0x876138);
  const frameMat = facetedMat(0x4b5159);

  const C = CLASSROOM_CONFIG;
  const halfW = C.width / 2 - 0.32;
  const halfD = C.depth / 2 - 0.32;

  // 沿左右牆與後牆周圍散落碎木板與斷桌腳，完全留空中央戰場
  const placements: Array<{ x: number; z: number }> = [];
  for (let i = 0; i < 16; i++) {
    const z = -2.4 + (i / 15) * 6.8;
    placements.push({ x: -halfW + rand() * 0.45, z });
    placements.push({ x: halfW - rand() * 0.45, z });
  }
  for (let i = 0; i < 12; i++) {
    const x = -halfW + 0.5 + (i / 11) * (C.width - 1.6);
    placements.push({ x, z: halfD - rand() * 0.45 });
  }

  for (const pos of placements) {
    const kind = rand();
    let mesh: THREE.Mesh;
    if (kind < 0.5) {
      // 碎裂木桌面殘片
      const w = 0.22 + rand() * 0.34;
      const d = 0.14 + rand() * 0.24;
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.032, d),
        rand() > 0.3 ? woodMat : darkWoodMat
      );
      mesh.position.set(pos.x, 0.02 + rand() * 0.04, pos.z);
      mesh.rotation.set(
        (rand() - 0.5) * 0.35,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.35
      );
    } else {
      // 斷裂鐵管桌腳／椅背木條
      const len = 0.28 + rand() * 0.38;
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.04, len),
        rand() > 0.45 ? frameMat : woodMat
      );
      mesh.position.set(pos.x, 0.025 + rand() * 0.03, pos.z);
      mesh.rotation.set(
        (rand() - 0.5) * 0.25,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.25
      );
    }
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  group.visible = false;
  return group;
}

// ============================================================================
// 6. VFX 管理器：衝擊波與打擊/治癒火花池
// ============================================================================

interface SparkParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export class ClassroomVfxManager {
  public readonly group = new THREE.Group();
  private shockwaveRing: THREE.Mesh;
  private shockwaveTimer = -1;
  private sparks: SparkParticle[] = [];

  constructor() {
    this.group.name = 'ClassroomVfx';
    this.shockwaveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.58, 12),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    this.shockwaveRing.rotation.x = -Math.PI / 2;
    this.shockwaveRing.visible = false;
    this.group.add(this.shockwaveRing);
  }

  public triggerShockwave(x: number, z: number, color = 0xef4444): void {
    this.shockwaveRing.position.set(x, 0.08, z);
    this.shockwaveRing.scale.set(1, 1, 1);
    const mat = this.shockwaveRing.material as THREE.MeshBasicMaterial;
    mat.color.setHex(color);
    mat.opacity = 0.92;
    this.shockwaveRing.visible = true;
    this.shockwaveTimer = 0;
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    color: number,
    count = 10,
    speed = 3.2
  ): void {
    const geo = new THREE.BoxGeometry(0.065, 0.065, 0.065);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.2) * Math.PI * 0.7;
      const spd = speed * (0.55 + Math.random() * 0.75);
      this.group.add(mesh);
      this.sparks.push({
        mesh,
        vx: Math.cos(theta) * Math.cos(phi) * spd,
        vy: Math.abs(Math.sin(phi)) * spd + 1.2,
        vz: Math.sin(theta) * Math.cos(phi) * spd,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.24,
      });
    }
  }

  public update(dt: number): void {
    if (this.shockwaveTimer >= 0) {
      this.shockwaveTimer += dt;
      const p = this.shockwaveTimer / 0.85;
      if (p >= 1) {
        this.shockwaveRing.visible = false;
        this.shockwaveTimer = -1;
      } else {
        const scale = 1 + p * 14;
        this.shockwaveRing.scale.set(scale, scale, 1);
        (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity =
          (1 - p) * 0.88;
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.group.remove(sp.mesh);
        sp.mesh.geometry.dispose();
        (sp.mesh.material as THREE.Material).dispose();
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vy -= 9.5 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y = Math.max(0.04, sp.mesh.position.y + sp.vy * dt);
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.rotation.x += 8 * dt;
      sp.mesh.rotation.y += 6 * dt;
      const alpha = 1 - sp.life / sp.maxLife;
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
    }
  }

  public dispose(): void {
    disposeObject3D(this.group);
    this.sparks = [];
  }
}

export class ProjectileVisualManager {
  public readonly group = new THREE.Group();
  private map = new Map<number, THREE.Group>();

  constructor() {
    this.group.name = 'CombatProjectiles';
  }

  public sync(
    items: Array<{
      id: number;
      kind: 'arrow' | 'boss_lightning' | 'player_lightning';
      x: number;
      y: number;
      z: number;
      yaw: number;
    }>,
    elapsed: number
  ): void {
    const aliveIds = new Set<number>();
    for (const item of items) {
      aliveIds.add(item.id);
      let meshGroup = this.map.get(item.id);
      if (!meshGroup) {
        meshGroup = this.createVisual(item.kind);
        this.map.set(item.id, meshGroup);
        this.group.add(meshGroup);
      }
      meshGroup.position.set(item.x, item.y, item.z);
      meshGroup.rotation.y = item.yaw;
      if (item.kind !== 'arrow') {
        meshGroup.rotation.z = elapsed * 18;
      }
    }

    for (const [id, meshGroup] of this.map.entries()) {
      if (!aliveIds.has(id)) {
        this.group.remove(meshGroup);
        disposeObject3D(meshGroup);
        this.map.delete(id);
      }
    }
  }

  private createVisual(kind: 'arrow' | 'boss_lightning' | 'player_lightning'): THREE.Group {
    const g = new THREE.Group();
    if (kind === 'arrow') {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.92, 5),
        facetedMat(0xd6c7a9)
      );
      shaft.rotation.x = Math.PI / 2;
      g.add(shaft);
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, 0.14, 5),
        facetedMat(0xf8fafc, { emissive: 0xf59e0b, emissiveIntensity: 0.4 })
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 0.48;
      g.add(tip);
    } else {
      const color = kind === 'player_lightning' ? 0xfef08a : 0x38bdf8;
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color })
      );
      core.scale.set(1.6, 0.55, 2.2);
      g.add(core);
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.06, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      g.add(wing);
    }
    return g;
  }

  public dispose(): void {
    disposeObject3D(this.group);
    this.map.clear();
  }
}

// ============================================================================
// 7. 總資產登錄表（ClassroomAssetRegistry）：集中建構、讀取與資源回收
// ============================================================================

export interface ClassroomAssetRegistry {
  textures: ClassroomTextures;
  shell: ClassroomShellModel;
  desks: DeskChairModel[];
  deskDebris: THREE.Group;
  lecturer: LecturerModel;
  player: PlayerModel;
  poopProjectile: THREE.Group;
  projectiles: ProjectileVisualManager;
  vfx: ClassroomVfxManager;
  root: THREE.Group;
  dispose: () => void;
}

export function createClassroomAssetRegistry(
  deskConfigs: DeskConfig[]
): ClassroomAssetRegistry {
  const root = new THREE.Group();
  root.name = 'Classroom3DSceneRoot';

  const textures = createClassroomTextures();
  const shell = createClassroomShellModel(textures);
  const desks = deskConfigs.map((cfg) => createDeskChairModel(cfg, textures));
  const deskDebris = createDeskDebrisGroup(textures);
  const lecturer = createLecturerModel();
  const player = createPlayerModel(textures);
  const poopProjectile = createPoopProjectileModel();
  const projectiles = new ProjectileVisualManager();
  const vfx = new ClassroomVfxManager();

  root.add(shell.group);
  for (const d of desks) root.add(d.group);
  root.add(deskDebris);
  root.add(lecturer.root);
  root.add(player.root);
  root.add(poopProjectile);
  root.add(projectiles.group);
  root.add(vfx.group);

  return {
    textures,
    shell,
    desks,
    deskDebris,
    lecturer,
    player,
    poopProjectile,
    projectiles,
    vfx,
    root,
    dispose: () => {
      projectiles.dispose();
      vfx.dispose();
      disposeObject3D(root);
      textures.dispose();
    },
  };
}
