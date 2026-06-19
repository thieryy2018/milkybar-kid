'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { WCImage } from '@/lib/types'

interface Props {
  images: WCImage[]
  productName: string
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25
const PAN_STEP = 80
const HIDE_DELAY = 2000

export default function ImageViewer({ images, productName }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // Refs mirror state so event-handler closures always see current values.
  const zoomRef = useRef(1)
  const panRef = useRef({ x: 0, y: 0 })
  const hasDraggedRef = useRef(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const lightboxImgRef = useRef<HTMLImageElement>(null)

  // Interaction tracking refs
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0 })
  const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 })
  const swipeRef = useRef({ startX: 0 })
  const lastTapRef = useRef<{ time: number } | null>(null)

  const activeImage = images[activeIdx] ?? images[0]

  useEffect(() => { zoomRef.current = zoom }, [zoom])
  useEffect(() => { panRef.current = { x: panX, y: panY } }, [panX, panY])

  useEffect(() => {
    setIsTouchDevice(window.matchMedia('(hover: none)').matches)
  }, [])

  // ── Helpers ───────────────────────────────────────────────────────────────

  const clampPan = useCallback((x: number, y: number, z: number) => {
    const img = lightboxImgRef.current
    if (!img) return { x, y }
    const maxX = (img.clientWidth * (z - 1)) / 2
    const maxY = (img.clientHeight * (z - 1)) / 2
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    }
  }, [])

  const showControls = useCallback(() => {
    setControlsVisible(true)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    if (zoomRef.current > 1 || hasDraggedRef.current) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), HIDE_DELAY)
    }
  }, [])

  const resetView = useCallback(() => {
    setZoom(1); zoomRef.current = 1
    setPanX(0); setPanY(0); panRef.current = { x: 0, y: 0 }
    hasDraggedRef.current = false
    setControlsVisible(true)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
  }, [])

  const closeLightbox = useCallback(() => {
    setIsOpen(false)
    resetView()
    document.body.style.overflow = ''
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
  }, [resetView])

  const openLightbox = useCallback(() => {
    setIsOpen(true)
    resetView()
    document.body.style.overflow = 'hidden'
  }, [resetView])

  const goNext = useCallback(() => {
    if (images.length <= 1) return
    setActiveIdx(i => (i + 1) % images.length)
    resetView()
  }, [images.length, resetView])

  const goPrev = useCallback(() => {
    if (images.length <= 1) return
    setActiveIdx(i => (i - 1 + images.length) % images.length)
    resetView()
  }, [images.length, resetView])

  const applyZoom = useCallback((next: number) => {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next))
    setZoom(z); zoomRef.current = z
    if (z <= 1) {
      setPanX(0); setPanY(0); panRef.current = { x: 0, y: 0 }
      hasDraggedRef.current = false
      setControlsVisible(true)
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    } else {
      // Re-clamp pan at new zoom
      const clamped = clampPan(panRef.current.x, panRef.current.y, z)
      setPanX(clamped.x); setPanY(clamped.y); panRef.current = clamped
      showControls()
    }
    return z
  }, [clampPan, showControls])

  const applyPan = useCallback((x: number, y: number, z?: number) => {
    const clamped = clampPan(x, y, z ?? zoomRef.current)
    setPanX(clamped.x); setPanY(clamped.y); panRef.current = clamped
    hasDraggedRef.current = true
    showControls()
  }, [clampPan, showControls])

  // ── Wheel + touch via useEffect (passive:false needed for preventDefault) ──

  useEffect(() => {
    if (!isOpen) return
    const el = containerRef.current
    if (!el) return

    const getTouchDist = (touches: TouchList) => {
      const dx = touches[0].clientX - touches[1].clientX
      const dy = touches[0].clientY - touches[1].clientY
      return Math.sqrt(dx * dx + dy * dy)
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      showControls()
      applyZoom(zoomRef.current + (e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP))
    }

    const onTouchStart = (e: TouchEvent) => {
      showControls()
      if (e.touches.length === 2) {
        pinchRef.current = { active: true, startDist: getTouchDist(e.touches), startZoom: zoomRef.current }
        dragRef.current.active = false
      } else if (e.touches.length === 1) {
        const t = e.touches[0]
        swipeRef.current.startX = t.clientX
        dragRef.current = { active: true, startX: t.clientX, startY: t.clientY, startPanX: panRef.current.x, startPanY: panRef.current.y }

        // Double-tap to zoom / reset
        const now = Date.now()
        if (lastTapRef.current && now - lastTapRef.current.time < 300) {
          lastTapRef.current = null
          if (zoomRef.current === 1) applyZoom(2)
          else resetView()
        } else {
          lastTapRef.current = { time: now }
        }
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      showControls()
      if (e.touches.length === 2 && pinchRef.current.active) {
        e.preventDefault()
        const ratio = getTouchDist(e.touches) / pinchRef.current.startDist
        applyZoom(pinchRef.current.startZoom * ratio)
      } else if (e.touches.length === 1 && dragRef.current.active && zoomRef.current > 1) {
        e.preventDefault()
        const t = e.touches[0]
        const clamped = clampPan(
          dragRef.current.startPanX + (t.clientX - dragRef.current.startX),
          dragRef.current.startPanY + (t.clientY - dragRef.current.startY),
          zoomRef.current,
        )
        setPanX(clamped.x); setPanY(clamped.y); panRef.current = clamped
        hasDraggedRef.current = true
      }
    }

    const onTouchEnd = (e: TouchEvent) => {
      pinchRef.current.active = false
      dragRef.current.active = false
      if (e.changedTouches.length === 1 && zoomRef.current <= 1) {
        const dx = e.changedTouches[0].clientX - swipeRef.current.startX
        if (Math.abs(dx) > 50) { dx < 0 ? goNext() : goPrev() }
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)

    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [isOpen, applyZoom, applyPan, clampPan, showControls, resetView, goNext, goPrev])

  // ── Keyboard ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      showControls()
      switch (e.key) {
        case 'Escape': closeLightbox(); break
        case '+': case '=': applyZoom(zoomRef.current + ZOOM_STEP); break
        case '-': applyZoom(zoomRef.current - ZOOM_STEP); break
        case 'ArrowUp': e.preventDefault(); applyPan(panRef.current.x, panRef.current.y - PAN_STEP); break
        case 'ArrowDown': e.preventDefault(); applyPan(panRef.current.x, panRef.current.y + PAN_STEP); break
        case 'ArrowLeft':
          e.preventDefault()
          zoomRef.current <= 1 ? goPrev() : applyPan(panRef.current.x - PAN_STEP, panRef.current.y)
          break
        case 'ArrowRight':
          e.preventDefault()
          zoomRef.current <= 1 ? goNext() : applyPan(panRef.current.x + PAN_STEP, panRef.current.y)
          break
        case '0': case 'Home': resetView(); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeLightbox, applyZoom, applyPan, goPrev, goNext, resetView, showControls])

  // Cleanup body scroll on unmount
  useEffect(() => () => { document.body.style.overflow = '' }, [])

  // ── Mouse handlers ────────────────────────────────────────────────────────

  const onMouseDown = (e: React.MouseEvent) => {
    if (zoomRef.current <= 1) return
    e.preventDefault()
    setIsDragging(true)
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, startPanX: panRef.current.x, startPanY: panRef.current.y }
  }

  const onMouseMove = (e: React.MouseEvent) => {
    showControls()
    if (!dragRef.current.active) return
    const clamped = clampPan(
      dragRef.current.startPanX + (e.clientX - dragRef.current.startX),
      dragRef.current.startPanY + (e.clientY - dragRef.current.startY),
      zoomRef.current,
    )
    setPanX(clamped.x); setPanY(clamped.y); panRef.current = clamped
    hasDraggedRef.current = true
  }

  const onMouseUp = () => {
    dragRef.current.active = false
    setIsDragging(false)
  }

  // ── Derived values ────────────────────────────────────────────────────────

  const cursor = zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
  const btnSz = isTouchDevice ? 36 : 44

  const ctrlBtn = (label: string, onClick: () => void, title: string) => (
    <button
      key={title}
      onClick={e => { e.stopPropagation(); onClick() }}
      title={title}
      aria-label={title}
      style={ctrlBtnStyle(btnSz)}
    >
      {label}
    </button>
  )

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Product page view ── */}
      <div>
        <div
          style={{ position: 'relative', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', cursor: 'zoom-in', overflow: 'hidden' }}
          onClick={openLightbox}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeImage?.src}
            srcSet={activeImage?.srcset || undefined}
            alt={activeImage?.alt || productName}
            style={{ width: '100%', display: 'block', objectFit: 'contain', maxHeight: '600px', backgroundColor: 'var(--card-bg)' }}
          />
          <span style={{
            position: 'absolute', bottom: 8, right: 10,
            fontSize: '0.72rem', color: 'var(--text-muted)',
            background: 'rgba(255,255,255,0.75)', padding: '2px 6px',
            borderRadius: 2, pointerEvents: 'none', userSelect: 'none',
          }}>
            {isTouchDevice ? '🔍 Tap to zoom' : '🔍 Click to zoom'}
          </span>
        </div>

        {images.length > 1 && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', overflowX: 'auto', paddingBottom: 4 }}>
            {images.map((img, idx) => (
              <button
                key={img.id ?? idx}
                onClick={() => setActiveIdx(idx)}
                style={{
                  width: 80, height: 80, padding: 3, flexShrink: 0,
                  border: `2px solid ${idx === activeIdx ? 'var(--navy)' : 'var(--border)'}`,
                  background: 'var(--card-bg)', cursor: 'pointer', borderRadius: 2,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.thumbnail || img.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={closeLightbox}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {/* Image layer */}
          <div
            ref={containerRef}
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor, overflow: 'hidden' }}
            onMouseDown={onMouseDown}
            onClick={e => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={lightboxImgRef}
              src={activeImage?.src}
              srcSet={activeImage?.srcset || undefined}
              alt={activeImage?.alt || productName}
              draggable={false}
              style={{
                maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
                transform: `scale(${zoom}) translate(${panX / zoom}px, ${panY / zoom}px)`,
                transformOrigin: 'center center',
                userSelect: 'none', pointerEvents: 'none',
              }}
            />
          </div>

          {/* Controls layer — fades out after inactivity */}
          <div
            style={{ opacity: controlsVisible ? 1 : 0, transition: 'opacity 0.3s ease', pointerEvents: controlsVisible ? 'auto' : 'none' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              title="Close (Esc)"
              aria-label="Close lightbox"
              style={{ position: 'fixed', top: 16, right: 16, width: 44, height: 44, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff', fontSize: '1.4rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10001 }}
            >
              ×
            </button>

            {/* Counter */}
            {images.length > 1 && (
              <div style={{ position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)', color: '#fff', fontSize: '0.85rem', background: 'rgba(0,0,0,0.5)', padding: '4px 12px', borderRadius: 20, zIndex: 10001, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                {activeIdx + 1} / {images.length}
              </div>
            )}

            {/* Zoom + pan controls — top left
                Layout:
                  [⌂] [+] [−]
                  [↑] [↓] [←]
                  [→]
            */}
            <div style={{ position: 'fixed', top: 16, left: 16, display: 'grid', gridTemplateColumns: `repeat(3, ${btnSz}px)`, gap: 2, zIndex: 10001 }}>
              {ctrlBtn('⌂', resetView, 'Reset zoom (0)')}
              {ctrlBtn('+', () => applyZoom(zoomRef.current + ZOOM_STEP), 'Zoom in')}
              {ctrlBtn('−', () => applyZoom(zoomRef.current - ZOOM_STEP), 'Zoom out')}
              {ctrlBtn('↑', () => applyPan(panRef.current.x, panRef.current.y - PAN_STEP), 'Pan up')}
              {ctrlBtn('↓', () => applyPan(panRef.current.x, panRef.current.y + PAN_STEP), 'Pan down')}
              {ctrlBtn('←', () => applyPan(panRef.current.x - PAN_STEP, panRef.current.y), 'Pan left')}
              {ctrlBtn('→', () => applyPan(panRef.current.x + PAN_STEP, panRef.current.y), 'Pan right')}
            </div>

            {/* Prev / Next arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={goPrev}
                  title="Previous image"
                  aria-label="Previous image"
                  style={{ position: 'fixed', left: 16, top: '50%', transform: 'translateY(-50%)', width: 48, height: 64, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', fontSize: '2rem', cursor: 'pointer', zIndex: 10001, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}
                >
                  ‹
                </button>
                <button
                  onClick={goNext}
                  title="Next image"
                  aria-label="Next image"
                  style={{ position: 'fixed', right: 16, top: '50%', transform: 'translateY(-50%)', width: 48, height: 64, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', fontSize: '2rem', cursor: 'pointer', zIndex: 10001, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}
                >
                  ›
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

const ctrlBtnStyle = (size: number): React.CSSProperties => ({
  width: size,
  height: size,
  background: 'rgba(0,0,0,0.6)',
  border: 'none',
  color: '#fff',
  fontSize: size === 36 ? '0.85rem' : '1rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})
