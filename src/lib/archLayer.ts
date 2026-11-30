import * as THREE from 'three';

const origin: [number, number] = [-73.9976, 40.73089];
// Local +Y follows Fifth Avenue, roughly 29 degrees east of geographic north.
// All site objects share this heading around the map's vertical (+Z) axis.
const siteHeading = THREE.MathUtils.degToRad(-29);

export function createWashingtonArchLayer(mapRuntime: any) {
  const mercator = mapRuntime.MercatorCoordinate.fromLngLat(origin, 0);
  const scale = mercator.meterInMercatorCoordinateUnits();
  let camera: THREE.Camera;
  let scene: THREE.Scene;
  let renderer: THREE.WebGLRenderer;
  let map: any;
  let activeDecade = 2020;
  let temporaryArch: THREE.Group;
  let permanentArch: THREE.Group;
  let statues: THREE.Group;
  let trafficRoad: THREE.Group;
  let pedestrianPlaza: THREE.Group;
  let fountain: THREE.Group;
  let restorationLights: THREE.Group;
  let modernContext: THREE.Group;

  const marble = new THREE.MeshStandardMaterial({ color: 0xe9e3d4, roughness: 0.83, flatShading: true });
  const marbleAccent = new THREE.MeshStandardMaterial({ color: 0xf5efe1, roughness: 0.88, flatShading: true });
  const oldMarble = new THREE.MeshStandardMaterial({ color: 0xc8bea7, roughness: 1 });
  const plaster = new THREE.MeshStandardMaterial({ color: 0xe4d7bd, roughness: 0.96 });
  const timber = new THREE.MeshStandardMaterial({ color: 0x7d5639, roughness: 1 });
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x454744, roughness: 1 });
  const paving = new THREE.MeshStandardMaterial({ color: 0xaaa393, roughness: 1 });
  const brick = new THREE.MeshStandardMaterial({ color: 0x905948, roughness: 1 });
  const brownstone = new THREE.MeshStandardMaterial({ color: 0x8a735d, roughness: 1 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x6d8e98, roughness: 0.34, metalness: 0.18 });
  const water = new THREE.MeshStandardMaterial({ color: 0x6d9da3, roughness: 0.3, transparent: true, opacity: 0.9 });
  const ink = new THREE.LineBasicMaterial({ color: 0x2e3028, transparent: true, opacity: 0.48 });

  function addInkEdges(mesh: THREE.Mesh, threshold = 24) {
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), ink);
    lines.renderOrder = 8;
    mesh.add(lines);
  }

  function box(width: number, depth: number, height: number, material: THREE.Material, x = 0, y = 0, z = height / 2) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, depth, height), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    addInkEdges(mesh);
    return mesh;
  }

  function archShape(material: THREE.Material, depth = 6, bevel = 0.32) {
    const shape = new THREE.Shape();
    shape.moveTo(-17, 0);
    shape.lineTo(-17, 20);
    shape.lineTo(-14, 20);
    shape.lineTo(-14, 25);
    shape.lineTo(-10, 25);
    shape.lineTo(-10, 29);
    shape.lineTo(10, 29);
    shape.lineTo(10, 25);
    shape.lineTo(14, 25);
    shape.lineTo(14, 20);
    shape.lineTo(17, 20);
    shape.lineTo(17, 0);
    shape.closePath();
    const opening = new THREE.Path();
    opening.moveTo(-7.2, 0);
    opening.lineTo(-7.2, 11.5);
    opening.absarc(0, 11.5, 7.2, Math.PI, 0, true);
    opening.lineTo(7.2, 0);
    opening.closePath();
    shape.holes.push(opening);
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
    }), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    addInkEdges(mesh, 18);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  function createPermanentArch() {
    const group = new THREE.Group();
    group.add(archShape(marble));
    const facade = new THREE.Group();
    const add = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), marbleAccent);
      block.position.set(x, y, z);
      facade.add(block);
    };
    add(4.2, 18.5, 0.9, -11.3, 9.3, 6.35);
    add(4.2, 18.5, 0.9, 11.3, 9.3, 6.35);
    add(38, 1.55, 7.2, 0, 20.4, 3);
    add(34.5, 1.35, 7.05, 0, 23.9, 3);
    add(25, 1.1, 6.9, 0, 27.3, 3);
    add(22, 1.5, 7.1, 0, 29.1, 3);
    facade.rotation.x = Math.PI / 2;
    group.add(facade);
    return group;
  }

  function createTemporaryArch() {
    const group = new THREE.Group();
    group.add(archShape(plaster, 4.1, 0.08));
    const brace = new THREE.Group();
    for (const x of [-16.5, -12, 12, 16.5]) brace.add(box(0.45, 0.45, 31, timber, x, 1.8, 15.5));
    for (const z of [3, 10, 18, 26]) brace.add(box(36, 0.45, 0.45, timber, 0, 1.8, z));
    group.add(brace);
    return group;
  }

  function createStatues() {
    const group = new THREE.Group();
    for (const x of [-11.25, 11.25]) {
      const figure = new THREE.Group();
      figure.add(box(4.6, 1.35, 1.2, marbleAccent, x, -6.55, 3.5));
      figure.add(box(2.1, 1.15, 5.8, marbleAccent, x, -7.05, 7));
      const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 18, 14), marbleAccent);
      head.position.set(x, -7.05, 10.65);
      figure.add(head);
      group.add(figure);
    }
    return group;
  }

  function createContext() {
    const group = new THREE.Group();
    group.add(box(190, 150, 0.3, paving, 0, -54, -0.2));
    group.add(box(176, 104, 0.35, new THREE.MeshStandardMaterial({ color: 0x768467, roughness: 1 }), 0, -78, -0.05));
    const widths = [13, 12, 14, 13, 12, 14, 13, 12, 13, 14];
    let cursor = -65;
    widths.forEach((width, index) => {
      const height = 17 + (index % 3) * 2.4;
      group.add(box(width - 0.5, 17, height, index % 2 ? brownstone : brick, cursor + width / 2, 50, height / 2));
      for (let floor = 1; floor <= 4; floor += 1) {
        for (let bay = 0; bay < 2; bay += 1) {
          group.add(box(2.05, 0.18, 2.5, glass, cursor + width * (0.32 + bay * 0.35), 41.42, floor * 3.65));
        }
      }
      cursor += width;
    });
    const trees = [[-68,-25],[-56,-52],[-72,-83],[-42,-105],[58,-31],[72,-59],[64,-94],[34,-112],[-16,-116],[12,-68]];
    trees.forEach(([x, y], index) => {
      group.add(box(0.8, 0.8, 5.5, timber, x, y, 2.75));
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(4.5 + (index % 2), 1), new THREE.MeshStandardMaterial({ color: index % 2 ? 0x617757 : 0x536b4f, roughness: 1 }));
      crown.position.set(x, y, 8.7);
      group.add(crown);
    });
    return group;
  }

  function createRoad() {
    const group = new THREE.Group();
    group.add(box(10.5, 150, 0.24, asphalt, 0, -30, 0.04));
    const line = new THREE.MeshBasicMaterial({ color: 0xd7c98d });
    for (let y = -95; y < 48; y += 10) group.add(box(0.18, 5.2, 0.05, line, 0, y, 0.19));
    return group;
  }

  function createPlaza() {
    const group = new THREE.Group();
    group.add(box(48, 72, 0.25, new THREE.MeshStandardMaterial({ color: 0xbcb4a4, roughness: 1 }), 0, -34, 0.04));
    for (const x of [-18, 18]) group.add(box(2.3, 22, 0.55, oldMarble, x, -43, 0.35));
    return group;
  }

  function createFountain() {
    const group = new THREE.Group();
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 1.2, 64), oldMarble);
    basin.position.set(0, -48, 0.6);
    group.add(basin);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(14.6, 14.6, 0.22, 64), water);
    pool.position.set(0, -48, 1.25);
    group.add(pool);
    return group;
  }

  function createModernContext() {
    const group = new THREE.Group();
    group.add(box(42, 36, 24, new THREE.MeshStandardMaterial({ color: 0x9d927f, roughness: 0.92 }), 72, 18, 12));
    for (let floor = 1; floor < 7; floor += 1) group.add(box(39, 0.18, 1.2, glass, 72, -0.1, floor * 3.2));
    return group;
  }

  function applyDecade() {
    if (!temporaryArch) return;
    temporaryArch.visible = activeDecade < 1890;
    permanentArch.visible = activeDecade >= 1890;
    statues.visible = activeDecade >= 1910;
    trafficRoad.visible = activeDecade < 1960;
    pedestrianPlaza.visible = activeDecade >= 1960;
    modernContext.visible = activeDecade >= 1960;
    restorationLights.visible = activeDecade >= 2000;
    fountain.position.y = activeDecade >= 2010 ? 12 : activeDecade >= 1970 ? 4 : 0;
    fountain.position.z = activeDecade >= 1970 && activeDecade < 2000 ? -0.55 : 0;
    marble.color.setHex(activeDecade >= 2000 ? 0xeee9dd : activeDecade >= 1960 ? 0xd1c8b4 : 0xe4ddcc);
    map?.triggerRepaint();
  }

  return {
    id: 'washington-square-arch-3d',
    type: 'custom',
    renderingMode: '3d',
    setDecade(decade: number) {
      activeDecade = decade;
      applyDecade();
    },
    onAdd(mapInstance: any, gl: WebGLRenderingContext) {
      map = mapInstance;
      camera = new THREE.Camera();
      scene = new THREE.Scene();
      const site = new THREE.Group();
      site.rotation.z = siteHeading;
      site.add(createContext());
      temporaryArch = createTemporaryArch();
      permanentArch = createPermanentArch();
      statues = createStatues();
      trafficRoad = createRoad();
      pedestrianPlaza = createPlaza();
      fountain = createFountain();
      modernContext = createModernContext();
      restorationLights = new THREE.Group();
      for (const x of [-15, 15]) {
        const lamp = new THREE.PointLight(0xffdca0, 35, 42, 1.5);
        lamp.position.set(x, -13, 5);
        restorationLights.add(lamp);
      }
      site.add(trafficRoad, pedestrianPlaza, fountain, modernContext, temporaryArch, permanentArch, statues, restorationLights);
      scene.add(site);
      scene.add(new THREE.HemisphereLight(0xfff5df, 0x4e5a4a, 2.4));
      const sun = new THREE.DirectionalLight(0xfff1d3, 4.8);
      sun.position.set(-70, -90, 140);
      sun.castShadow = true;
      scene.add(sun);
      applyDecade();
      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    },
    render(_gl: WebGLRenderingContext, renderInput: any) {
      const projectionMatrix = renderInput?.defaultProjectionData?.mainMatrix ?? renderInput;
      const mapMatrix = new THREE.Matrix4().fromArray(projectionMatrix);
      const transform = new THREE.Matrix4()
        .makeTranslation(mercator.x, mercator.y, mercator.z)
        .scale(new THREE.Vector3(scale, -scale, scale));
      camera.projectionMatrix = mapMatrix.multiply(transform);
      renderer.resetState();
      renderer.render(scene, camera);
      map.triggerRepaint();
    },
  } as any;
}
