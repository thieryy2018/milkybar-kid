'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Product, NavContext } from '@/lib/types'

const VALID_CATEGORY_SLUGS = ['watercolours', 'oil-paintings', 'antique-maps', 'antique-prints']

interface Props {
  product: Product
  priority?: boolean
  navContext?: NavContext
}

export default function ProductCard({ product, priority = false, navContext }: Props) {
  const [infoOpen, setInfoOpen] = useState(false)
  const [imgHovered, setImgHovered] = useState(false)

  const artistName =
    'artistName' in product ? product.artistName :
    'mapMakerName' in product ? product.mapMakerName : ''

  const artistDates =
    'artistDates' in product ? product.artistDates : ''

  const medium =
    'medium' in product ? product.medium : ''

  const dated =
    'dated' in product ? product.dated : ''

  const dimensions =
    product.widthIn && product.heightIn
      ? `${product.heightIn}" × ${product.widthIn}" (${product.heightCm}cm × ${product.widthCm}cm)`
      : ''

  const categorySlug =
    product.categories.find(c => VALID_CATEGORY_SLUGS.includes(c.slug))?.slug ??
    product.categories[0]?.slug ?? ''

  const params = new URLSearchParams()
  if (navContext) {
    params.set('from', navContext.from)
    params.set('position', String(navContext.position))
    if (navContext.initial) params.set('initial', navContext.initial)
    if (navContext.sort) params.set('sort', navContext.sort)
    if (navContext.artistId) params.set('artistId', navContext.artistId)
    if (navContext.q) params.set('q', navContext.q)
  }
  const qs = params.toString()
  const href = `/items/${categorySlug}/${product.slug}/${qs ? `?${qs}` : ''}`

  return (
    <Link href={href} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div style={{
        backgroundColor: 'var(--card-bg)',
        border: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        borderRadius: '4px',
      }}>

        {/* Image */}
        {product.image && (
          <div style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '4/3',
            backgroundColor: 'var(--card-bg)',
          }}>
            <div
              onMouseEnter={() => setImgHovered(true)}
              onMouseLeave={() => setImgHovered(false)}
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
              }}
            >
              <Image
                src={product.image.src}
                alt={product.name}
                fill
                priority={priority}
                style={{
                  objectFit: 'contain',
                  padding: '0.75rem',
                  transform: imgHovered ? 'scale(1.05)' : 'scale(1)',
                  transition: 'transform 0.3s ease',
                }}
              />
            </div>
          </div>
        )}

        {/* Card body */}
        <div style={{
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
        }}>

          {/* Artist */}
          {artistName && (
            <p style={{
              fontSize: '0.8rem',
              color: 'var(--navy)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              fontFamily: 'Georgia, serif',
            }}>
              {artistName}
              {artistDates && (
                <span style={{
                  marginLeft: '0.4em',
                  fontSize: '0.75rem',
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                  color: 'var(--text-muted)',
                  textTransform: 'none',
                }}>
                  ({artistDates})
                </span>
              )}
            </p>
          )}

          {/* Title */}
          <p style={{
            fontSize: '0.85rem',
            fontStyle: 'italic',
            color: 'var(--text)',
            lineHeight: 1.4,
          }}>
            {product.name}
          </p>

          {/* Show Information toggle */}
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setInfoOpen(!infoOpen)
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: '0.25rem 0',
              cursor: 'pointer',
              color: 'var(--green)',
              fontSize: '0.8rem',
              textAlign: 'left',
              fontFamily: 'Lora, Georgia, serif',
              letterSpacing: '0.02em',
            }}
          >
            {infoOpen ? 'Hide information −' : 'Show information +'}
          </button>

          {/* Expandable info */}
          {infoOpen && (
            <div style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '0.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.2rem',
            }}>
              {[
                dated ? { label: 'Dated', value: dated } : null,
                medium ? { label: 'Medium', value: medium } : null,
                product.provenance ? { label: 'Provenance', value: product.provenance } : null,
                dimensions ? { label: 'Dimensions', value: dimensions } : null,
              ].filter(Boolean).map((row: any) => (
                <div key={row.label} style={{
                  display: 'flex',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                }}>
                  <span style={{ color: 'var(--text-muted)', minWidth: '80px' }}>{row.label}:</span>
                  <span style={{ color: 'var(--text)' }}>{row.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Price */}
          <p style={{
            marginTop: '0.5rem',
            fontSize: '1rem',
            color: 'var(--navy)',
            fontWeight: 600,
          }}>
            £{parseFloat(product.price).toLocaleString('en-GB', { minimumFractionDigits: 2 })}
          </p>

        </div>
      </div>
    </Link>
  )
}
