'use client'

import { useState } from 'react'
import Link from 'next/link'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface Props {
  initial?: string
  basePath?: string
}

export default function AZFilterBar({ initial, basePath = '/items/watercolours' }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)

  const activeInitial = initial?.toUpperCase()

  function buildUrl(page: number, letter?: string) {
    const params = new URLSearchParams()
    if (letter) params.set('initial', letter)
    if (page > 1) params.set('page', String(page))
    const qs = params.toString()
    return `${basePath}${qs ? `?${qs}` : ''}`
  }

  function letterStyle(key: string) {
    const isActive = activeInitial === key
    const isHovered = hovered === key
    let bg = '#274873'
    if (isActive) bg = '#1a3356'
    else if (isHovered) bg = '#3561a0'
    return {
      display: 'inline-block',
      padding: '0.3rem 0.55rem',
      fontSize: '0.8rem',
      borderRadius: '3px',
      textDecoration: 'none',
      backgroundColor: bg,
      color: '#F1F0E6',
      fontFamily: 'Georgia, serif',
      transition: 'background-color 0.15s ease',
      borderBottom: isActive ? '2px solid #F1F0E6' : '2px solid transparent',
    }
  }

  return (
    <div>
      {/* Letter buttons */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.35rem',
        justifyContent: 'center',
        padding: '1.5rem 2rem 0',
      }}>
        <Link
          href={basePath}
          style={letterStyle('ALL')}
          onMouseEnter={() => setHovered('ALL')}
          onMouseLeave={() => setHovered(null)}
        >
          All
        </Link>
        {LETTERS.map((letter) => (
          <Link
            key={letter}
            href={activeInitial === letter ? basePath : buildUrl(1, letter)}
            style={letterStyle(letter)}
            onMouseEnter={() => setHovered(letter)}
            onMouseLeave={() => setHovered(null)}
          >
            {letter}
          </Link>
        ))}
      </div>

      {/* Active filter label */}
      {activeInitial && (
        <p style={{
          textAlign: 'center',
          marginTop: '0.75rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          fontFamily: 'Georgia, serif',
          fontStyle: 'italic',
        }}>
          Displaying Artist Surname: {activeInitial}
        </p>
      )}
    </div>
  )
}
