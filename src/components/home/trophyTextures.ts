import * as THREE from 'three'

/**
 * Geometría tubular cónica a lo largo de una curva 3D para astas afiladas de ciervo.
 */
export function createTaperedTubeGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments = 16
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  const vertex = new THREE.Vector3()
  const normal = new THREE.Vector3()

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments
    const p = curve.getPointAt(u)
    const N = frames.normals[i]
    const B = frames.binormals[i]

    const taper = Math.pow(1 - u, 0.78)
    const radius = radiusEnd + (radiusStart - radiusEnd) * taper

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2
      const sin = Math.sin(v)
      const cos = -Math.cos(v)

      normal.x = cos * N.x + sin * B.x
      normal.y = cos * N.y + sin * B.y
      normal.z = cos * N.z + sin * B.z
      normal.normalize()

      vertex.x = p.x + radius * normal.x
      vertex.y = p.y + radius * normal.y
      vertex.z = p.z + radius * normal.z

      positions.push(vertex.x, vertex.y, vertex.z)
      uvs.push(u, j / radialSegments)
    }
  }

  for (let j = 1; j <= tubularSegments; j++) {
    for (let i = 1; i <= radialSegments; i++) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1)
      const b = (radialSegments + 1) * j + (i - 1)
      const c = (radialSegments + 1) * j + i
      const d = (radialSegments + 1) * (j - 1) + i

      indices.push(a, b, d)
      indices.push(b, c, d)
    }
  }

  // Remate cónico cerrado en la punta
  const tipPoint = curve.getPointAt(1)
  const tipIndex = positions.length / 3
  positions.push(tipPoint.x, tipPoint.y, tipPoint.z)
  uvs.push(1, 0.5)

  const lastRingStart = tubularSegments * (radialSegments + 1)
  for (let i = 0; i < radialSegments; i++) {
    indices.push(lastRingStart + i, tipIndex, lastRingStart + i + 1)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export interface TurnedSilverTextures {
  bumpMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
  dispose: () => void
}

/**
 * Texturas procedurales de alta resolución (1024x1024) que simulan metal torneado
 * en torno CNC con micro-estrías horizontales nítidas para base y cuello.
 */
export function createTurnedSilverTextures(
  maxAnisotropy = 4,
): TurnedSilverTextures {
  const size = 1024

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bumpCtx = bumpCanvas.getContext('2d')!

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const roughCtx = roughCanvas.getContext('2d')!

  // Generador determinista rápido para micro-estrías nítidas sin ruido borroso
  const hash = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
    return x - Math.floor(x)
  }

  for (let y = 0; y < size; y++) {
    const fineWave = Math.sin(y * 0.72) * 0.5 + 0.5
    const mediumBand = Math.sin(y * 0.14 + 0.8) * 0.5 + 0.5
    const jitter = hash(y)

    const bumpVal = Math.round(
      96 + fineWave * 64 + mediumBand * 38 + (jitter - 0.5) * 44,
    )
    const clampedBump = Math.max(0, Math.min(255, bumpVal))
    bumpCtx.fillStyle = `rgb(${clampedBump},${clampedBump},${clampedBump})`
    bumpCtx.fillRect(0, y, size, 1)

    // Canal verde multiplicador de roughness (rango ~0.62 - 0.96)
    const roughVal = Math.round(
      158 + (1 - fineWave) * 48 + mediumBand * 22 + (jitter - 0.5) * 26,
    )
    const clampedRough = Math.max(120, Math.min(255, roughVal))
    roughCtx.fillStyle = `rgb(${clampedRough},${clampedRough},${clampedRough})`
    roughCtx.fillRect(0, y, size, 1)
  }

  // Micro-líneas especulares finas alrededor del perímetro
  for (let i = 0; i < 420; i++) {
    const y = Math.floor(hash(i + 1000) * size)
    const x = Math.floor(hash(i + 2000) * size)
    const len = 48 + Math.floor(hash(i + 3000) * 240)
    const bright = hash(i + 4000) > 0.5
    bumpCtx.fillStyle = bright
      ? 'rgba(255,255,255,0.22)'
      : 'rgba(20,20,20,0.22)'
    bumpCtx.fillRect(x, y, len, 1)
    if (x + len > size) {
      bumpCtx.fillRect(0, y, (x + len) % size, 1)
    }

    roughCtx.fillStyle = bright
      ? 'rgba(135,135,135,0.3)'
      : 'rgba(240,240,240,0.25)'
    roughCtx.fillRect(x, y, len, 1)
    if (x + len > size) {
      roughCtx.fillRect(0, y, (x + len) % size, 1)
    }
  }

  const configureTexture = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(2, 2)
    tex.anisotropy = maxAnisotropy
    tex.colorSpace = THREE.NoColorSpace
    tex.needsUpdate = true
    return tex
  }

  const bumpMap = configureTexture(bumpCanvas)
  const roughnessMap = configureTexture(roughCanvas)

  return {
    bumpMap,
    roughnessMap,
    dispose: () => {
      bumpMap.dispose()
      roughnessMap.dispose()
    },
  }
}

export interface StudioEnvironment {
  texture: THREE.Texture
  dispose: () => void
}

/**
 * Entorno fotográfico de estudio con tiras softbox de alto contraste (sigma = 0)
 * para lograr reflejos metálicos nítidos y profesionales sobre cromo y plata torneada.
 */
export function createStudioStripEnvironment(
  renderer: THREE.WebGLRenderer,
): StudioEnvironment {
  const studioScene = new THREE.Scene()
  studioScene.background = new THREE.Color('#050203')

  const disposables: Array<{ dispose: () => void }> = []

  const addLightStrip = (
    width: number,
    height: number,
    pos: [number, number, number],
    colorHex: string,
    intensity: number,
  ) => {
    const geo = new THREE.PlaneGeometry(width, height)
    const color = new THREE.Color(colorHex).multiplyScalar(intensity)
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(pos[0], pos[1], pos[2])
    mesh.lookAt(0, 0, 0)
    studioScene.add(mesh)
    disposables.push(geo, mat)
  }

  // 6 softboxes principales de estudio (blanco neutro, crema cálido y borde borgoña)
  addLightStrip(2.4, 14, [-8.5, 1.5, 5.5], '#ffffff', 3.4)
  addLightStrip(2.2, 14, [8.5, 1.2, 5.5], '#f5ebe0', 2.8)
  addLightStrip(1.1, 12, [-3.4, 2.2, 9.2], '#ffffff', 2.9)
  addLightStrip(1.2, 10, [4.2, -0.6, 8.8], '#f5ebe0', 2.2)
  addLightStrip(10, 3.2, [0, 10.2, 1.5], '#ffffff', 3.2)
  addLightStrip(9.5, 5.5, [0, 0.8, -9.2], '#8f1418', 3.4)

  // Bandas oscuras de recorte para acentuar el contraste en siluetas torneadas
  addLightStrip(3.2, 14, [-5.8, 0.5, 7.6], '#030102', 1.0)
  addLightStrip(3.2, 14, [6.0, 0.5, 7.4], '#030102', 1.0)

  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  pmremGenerator.compileEquirectangularShader()
  const envTarget = pmremGenerator.fromScene(studioScene, 0)

  disposables.forEach((d) => d.dispose())
  pmremGenerator.dispose()

  return {
    texture: envTarget.texture,
    dispose: () => {
      envTarget.dispose()
    },
  }
}
