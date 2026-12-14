import * as THREE from 'three'
import {
  createTaperedTubeGeometry,
  createTurnedSilverTextures,
} from './trophyTextures'

export interface DeerTrophyRig {
  trophyGroup: THREE.Group
  orbital1: THREE.Mesh
  orbital2: THREE.Mesh
  crimsonGlowMat: THREE.MeshStandardMaterial
  centralCrystalMat: THREE.MeshPhysicalMaterial
  ringCreamMat: THREE.MeshStandardMaterial
  ringRedMat: THREE.MeshStandardMaterial
  dispose: () => void
}

export function buildDeerTrophy(maxAnisotropy = 4): DeerTrophyRig {
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const turned = createTurnedSilverTextures(maxAnisotropy)

  // =========================================================================
  // 1. MATERIALES PBR (PLATA ESPEJO + PLATA TORNEADA CNC + CRISTAL TALLADO)
  // =========================================================================
  const silverChromeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f2ede9'),
    metalness: 1.0,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 0.25,
    iridescenceIOR: 1.35,
    envMapIntensity: 2.6,
  })

  const turnedSilverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eae4de'),
    metalness: 0.98,
    roughness: 0.24,
    roughnessMap: turned.roughnessMap,
    bumpMap: turned.bumpMap,
    bumpScale: 0.0035,
    anisotropy: 0.85,
    anisotropyRotation: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.14,
    envMapIntensity: 2.0,
  })

  const brushedSilverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfd8d2'),
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
    envMapIntensity: 2.2,
  })

  const crystalBowlMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f7f3ef'),
    metalness: 0.22,
    roughness: 0.04,
    transmission: 0.8,
    ior: 1.75,
    thickness: 1.4,
    attenuationColor: new THREE.Color('#741415'),
    attenuationDistance: 2.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.65,
    iridescenceIOR: 1.45,
    envMapIntensity: 2.5,
  })

  const centralCrystalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c41c24'),
    emissive: new THREE.Color('#8f1116'),
    emissiveIntensity: 0.35,
    metalness: 0.12,
    roughness: 0.04,
    transmission: 0.82,
    ior: 2.05,
    thickness: 1.8,
    attenuationColor: new THREE.Color('#520709'),
    attenuationDistance: 1.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.55,
    flatShading: true,
    envMapIntensity: 2.8,
  })

  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#741415'),
    emissive: new THREE.Color('#d91e22'),
    emissiveIntensity: 0.45,
    metalness: 0.5,
    roughness: 0.15,
  })

  const ringCreamMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f5f0eb'),
    emissive: new THREE.Color('#e1d9d4'),
    emissiveIntensity: 0.35,
    metalness: 0.95,
    roughness: 0.08,
    transparent: true,
    opacity: 0,
  })

  const ringRedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b81d20'),
    emissive: new THREE.Color('#d91e22'),
    emissiveIntensity: 0.9,
    metalness: 0.65,
    roughness: 0.15,
    transparent: true,
    opacity: 0,
  })

  materials.push(
    silverChromeMat,
    brushedSilverMat,
    crystalBowlMat,
    centralCrystalMat,
    crimsonGlowMat,
    ringCreamMat,
    ringRedMat
  )

  const trophyGroup = new THREE.Group()

  // =========================================================================
  // 2. CAMPANA BASE METÁLICA TORNEADA (MINIMALISTA CON BISEL NÍTIDO)
  // =========================================================================
  const bellBasePoints = [
    new THREE.Vector2(0.01, -2.26),
    new THREE.Vector2(1.36, -2.26),
    new THREE.Vector2(1.38, -2.21),
    new THREE.Vector2(1.30, -2.14),
    new THREE.Vector2(1.12, -1.96),
    new THREE.Vector2(0.92, -1.64),
    new THREE.Vector2(0.79, -1.28),
    new THREE.Vector2(0.73, -0.95),
    new THREE.Vector2(0.01, -0.95),
  ]
  const bellBaseGeo = new THREE.LatheGeometry(bellBasePoints, 96)
  trophyGroup.add(new THREE.Mesh(bellBaseGeo, turnedSilverMat))
  geometries.push(bellBaseGeo)

  const footBevelRingGeo = new THREE.TorusGeometry(1.34, 0.022, 16, 80)
  const footBevelRing = new THREE.Mesh(footBevelRingGeo, silverChromeMat)
  footBevelRing.rotation.x = Math.PI / 2
  footBevelRing.position.y = -2.17
  trophyGroup.add(footBevelRing)
  geometries.push(footBevelRingGeo)

  const baseTopCollarGeo = new THREE.TorusGeometry(0.735, 0.022, 16, 72)
  const baseTopCollar = new THREE.Mesh(baseTopCollarGeo, silverChromeMat)
  baseTopCollar.rotation.x = Math.PI / 2
  baseTopCollar.position.y = -0.95
  trophyGroup.add(baseTopCollar)
  geometries.push(baseTopCollarGeo)

  // =========================================================================
  // 3. GRAN CRISTAL FACETADO CENTRAL EN EL TALLO (y = -0.92 a -0.24)
  // =========================================================================
  const crystalPoints = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.56, -0.9),
    new THREE.Vector2(0.86, -0.7),
    new THREE.Vector2(0.88, -0.56),
    new THREE.Vector2(0.84, -0.42),
    new THREE.Vector2(0.54, -0.24),
    new THREE.Vector2(0.01, -0.22),
  ]
  const crystalGeo = new THREE.LatheGeometry(crystalPoints, 10)
  const centralCrystal = new THREE.Mesh(crystalGeo, centralCrystalMat)
  trophyGroup.add(centralCrystal)
  geometries.push(crystalGeo)

  // Núcleo emisivo interno dentro del cristal central
  const crystalCoreGeo = new THREE.SphereGeometry(0.34, 24, 24)
  const crystalCore = new THREE.Mesh(crystalCoreGeo, crimsonGlowMat)
  crystalCore.position.y = -0.58
  crystalCore.scale.set(1.2, 0.72, 1.2)
  trophyGroup.add(crystalCore)
  geometries.push(crystalCoreGeo)

  // =========================================================================
  // 4. CUELLO METÁLICO TORNEADO Y ESCULPIDO (y = -0.24 a +0.38)
  // =========================================================================
  const neckPoints = [
    new THREE.Vector2(0.01, -0.25),
    new THREE.Vector2(0.54, -0.24),
    new THREE.Vector2(0.43, -0.15),
    new THREE.Vector2(0.34, 0.0),
    new THREE.Vector2(0.44, 0.14),
    new THREE.Vector2(0.39, 0.24),
    new THREE.Vector2(0.62, 0.38),
    new THREE.Vector2(0.01, 0.38),
  ]
  const neckGeo = new THREE.LatheGeometry(neckPoints, 84)
  trophyGroup.add(new THREE.Mesh(neckGeo, turnedSilverMat))
  geometries.push(neckGeo)

  const neckLowerCollarGeo = new THREE.TorusGeometry(0.51, 0.022, 16, 64)
  const neckLowerCollar = new THREE.Mesh(neckLowerCollarGeo, silverChromeMat)
  neckLowerCollar.rotation.x = Math.PI / 2
  neckLowerCollar.position.y = -0.22
  trophyGroup.add(neckLowerCollar)
  geometries.push(neckLowerCollarGeo)

  const neckRingGeo = new THREE.TorusGeometry(0.44, 0.028, 16, 64)
  const neckRing = new THREE.Mesh(neckRingGeo, silverChromeMat)
  neckRing.rotation.x = Math.PI / 2
  neckRing.position.y = 0.14
  trophyGroup.add(neckRing)
  geometries.push(neckRingGeo)

  const neckUpperCollarGeo = new THREE.TorusGeometry(0.6, 0.024, 16, 64)
  const neckUpperCollar = new THREE.Mesh(neckUpperCollarGeo, silverChromeMat)
  neckUpperCollar.rotation.x = Math.PI / 2
  neckUpperCollar.position.y = 0.36
  trophyGroup.add(neckUpperCollar)
  geometries.push(neckUpperCollarGeo)

  // =========================================================================
  // 5. CÁLIZ ANCHO TIPO WORLDS EN CRISTAL + ARCOS OJIVALES PLATEADOS (y = 0.36..2.02)
  // =========================================================================
  const bowlPoints = [
    new THREE.Vector2(0.01, 0.36),
    new THREE.Vector2(0.58, 0.36),
    new THREE.Vector2(0.92, 0.64),
    new THREE.Vector2(1.16, 1.12),
    new THREE.Vector2(1.28, 1.66),
    new THREE.Vector2(1.31, 1.84),
    new THREE.Vector2(1.2, 1.86),
    new THREE.Vector2(1.1, 1.58),
    new THREE.Vector2(0.9, 1.0),
    new THREE.Vector2(0.6, 0.56),
    new THREE.Vector2(0.24, 0.44),
    new THREE.Vector2(0.01, 0.42),
  ]
  const bowlGeo = new THREE.LatheGeometry(bowlPoints, 96)
  trophyGroup.add(new THREE.Mesh(bowlGeo, crystalBowlMat))
  geometries.push(bowlGeo)

  // Aros horizontales metálicos rodeando el cáliz (referencia visual de Worlds)
  for (const [ry, rr, tube] of [
    [0.74, 0.99, 0.03],
    [1.24, 1.2, 0.024],
    [1.84, 1.26, 0.038],
  ]) {
    const hoopGeo = new THREE.TorusGeometry(rr, tube, 20, 96)
    const hoop = new THREE.Mesh(
      hoopGeo,
      ry > 1.8 || ry < 0.8 ? silverChromeMat : brushedSilverMat
    )
    hoop.rotation.x = Math.PI / 2
    hoop.position.y = ry
    trophyGroup.add(hoop)
    geometries.push(hoopGeo)
  }

  // 6 Arcos/Costillas ojivales simétricas en plata espejo con puntas y gemas superiores
  const spireTipGeo = new THREE.ConeGeometry(0.068, 0.24, 4)
  const spireGemGeo = new THREE.OctahedronGeometry(0.078, 0)
  const crownGemGeo = new THREE.OctahedronGeometry(0.145, 0)
  const crownBezelGeo = new THREE.TorusGeometry(0.17, 0.024, 14, 36)
  const crownInnerGlowGeo = new THREE.SphereGeometry(0.36, 24, 24)
  geometries.push(spireTipGeo, spireGemGeo, crownGemGeo, crownBezelGeo, crownInnerGlowGeo)

  // Resplandor rubí sutil en la parte alta interior del cáliz
  const crownInnerGlow = new THREE.Mesh(crownInnerGlowGeo, crimsonGlowMat)
  crownInnerGlow.position.y = 1.48
  crownInnerGlow.scale.set(1.05, 0.35, 1.05)
  trophyGroup.add(crownInnerGlow)

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6 + Math.PI / 6

    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * 0.58, 0.36, Math.sin(angle) * 0.58),
      new THREE.Vector3(Math.cos(angle) * 0.98, 0.68, Math.sin(angle) * 0.98),
      new THREE.Vector3(Math.cos(angle) * 1.24, 1.2, Math.sin(angle) * 1.24),
      new THREE.Vector3(Math.cos(angle) * 1.32, 1.84, Math.sin(angle) * 1.32),
    ])
    const ribGeo = createTaperedTubeGeometry(ribCurve, 26, 0.056, 0.038, 12)
    trophyGroup.add(new THREE.Mesh(ribGeo, silverChromeMat))
    geometries.push(ribGeo)

    // Punta ojival sobresaliendo sobre el borde superior
    const spire = new THREE.Mesh(spireTipGeo, silverChromeMat)
    spire.position.set(Math.cos(angle) * 1.31, 1.94, Math.sin(angle) * 1.31)
    spire.rotation.y = -angle + Math.PI / 4
    trophyGroup.add(spire)

    // Gema roja alargada incrustada en lo alto de cada costilla
    const spireGem = new THREE.Mesh(spireGemGeo, centralCrystalMat)
    spireGem.position.set(Math.cos(angle) * 1.34, 1.62, Math.sin(angle) * 1.34)
    spireGem.scale.set(0.75, 1.55, 0.75)
    spireGem.rotation.y = -angle
    trophyGroup.add(spireGem)

    // Piedra roja principal facetada + engarce plateado en los 6 huecos superiores entre costillas
    const midAngle = angle + Math.PI / 6
    const medRadius = 1.27
    const medGroup = new THREE.Group()
    medGroup.position.set(
      Math.cos(midAngle) * medRadius,
      1.66,
      Math.sin(midAngle) * medRadius
    )
    medGroup.lookAt(
      Math.cos(midAngle) * (medRadius + 1),
      1.66,
      Math.sin(midAngle) * (medRadius + 1)
    )

    const bezel = new THREE.Mesh(crownBezelGeo, silverChromeMat)
    medGroup.add(bezel)

    const crownGem = new THREE.Mesh(crownGemGeo, centralCrystalMat)
    crownGem.scale.set(1.0, 1.15, 0.68)
    crownGem.position.z = 0.02
    medGroup.add(crownGem)

    trophyGroup.add(medGroup)
  }

  // =========================================================================
  // 6. ASAS LATERALES = CUERNOS DE CIERVO ANCLADOS AL ARO INFERIOR DEL CÁLIZ
  // =========================================================================
  const addAntlerHandle = (dir: 1 | -1) => {
    const antler = new THREE.Group()

    const mainBeam = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.99 * dir, 0.74, 0),
      new THREE.Vector3(1.42 * dir, 0.9, 0),
      new THREE.Vector3(1.82 * dir, 1.38, -0.02),
      new THREE.Vector3(1.96 * dir, 2.02, -0.04),
      new THREE.Vector3(1.74 * dir, 2.58, -0.01),
      new THREE.Vector3(1.44 * dir, 2.88, 0.04),
    ])
    const beamGeo = createTaperedTubeGeometry(mainBeam, 44, 0.072, 0.014, 16)
    antler.add(new THREE.Mesh(beamGeo, silverChromeMat))
    geometries.push(beamGeo)

    // Punta 1: Rama baja interior por fuera de la silueta del cáliz
    const browStart = mainBeam.getPoint(0.24)
    const browTine = new THREE.CatmullRomCurve3([
      browStart,
      new THREE.Vector3(1.62 * dir, 1.32, 0.08),
      new THREE.Vector3(1.54 * dir, 1.66, 0.12),
    ])
    const browGeo = createTaperedTubeGeometry(browTine, 24, 0.042, 0.01, 12)
    antler.add(new THREE.Mesh(browGeo, silverChromeMat))
    geometries.push(browGeo)

    // Punta 2: Rama media lateral afilada nacida directamente del tronco
    const midStart = mainBeam.getPoint(0.46)
    const midTine = new THREE.CatmullRomCurve3([
      midStart,
      new THREE.Vector3(2.18 * dir, 1.84, 0.05),
      new THREE.Vector3(2.3 * dir, 2.24, 0.1),
    ])
    const midGeo = createTaperedTubeGeometry(midTine, 24, 0.044, 0.01, 12)
    antler.add(new THREE.Mesh(midGeo, silverChromeMat))
    geometries.push(midGeo)

    // Punta 3: Horquilla superior hacia adentro nacida del tronco
    const upperStart = mainBeam.getPoint(0.72)
    const upperTine = new THREE.CatmullRomCurve3([
      upperStart,
      new THREE.Vector3(1.66 * dir, 2.52, 0.08),
      new THREE.Vector3(1.44 * dir, 2.66, 0.14),
    ])
    const upperGeo = createTaperedTubeGeometry(upperTine, 20, 0.036, 0.008, 12)
    antler.add(new THREE.Mesh(upperGeo, silverChromeMat))
    geometries.push(upperGeo)

    // Nudo metálico fundido al ras sobre el aro metálico inferior
    const jointGeo = new THREE.SphereGeometry(0.078, 16, 16)
    const joint = new THREE.Mesh(jointGeo, silverChromeMat)
    joint.position.set(1.01 * dir, 0.74, 0)
    joint.scale.set(0.75, 1.05, 1.05)
    antler.add(joint)
    geometries.push(jointGeo)

    trophyGroup.add(antler)
  }

  addAntlerHandle(1)
  addAntlerHandle(-1)

  // =========================================================================
  // 7. ANILLOS ORBITALES ULTRAFINOS
  // =========================================================================
  const orbital1Geo = new THREE.TorusGeometry(2.55, 0.012, 12, 96)
  const orbital1 = new THREE.Mesh(orbital1Geo, ringCreamMat)
  orbital1.rotation.set(1.15, 0.3, 0)
  geometries.push(orbital1Geo)

  const orbital2Geo = new THREE.TorusGeometry(2.92, 0.01, 12, 96)
  const orbital2 = new THREE.Mesh(orbital2Geo, ringRedMat)
  orbital2.rotation.set(-0.95, 0.5, 0.25)
  geometries.push(orbital2Geo)

  materials.push(turnedSilverMat)

  return {
    trophyGroup,
    orbital1,
    orbital2,
    crimsonGlowMat,
    centralCrystalMat,
    ringCreamMat,
    ringRedMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      turned.dispose()
    },
  }
}
