'use client'

import { useState, useEffect, useRef } from 'react'
import type { WCImage } from '@/lib/types'

interface Props {
  images: WCImage[]
  productName: string
}

export default function ProductImageGallery({ images, productName }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const imgRef = useRef<HTMLImageElement>(null)
  const paneRef = useRef<HTMLDivElement>(null)
  const driftRef = useRef<any>(null)

  const activeImage = images[activeIdx] ?? images[0]

  useEffect(() => {
    if (!imgRef.current || !paneRef.current || !activeImage) return

    import('drift-zoom').then(({ default: Drift }) => {
      driftRef.current?.destroy?.()
      driftRef.current = new Drift(imgRef.current!, {
        paneContainer: paneRef.current!,
        zoomFactor: 3,
        inlinePane: false,
        hoverBoundingBox: true,
      })
    })

    return () => {
      driftRef.current?.destroy?.()
      driftRef.current = null
    }
  }, [activeIdx, activeImage])

  return (
    <>
      <style>{`
        .product-gallery-pane { display: none; }
        .drift-open .product-gallery-pane { display: block; }
        @media (max-width: 768px) {
          .product-gallery-layout { flex-direction: column !important; }
        }
      `}</style>

      {/* Outer layout: image left, zoom pane right on desktop */}
      <div className="product-gallery-layout" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>

        {/* Left: main image + thumbnails */}
        <div style={{ flex: '1 1 0', minWidth: 0 }}>
          <div style={{
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={activeImage?.src}
              alt={productName}
              data-zoom={activeImage?.src}
              style={{
                width: '100%',
                display: 'block',
                objectFit: 'contain',
                cursor: 'crosshair',
                maxHeight: '600px',
              }}
            />
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              marginTop: '0.75rem',
              flexWrap: 'wrap',
            }}>
              {images.map((img, idx) => (
                <button
                  key={img.id ?? idx}
                  onClick={() => setActiveIdx(idx)}
                  style={{
                    width: '72px',
                    height: '72px',
                    padding: '3px',
                    border: idx === activeIdx
                      ? '2px solid var(--navy)'
                      : '2px solid var(--border)',
                    background: 'var(--card-bg)',
                    cursor: 'pointer',
                    borderRadius: '2px',
                    flexShrink: 0,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.src}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: drift zoom pane */}
        <div
          ref={paneRef}
          className="product-gallery-pane"
          style={{
            width: '340px',
            flexShrink: 0,
            border: '1px solid var(--border)',
            backgroundColor: 'var(--card-bg)',
            overflow: 'hidden',
          }}
        />
      </div>
    </>
  )
}
