'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ArrowDown, ArrowRight, Calendar, GitFork, Radio } from 'lucide-react'
import { buildDeerTrophy } from './buildDeerTrophy'
import { createStudioStripEnvironment } from './trophyTextures'
import {
  ForestBackdropLayers,
  ForestForegroundLayers,
  type ForestIntroRefs,
} from './ForestIntroLayers'
import { MobileForestIntro } from './MobileForestIntro'

interface TrophyScrollHeroProps {
  torneoNombre: string | null
  partidasHoyCount: number
  hayEnVivo: boolean
  proximaPartida?: {
    id: string
    azulNombre: string
    rojoNombre: string
    horaAR: string
    fase: string
  } | null
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v))
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export function TrophyScrollHero({
  torneoNombre,
  partidasHoyCount,
  hayEnVivo,
  proximaPartida,
}: TrophyScrollHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const bgCrimsonRef = useRef<HTMLDivElement>(null)
  const bgSlashRef = useRef<HTMLDivElement>(null)
  const scrollHintRef = useRef<HTMLDivElement>(null)
  const skipBtnRef = useRef<HTMLButtonElement>(null)
  const callout1Ref = useRef<HTMLDivElement>(null)
  const callout2Ref = useRef<HTMLDivElement>(null)
  const finalHeroRef = useRef<HTMLDivElement>(null)
  const marqueeRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

  const farPinesRef = useRef<HTMLDivElement>(null)
  const mistRef = useRef<HTMLDivElement>(null)
  const stagCrestRef = useRef<HTMLDivElement>(null)
  const midLeftRef = useRef<HTMLDivElement>(null)
  const midRightRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const nearLeftRef = useRef<HTMLDivElement>(null)
  const nearRightRef = useRef<HTMLDivElement>(null)
  const frontMistRef = useRef<HTMLDivElement>(null)

  const forestRefs: ForestIntroRefs = {
    farPinesRef,
    mistRef,
    stagCrestRef,
    midLeftRef,
    midRightRef,
    captionRef,
    nearLeftRef,
    nearRightRef,
    frontMistRef,
  }

  const [webglUnsupported, setWebglUnsupported] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  // Solo activar la escena WebGL 3D de la copa en escritorio (>= 1024px)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!isDesktop) return
    const container = containerRef.current
    const host = canvasHostRef.current
    if (!container || !host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglUnsupported(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.22
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(0, 0.4, 8.2)

    const studioEnv = createStudioStripEnvironment(renderer)
    scene.environment = studioEnv.texture
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    // =========================================================================
    // RIG DE ILUMINACIÓN DE ESTUDIO + CÉNITAL PARA ASTAS Y GEMA
    // =========================================================================
    const ambientLight = new THREE.AmbientLight('#f5f0eb', 0.25)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight('#fff6ee', 2.4)
    keyLight.position.set(4.5, 6.5, 5.5)
    scene.add(keyLight)

    const topSpotLight = new THREE.SpotLight('#fff0e2', 26, 22, Math.PI / 4, 0.55)
    topSpotLight.position.set(0, 8.2, 2.4)
    scene.add(topSpotLight)

    const rimCreamLight = new THREE.PointLight('#f5f0eb', 5, 18)
    rimCreamLight.position.set(-4.5, 2.8, -2.5)
    scene.add(rimCreamLight)

    const crimsonBackLight = new THREE.PointLight('#d91e22', 0, 22)
    crimsonBackLight.position.set(0, -0.4, -3.4)
    scene.add(crimsonBackLight)

    const crimsonUnderLight = new THREE.PointLight('#9e1619', 0, 16)
    crimsonUnderLight.position.set(1.6, -2.8, 2.6)
    scene.add(crimsonUnderLight)

    const crystalLight = new THREE.PointLight('#ff2e36', 0, 10)
    crystalLight.position.set(0, -0.5, 2.1)
    scene.add(crystalLight)

    const crownRubyLight = new THREE.PointLight('#ff2e36', 0, 9)
    crownRubyLight.position.set(0, 1.65, 2.2)
    scene.add(crownRubyLight)

    // =========================================================================
    // TROFEO ESCULPIDO "COPA DEL CIERVO" (CRISTAL + METALIZADO)
    // =========================================================================
    const trophyRig = buildDeerTrophy(maxAnisotropy)
    scene.add(trophyRig.trophyGroup)
    scene.add(trophyRig.orbital1)
    scene.add(trophyRig.orbital2)

    // Partículas 3D (brasas crema y carmesí)
    const particleCount = 190
    const particlePositions = new Float32Array(particleCount * 3)
    const particleColors = new Float32Array(particleCount * 3)
    const creamColor = new THREE.Color('#f5f0eb')
    const redColor = new THREE.Color('#d9262a')

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.6 + Math.random() * 3.6
      const theta = Math.random() * Math.PI * 2
      particlePositions[i * 3] = Math.cos(theta) * radius
      particlePositions[i * 3 + 1] = (Math.random() - 0.45) * 5.6
      particlePositions[i * 3 + 2] = Math.sin(theta) * radius - 0.5

      const c = Math.random() > 0.35 ? creamColor : redColor
      particleColors[i * 3] = c.r
      particleColors[i * 3 + 1] = c.g
      particleColors[i * 3 + 2] = c.b
    }

    const particlesGeo = new THREE.BufferGeometry()
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))

    const particlesMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat)
    scene.add(particlesMesh)

    // =========================================================================
    // RESIZE & SCROLL + PUNTERO
    // =========================================================================
    const resize = () => {
      const rect = host.getBoundingClientRect()
      const w = Math.max(1, rect.width)
      const h = Math.max(1, rect.height)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    resize()
    window.addEventListener('resize', resize)

    let targetScroll = 0
    let currentScroll = 0
    let targetMouseX = 0
    let targetMouseY = 0
    let currentMouseX = 0
    let currentMouseY = 0

    const updateScrollTarget = () => {
      const rect = container.getBoundingClientRect()
      const scrollable = Math.max(1, rect.height - window.innerHeight)
      targetScroll = clamp01(-rect.top / scrollable)
    }

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1
    }

    updateScrollTarget()
    window.addEventListener('scroll', updateScrollTarget, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // =========================================================================
    // BUCLE 60FPS ACOPLADO AL SCROLL
    // =========================================================================
    let animId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      const elapsed = clock.getElapsedTime()

      currentScroll += (targetScroll - currentScroll) * 0.085
      currentMouseX += (targetMouseX - currentMouseX) * 0.06
      currentMouseY += (targetMouseY - currentMouseY) * 0.06

      const p = currentScroll
      const isDesktop = window.innerWidth >= 1024

      // Acto I: Pantalla inicial del Bosque del Ciervo (p = 0.00 -> 0.36)
      const forestPush = smoothstep(0.0, 0.36, p)
      const forestOut = 1 - smoothstep(0.18, 0.35, p)
      const nearOut = 1 - smoothstep(0.16, 0.32, p)

      if (farPinesRef.current) {
        farPinesRef.current.style.opacity = String(forestOut * 0.96)
        farPinesRef.current.style.transform = `translate3d(0, 0, 0) scale(${(1 + forestPush * 0.32).toFixed(3)})`
      }

      if (midLeftRef.current) {
        midLeftRef.current.style.opacity = String(forestOut)
        midLeftRef.current.style.transform = `translate3d(${(-forestPush * 36).toFixed(2)}%, 0, 0) scale(${(1 + forestPush * 0.65).toFixed(3)})`
      }

      if (midRightRef.current) {
        midRightRef.current.style.opacity = String(forestOut)
        midRightRef.current.style.transform = `translate3d(${(forestPush * 36).toFixed(2)}%, 0, 0) scale(${(1 + forestPush * 0.65).toFixed(3)})`
      }

      if (nearLeftRef.current) {
        nearLeftRef.current.style.opacity = String(nearOut)
        nearLeftRef.current.style.transform = `translate3d(${(-forestPush * 65).toFixed(2)}%, 0, 0) scale(${(1 + forestPush * 1.05).toFixed(3)})`
      }

      if (nearRightRef.current) {
        nearRightRef.current.style.opacity = String(nearOut)
        nearRightRef.current.style.transform = `translate3d(${(forestPush * 65).toFixed(2)}%, 0, 0) scale(${(1 + forestPush * 1.05).toFixed(3)})`
      }

      if (mistRef.current) {
        mistRef.current.style.opacity = String(1 - smoothstep(0.22, 0.4, p))
      }

      if (frontMistRef.current) {
        frontMistRef.current.style.opacity = String((1 - smoothstep(0.2, 0.38, p)) * 0.88)
        frontMistRef.current.style.transform = `translate3d(0, ${(forestPush * 28).toFixed(2)}%, 0) scale(${(1 + forestPush * 0.22).toFixed(3)})`
      }

      if (stagCrestRef.current) {
        const stagOut = 1 - smoothstep(0.08, 0.24, p)
        stagCrestRef.current.style.opacity = String(stagOut * 0.72)
        stagCrestRef.current.style.transform = `translate3d(0, ${(-forestPush * 24).toFixed(1)}px, 0) scale(${(1 + forestPush * 0.38).toFixed(3)})`
      }

      if (captionRef.current) {
        const capOut = 1 - smoothstep(0.02, 0.14, p)
        captionRef.current.style.opacity = String(capOut)
        captionRef.current.style.transform = `translate3d(0, ${(-forestPush * 28).toFixed(1)}px, 0)`
      }

      // Acto II y III: Aparición de la Copa del Ciervo y revelación hero final
      const emerge = smoothstep(0.12, 0.48, p)
      const settle = smoothstep(0.7, 0.96, p)
      const canvasReveal = smoothstep(0.1, 0.24, p)

      host.style.opacity = String(canvasReveal)

      const targetX = isDesktop ? settle * 1.58 : 0
      const targetY =
        -4.1 + emerge * 4.15 + Math.sin(elapsed * 1.3) * 0.06 * emerge + settle * 0.05
      const baseScale = isDesktop ? 0.52 : 0.44
      const growScale = isDesktop ? 0.36 : 0.28
      const scaleVal = baseScale + emerge * growScale - settle * 0.05

      trophyRig.trophyGroup.position.set(targetX, targetY, 0)
      trophyRig.trophyGroup.scale.setScalar(scaleVal)

      // Giro gobernado por el scroll + inclinación reactiva al cursor + giro continuo final
      trophyRig.trophyGroup.rotation.y =
        p * Math.PI * 2.5 + currentMouseX * 0.42 + elapsed * 0.35 * settle
      trophyRig.trophyGroup.rotation.x = 0.12 - emerge * 0.07 + currentMouseY * 0.12
      trophyRig.trophyGroup.rotation.z = -currentMouseX * 0.05

      // Cámara con dolly-in cinematográfico
      camera.position.z = 8.9 - smoothstep(0.14, 0.74, p) * 0.9 + settle * 0.5
      camera.position.x = currentMouseX * 0.18
      camera.position.y = 0.35 - currentMouseY * 0.12

      // Iluminación y colores PDE cobrando vida a través del cristal
      const colorLife = smoothstep(0.14, 0.68, p)
      ambientLight.intensity = 0.25 + colorLife * 0.6
      crimsonBackLight.intensity = colorLife * 30
      crimsonUnderLight.intensity = colorLife * 14
      crystalLight.intensity = 1.5 + colorLife * 14
      crystalLight.position.set(targetX, targetY - 0.55, 2.1)
      crownRubyLight.intensity = 1.2 + colorLife * 10
      crownRubyLight.position.set(targetX, targetY + 1.55, 2.2)
      trophyRig.crimsonGlowMat.emissiveIntensity = 0.3 + colorLife * 1.6
      trophyRig.centralCrystalMat.emissiveIntensity = 0.25 + colorLife * 1.15

      const ringAlpha = smoothstep(0.24, 0.56, p)
      trophyRig.ringCreamMat.opacity = ringAlpha * 0.55
      trophyRig.ringRedMat.opacity = ringAlpha * 0.75
      trophyRig.orbital1.position.set(targetX, targetY + 0.15, 0)
      trophyRig.orbital2.position.set(targetX, targetY + 0.15, 0)
      trophyRig.orbital1.scale.setScalar(0.62 + ringAlpha * 0.4)
      trophyRig.orbital2.scale.setScalar(0.62 + ringAlpha * 0.42)
      trophyRig.orbital1.rotation.z = p * 3.2 + elapsed * 0.22
      trophyRig.orbital2.rotation.z = -p * 2.4 - elapsed * 0.18

      // Partículas
      particlesMat.opacity = smoothstep(0.14, 0.5, p) * 0.85
      particlesMesh.rotation.y = p * 1.6 + elapsed * 0.07
      particlesMesh.position.x = targetX * 0.4

      // Capas DOM sincronizadas
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`
      }

      if (bgCrimsonRef.current) {
        bgCrimsonRef.current.style.opacity = String(smoothstep(0.1, 0.76, p))
      }

      if (bgSlashRef.current) {
        bgSlashRef.current.style.opacity = String(smoothstep(0.28, 0.74, p))
      }

      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(1 - smoothstep(0.01, 0.09, p))
      }

      if (skipBtnRef.current) {
        const skipOpacity = 1 - smoothstep(0.72, 0.85, p)
        skipBtnRef.current.style.opacity = String(skipOpacity)
        skipBtnRef.current.style.pointerEvents = skipOpacity > 0.1 ? 'auto' : 'none'
      }

      if (callout1Ref.current) {
        const in1 = smoothstep(0.3, 0.4, p)
        const out1 = 1 - smoothstep(0.48, 0.57, p)
        callout1Ref.current.style.opacity = String(in1 * out1)
        callout1Ref.current.style.transform = `translateY(${(1 - in1) * 24}px)`
      }

      if (callout2Ref.current) {
        const in2 = smoothstep(0.52, 0.61, p)
        const out2 = 1 - smoothstep(0.68, 0.76, p)
        callout2Ref.current.style.opacity = String(in2 * out2)
        callout2Ref.current.style.transform = `translateY(${(1 - in2) * 24}px)`
      }

      if (finalHeroRef.current) {
        const inFinal = smoothstep(0.74, 0.92, p)
        finalHeroRef.current.style.opacity = String(inFinal)
        finalHeroRef.current.style.transform = `translateY(${(1 - inFinal) * 28}px)`
        finalHeroRef.current.style.pointerEvents = inFinal > 0.35 ? 'auto' : 'none'
      }

      if (marqueeRef.current) {
        const inMarquee = smoothstep(0.78, 0.95, p)
        marqueeRef.current.style.opacity = String(inMarquee)
        marqueeRef.current.style.transform = `translateY(${(1 - inMarquee) * 100}%)`
      }

      renderer.render(scene, camera)
      animId = window.requestAnimationFrame(animate)
    }

    animId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', updateScrollTarget)
      window.removeEventListener('mousemove', handleMouseMove)

      trophyRig.dispose()
      particlesGeo.dispose()
      particlesMat.dispose()
      studioEnv.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [isDesktop])

  const handleSkipIntro = () => {
    const el = containerRef.current
    if (!el) return
    const targetTop = el.offsetTop + el.offsetHeight - window.innerHeight
    window.scrollTo({ top: targetTop, behavior: 'smooth' })
  }

  const marqueeItems = [
    'PUNILLA DEERS ESPORTS',
    'OCTAVOS DE FINAL BO1',
    '32 EQUIPOS',
    'LA COPA DEL CIERVO',
    'STREAM EN VIVO',
    'RANKING MVP OFICIAL',
  ]

  return (
    <>
      {/* ANIMACIÓN LIGERA DE APERTURA (4s) EN BOSQUE PARA CELULARES Y TABLETS */}
      <MobileForestIntro />

      {/* VERSIÓN LIGERA PARA CELULARES Y TABLETS (< 1024px) — SIN WEBGL 3D */}
      <section className="lg:hidden relative min-h-[92vh] bg-[#050203] flex flex-col justify-between overflow-hidden pt-20">
        {/* Fondo atmosférico liviano */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 65% at 50% 28%, rgba(124,18,22,0.55) 0%, rgba(56,8,10,0.3) 48%, rgba(5,2,3,0.98) 85%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-pde opacity-45"
        />
        <img
          src="/images/ciervo-crest.png"
          alt=""
          draggable={false}
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-20 w-60 h-60 object-contain opacity-[0.14] select-none"
        />

        <div className="relative z-10 flex-1 flex flex-col justify-center px-5 py-10 space-y-5 max-w-xl mx-auto w-full">
          <div className="inline-flex self-start items-center gap-2 px-3 py-1.5 bg-brand-surface-alt/90 border border-brand-cream/40 clip-slash-sm text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-bright">
            {hayEnVivo ? (
              <>
                <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                <span>TRANSMISIÓN EN VIVO AHORA</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-brand-cream-bright animate-pulse" />
                <span>{torneoNombre ? torneoNombre : 'TEMPORADA OFICIAL // PDE'}</span>
              </>
            )}
          </div>

          <div className="space-y-2.5">
            <img
              src="/images/pde-wordmark.svg"
              alt="PDE — Punilla Deers Esports"
              draggable={false}
              className="w-[230px] sm:w-[300px] max-w-full h-auto select-none drop-shadow-[0_10px_28px_rgba(0,0,0,0.6)]"
            />
            <h1 className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.34em] text-brand-cream/90">
              PUNILLA DEERS ESPORTS // TORNEO OFICIAL
            </h1>
          </div>

          <p className="text-brand-cream text-sm leading-relaxed font-medium bg-brand-obsidian/55 backdrop-blur-sm p-3.5 border-l-2 border-brand-cream">
            Eliminación directa al mejor de una partida. Explorá las llaves, horarios
            oficiales, perfiles de jugadores y el ranking MVP en vivo.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <Link
              href="/calendario?vista=bracket"
              className="group bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs px-6 py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2.5 shadow-xl"
            >
              <GitFork className="w-4 h-4" />
              <span>Explorar Bracket</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/calendario"
              className="bg-brand-surface-alt/90 hover:bg-brand-surface text-brand-cream-bright border border-brand-cream/50 font-bold uppercase tracking-widest text-xs px-6 py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 text-brand-cream" />
              <span>
                {partidasHoyCount > 0
                  ? `Partidas Hoy (${partidasHoyCount})`
                  : 'Ver Calendario'}
              </span>
            </Link>
          </div>

          {proximaPartida && (
            <div className="pt-1 text-[11px] font-mono uppercase tracking-wider text-brand-cream-bright">
              <Link href={`/partida/${proximaPartida.id}`} className="hover:underline">
                PRÓXIMA: {proximaPartida.azulNombre} vs {proximaPartida.rojoNombre} ·{' '}
                {proximaPartida.horaAR} HS ({proximaPartida.fase})
              </Link>
            </div>
          )}
        </div>

        {/* Cinta marquee inferior */}
        <div className="relative z-10 w-full bg-brand-cream text-brand-bg border-y border-brand-cream-bright py-2 overflow-hidden select-none">
          <div className="animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {marqueeItems.map((item, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="font-display text-base sm:text-lg tracking-wider uppercase mx-4 inline-flex items-center gap-4"
                  >
                    <span>{item}</span>
                    <span className="text-brand-surface-alt text-xs">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERSIÓN COMPLETA 3D SCROLLYTELLING SOLO PARA PC (>= 1024px) */}
      <div ref={containerRef} className="hidden lg:block relative h-[380vh] bg-[#050203]">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        {/* 1. FONDO NEGRO PURO INICIAL -> TRANSICIÓN PROGRESIVA AL ROJO OFICIAL #741415 */}
        <div
          ref={bgCrimsonRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 bg-gradient-to-b from-brand-bg via-brand-surface to-brand-obsidian pointer-events-none"
        />

        {/* Aura diagonal y grilla técnica */}
        <div
          ref={bgSlashRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 bg-grid-pde pointer-events-none"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 60% 48%, rgba(225,217,212,0.16), transparent 55%)',
            }}
          />
        </div>

        {/* 2. ESCENA INICIAL DEL BOSQUE DEL CIERVO (FONDO) */}
        <ForestBackdropLayers refs={forestRefs} />

        {/* Indicador inicial de scroll sobre la pantalla del bosque */}
        <div
          ref={scrollHintRef}
          className="absolute inset-x-0 bottom-14 z-20 flex flex-col items-center gap-2 text-center pointer-events-none select-none"
        >
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.4em] text-brand-cream-muted">
            PUNILLA DEERS ESPORTS
          </span>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.3em] text-brand-cream animate-pulse">
            <span>Desliza para comenzar</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 3. LIENZO WEBGL 3D (COPA DEL CIERVO + ANILLOS + PARTÍCULAS) */}
        <div
          ref={canvasHostRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 z-10 pointer-events-none"
        />

        {/* 3.5 TRANSICIÓN DE ENTRADA: BOSQUE DEL CIERVO (PRIMER PLANO) */}
        <ForestForegroundLayers refs={forestRefs} />

        {webglUnsupported && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <img
              src="/images/ciervo-crest.png"
              alt="Ciervo PDE"
              className="w-44 h-44 object-contain opacity-75"
            />
          </div>
        )}

        {/* 4. CALLOUTS NARRATIVOS DURANTE EL SCROLL */}
        <div
          ref={callout1Ref}
          style={{ opacity: 0 }}
          className="absolute left-4 right-4 sm:right-auto sm:left-12 bottom-20 sm:bottom-24 z-20 max-w-sm pointer-events-none"
        >
          <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-brand-cream-muted mb-1.5 sm:mb-2">
            01 // OCTAVOS BO1
          </div>
          <h2 className="font-display text-2xl sm:text-5xl uppercase text-brand-cream-bright leading-none drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">
            16 ESCUADRAS. UNA SOLA OPORTUNIDAD.
          </h2>
        </div>

        <div
          ref={callout2Ref}
          style={{ opacity: 0 }}
          className="absolute left-4 right-4 sm:left-auto sm:right-12 bottom-20 sm:bottom-24 z-20 max-w-sm text-right pointer-events-none"
        >
          <div className="inline-flex items-center gap-2 sm:gap-2.5 justify-end mb-1.5 sm:mb-2">
            <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-brand-cream-muted">
              02 // LA COPA DEL CIERVO
            </span>
            <img
              src="/images/ciervo-crest.png"
              alt="Mascota Ciervo"
              className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
            />
          </div>
          <h2 className="font-display text-2xl sm:text-5xl uppercase text-brand-cream-bright leading-none drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">
            EL ESPÍRITU DE PUNILLA DEERS.
          </h2>
        </div>

        {/* 5. CONTENIDO HERO FINAL (REVELADO AL COMPLETAR EL SCROLL) */}
        <div
          ref={finalHeroRef}
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 my-auto pt-20 pb-8 sm:pt-16 sm:pb-12"
        >
          <div className="lg:w-7/12 space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-brand-surface-alt/90 border border-brand-cream/40 clip-slash-sm text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-bright">
              {hayEnVivo ? (
                <>
                  <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                  <span>TRANSMISIÓN EN VIVO AHORA</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-brand-cream-bright animate-pulse" />
                  <span>
                    {torneoNombre ? torneoNombre : 'TEMPORADA OFICIAL // OCTAVOS BO1'}
                  </span>
                </>
              )}
            </div>

            <div className="space-y-3">
              <img
                src="/images/pde-wordmark.svg"
                alt="PDE — Punilla Deers Esports"
                draggable={false}
                className="w-[240px] sm:w-[340px] md:w-[420px] max-w-full h-auto select-none drop-shadow-[0_12px_34px_rgba(0,0,0,0.55)]"
              />
              <h1 className="font-mono text-xs sm:text-sm uppercase tracking-[0.38em] text-brand-cream/90">
                PUNILLA DEERS ESPORTS // TORNEO OFICIAL
              </h1>
            </div>

            <p className="text-brand-cream text-sm sm:text-base max-w-xl leading-relaxed font-medium bg-brand-obsidian/45 backdrop-blur-sm p-3.5 border-l-2 border-brand-cream">
              Eliminación directa desde Octavos al mejor de una partida. Explora las llaves,
              horarios oficiales, perfiles de jugadores y el ranking MVP en vivo.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <Link
                href="/calendario?vista=bracket"
                className="group bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-6 sm:px-7 py-3.5 sm:py-4 clip-slash-sm inline-flex items-center justify-center gap-3 shadow-2xl transition-transform hover:-translate-y-0.5"
              >
                <GitFork className="w-4 h-4" />
                <span>Explorar Bracket</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/calendario"
                className="bg-brand-surface-alt/90 hover:bg-brand-surface text-brand-cream-bright border border-brand-cream/50 hover:border-brand-cream font-bold uppercase tracking-widest text-xs sm:text-sm px-6 py-3.5 sm:py-4 clip-slash-sm inline-flex items-center justify-center gap-2.5 transition-all"
              >
                <Calendar className="w-4 h-4 text-brand-cream" />
                <span>
                  {partidasHoyCount > 0
                    ? `Partidas Hoy (${partidasHoyCount})`
                    : 'Ver Calendario'}
                </span>
              </Link>
            </div>

            {proximaPartida && (
              <div className="pt-2 text-xs font-mono uppercase tracking-wider text-brand-cream-bright">
                <Link href={`/partida/${proximaPartida.id}`} className="hover:underline">
                  PRÓXIMA PARTIDA: {proximaPartida.azulNombre} vs {proximaPartida.rojoNombre} ·{' '}
                  {proximaPartida.horaAR} HS ({proximaPartida.fase})
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Botón discreto para saltar la intro 3D */}
        <button
          ref={skipBtnRef}
          type="button"
          onClick={handleSkipIntro}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 bg-brand-obsidian/85 hover:bg-brand-cream text-brand-cream hover:text-brand-surface-alt border border-brand-cream/30 px-3 py-1.5 sm:px-3.5 sm:py-2 clip-slash-sm font-mono text-[10px] font-bold uppercase tracking-widest transition-colors"
        >
          Saltar intro ↓
        </button>

        {/* Barra sutil de progreso del scroll 3D */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5 z-30">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full origin-left bg-brand-cream"
          />
        </div>

        {/* 6. CINTA MARQUEE INFERIOR EN CREMA SÓLIDO */}
        <div
          ref={marqueeRef}
          style={{ opacity: 0, transform: 'translateY(100%)' }}
          className="relative z-20 w-full bg-brand-cream text-brand-bg border-y border-brand-cream-bright py-2.5 overflow-hidden select-none mt-auto"
        >
          <div className="animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {marqueeItems.map((item, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="font-display text-lg sm:text-xl tracking-wider uppercase mx-5 inline-flex items-center gap-5"
                  >
                    <span>{item}</span>
                    <span className="text-brand-surface-alt text-sm">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
