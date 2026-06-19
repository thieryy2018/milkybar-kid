'use client'

import { useState } from 'react'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/lib/types'

function stripInlineStyles(html: string): string {
  return html.replace(/ style="[^"]*"/gi, '')
}

function AccordionItem({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div style={{ borderTop: '1px solid var(--border)' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.25rem 0',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '1rem',
          color: 'var(--navy)',
          textAlign: 'left',
          letterSpacing: '0.02em',
        }}
      >
        <span>{title}</span>
        <span style={{ fontSize: '1.1rem', fontWeight: 400, color: 'var(--green)' }}>
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <div style={{ paddingBottom: '2rem' }}>
          {children}
        </div>
      )}
    </div>
  )
}

interface Props {
  description: string
  relatedProducts: Product[]
}

export default function ProductAccordions({ description, relatedProducts }: Props) {
  return (
    <div style={{ marginTop: '3rem', borderBottom: '1px solid var(--border)' }}>

      {/* Curator's Notes */}
      <AccordionItem title="Curator's Notes">
        <div
          style={{
            fontSize: '0.9rem',
            lineHeight: 1.8,
            color: 'var(--text)',
            fontFamily: 'Lora, Georgia, serif',
          }}
          dangerouslySetInnerHTML={{ __html: stripInlineStyles(description) }}
        />
      </AccordionItem>

      {/* Make an Enquiry */}
      <AccordionItem title="Make an Enquiry">
        <form
          onSubmit={(e) => e.preventDefault()}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '560px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <span style={labelStyle}>Name *</span>
              <input required style={inputStyle} type="text" placeholder="Your name" />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <span style={labelStyle}>Phone</span>
              <input style={inputStyle} type="tel" placeholder="Phone number" />
            </label>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={labelStyle}>Email *</span>
            <input required style={inputStyle} type="email" placeholder="your@email.com" />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={labelStyle}>Confirm Email *</span>
            <input required style={inputStyle} type="email" placeholder="Confirm email" />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={labelStyle}>Message *</span>
            <textarea required style={{ ...inputStyle, minHeight: '110px', resize: 'vertical' }} placeholder="Your message" />
          </label>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text)' }}>
            <input type="checkbox" style={{ marginTop: '2px', accentColor: 'var(--navy)' }} />
            Tick to receive exhibition notifications
          </label>
          <button
            type="submit"
            style={{
              padding: '0.85rem 2rem',
              backgroundColor: 'var(--navy)',
              color: 'var(--cream)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Lora, Georgia, serif',
              fontSize: '0.95rem',
              letterSpacing: '0.04em',
              alignSelf: 'flex-start',
            }}
          >
            Send Enquiry
          </button>
        </form>
      </AccordionItem>

      {/* You May Also Like */}
      {relatedProducts.length > 0 && (
        <AccordionItem title="You May Also Like" defaultOpen>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '1.5rem',
          }}>
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </AccordionItem>
      )}

    </div>
  )
}

const labelStyle: React.CSSProperties = {
  fontSize: '0.82rem',
  color: 'var(--text-muted)',
  fontFamily: 'Lora, Georgia, serif',
  letterSpacing: '0.03em',
}

const inputStyle: React.CSSProperties = {
  padding: '0.6rem 0.75rem',
  border: '1px solid var(--border)',
  backgroundColor: 'var(--white)',
  fontSize: '0.9rem',
  fontFamily: 'Lora, Georgia, serif',
  color: 'var(--text)',
  outline: 'none',
  width: '100%',
}
