'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

const NAVY = '#274873'
const CREAM = '#F1F0E6'
const GREEN = '#2C4A3E'

const PRICE_MIN = 0
const PRICE_MAX = 20000


function toCm(v: number) { return Math.round(v * 2.54 * 10) / 10 }
function toIn(v: number)  { return Math.round((v / 2.54) * 10) / 10 }

// ─── DualSlider ───────────────────────────────────────────────────────────────

interface DualSliderProps {
  min: number
  max: number
  low: number
  high: number
  step?: number
  onLowChange: (v: number) => void
  onHighChange: (v: number) => void
  onCommit?: () => void
}

function DualSlider({ min, max, low, high, step = 1, onLowChange, onHighChange, onCommit }: DualSliderProps) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100
  const fillL = pct(low)
  const fillW = Math.max(0, pct(high) - pct(low))

  return (
    <div style={{ position: 'relative', height: '28px', display: 'flex', alignItems: 'center', margin: '0.4rem 0' }}>
      {/* Static track */}
      <div style={{ position: 'absolute', left: 0, right: 0, height: '4px', background: '#e0e0e0', borderRadius: '2px', pointerEvents: 'none' }}>
        {/* Filled range */}
        <div style={{ position: 'absolute', left: `${fillL}%`, width: `${fillW}%`, height: '100%', background: NAVY, borderRadius: '2px' }} />
      </div>
      {/* Low thumb */}
      <input
        type="range"
        className="sg-fp-range"
        min={min} max={max} step={step} value={low}
        onChange={e => { const v = Number(e.target.value); if (v <= high) onLowChange(v) }}
        onPointerUp={onCommit}
        style={{ zIndex: low >= high - step ? 5 : 3 } as React.CSSProperties}
      />
      {/* High thumb */}
      <input
        type="range"
        className="sg-fp-range"
        min={min} max={max} step={step} value={high}
        onChange={e => { const v = Number(e.target.value); if (v >= low) onHighChange(v) }}
        onPointerUp={onCommit}
        style={{ zIndex: 4 } as React.CSSProperties}
      />
    </div>
  )
}

// ─── NumInput ─────────────────────────────────────────────────────────────────

interface NumInputProps {
  value: number
  min: number
  max: number
  step?: number
  prefix?: string
  suffix?: string
  onChange: (v: number) => void
  onBlur?: () => void
}

function NumInput({ value, min, max, step = 1, prefix, suffix, onChange, onBlur }: NumInputProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', border: '1px solid #ccc', borderRadius: '4px', overflow: 'hidden', flex: 1 }}>
      {prefix && (
        <span style={{ background: '#f0f0f0', padding: '0.35rem 0.55rem', fontSize: '0.8rem', color: '#555', display: 'flex', alignItems: 'center', borderRight: '1px solid #ccc', whiteSpace: 'nowrap' }}>
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={e => {
          const v = parseFloat(e.target.value)
          if (!isNaN(v)) onChange(Math.max(min, Math.min(max, v)))
        }}
        onBlur={onBlur}
        style={{ border: 'none', padding: '0.35rem 0.4rem', width: '100%', minWidth: 0, outline: 'none', fontSize: '0.8rem' }}
      />
      {suffix && (
        <span style={{ background: '#f0f0f0', padding: '0.35rem 0.55rem', fontSize: '0.8rem', color: '#555', display: 'flex', alignItems: 'center', borderLeft: '1px solid #ccc', whiteSpace: 'nowrap' }}>
          {suffix}
        </span>
      )}
    </div>
  )
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#999', letterSpacing: '0.07em', textTransform: 'uppercase', margin: '0 0 0.4rem' }}>
      {children}
    </p>
  )
}

// ─── FilterPanel ──────────────────────────────────────────────────────────────

interface FilterPanelProps {
  basePath: string
  mediumOptions: string[]
  periodOptions: string[]
  heightMinCm?: number
  heightMaxCm?: number
  widthMinCm?: number
  widthMaxCm?: number
}

export default function FilterPanel({
  basePath,
  mediumOptions,
  periodOptions,
  heightMinCm = 0,
  heightMaxCm = 200,
  widthMinCm = 0,
  widthMaxCm = 200,
}: FilterPanelProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isOpen,    setIsOpen]    = useState(false)
  const [minPrice,  setMinPrice]  = useState(PRICE_MIN)
  const [maxPrice,  setMaxPrice]  = useState(PRICE_MAX)
  const [medium,    setMedium]    = useState('All')
  const [periods,   setPeriods]   = useState<string[]>([])
  const [unit,      setUnit]      = useState<'cm' | 'in'>('cm')
  const [minH,      setMinH]      = useState(heightMinCm)
  const [maxH,      setMaxH]      = useState(heightMaxCm)
  const [minW,      setMinW]      = useState(widthMinCm)
  const [maxW,      setMaxW]      = useState(widthMaxCm)

  // Initialise filter state from URL params whenever the URL changes
  useEffect(() => {
    const u = (searchParams.get('unit') ?? 'cm') as 'cm' | 'in'
    const hMinB = u === 'cm' ? heightMinCm : toIn(heightMinCm)
    const hMaxB = u === 'cm' ? heightMaxCm : toIn(heightMaxCm)
    const wMinB = u === 'cm' ? widthMinCm  : toIn(widthMinCm)
    const wMaxB = u === 'cm' ? widthMaxCm  : toIn(widthMaxCm)
    setUnit(u)
    setMinPrice(Number(searchParams.get('minPrice') ?? PRICE_MIN))
    setMaxPrice(Number(searchParams.get('maxPrice') ?? PRICE_MAX))
    setMedium(searchParams.get('medium') ?? 'All')
    const rawPeriods = searchParams.get('period')
    setPeriods(rawPeriods ? rawPeriods.split(',').map(p => p.trim()).filter(Boolean) : [])
    setMinH(Number(searchParams.get('minH') ?? hMinB))
    setMaxH(Number(searchParams.get('maxH') ?? hMaxB))
    setMinW(Number(searchParams.get('minW') ?? wMinB))
    setMaxW(Number(searchParams.get('maxW') ?? wMaxB))
  }, [searchParams, heightMinCm, heightMaxCm, widthMinCm, widthMaxCm])

  const hBoundsMin = unit === 'cm' ? heightMinCm : toIn(heightMinCm)
  const hBoundsMax = unit === 'cm' ? heightMaxCm : toIn(heightMaxCm)
  const wBoundsMin = unit === 'cm' ? widthMinCm  : toIn(widthMinCm)
  const wBoundsMax = unit === 'cm' ? widthMaxCm  : toIn(widthMaxCm)
  const sStep = unit === 'cm' ? 1 : 0.5

  // Central push — accepts overrides so callers can pass new values before setState commits
  const pushFilters = useCallback((overrides: {
    minPrice?: number; maxPrice?: number; medium?: string; periods?: string[]
    minH?: number; maxH?: number; minW?: number; maxW?: number; unit?: 'cm' | 'in'
  } = {}) => {
    const v = { minPrice, maxPrice, medium, periods, minH, maxH, minW, maxW, unit, ...overrides }
    const params = new URLSearchParams(searchParams.toString())
    params.set('minPrice', String(v.minPrice))
    params.set('maxPrice', String(v.maxPrice))
    if (v.medium === 'All') params.delete('medium'); else params.set('medium', v.medium)
    if (v.periods.length === 0) params.delete('period'); else params.set('period', v.periods.join(','))
    params.set('minH',  String(v.minH))
    params.set('maxH',  String(v.maxH))
    params.set('minW',  String(v.minW))
    params.set('maxW',  String(v.maxW))
    params.set('unit',  v.unit)
    params.delete('page')
    router.push(`${basePath}?${params.toString()}`)
  }, [basePath, minPrice, maxPrice, medium, periods, minH, maxH, minW, maxW, unit, router, searchParams])

  const hasActiveFilters =
    medium !== 'All' || periods.length > 0 ||
    minPrice > PRICE_MIN || maxPrice < PRICE_MAX ||
    minH > hBoundsMin || maxH < hBoundsMax || minW > wBoundsMin || maxW < wBoundsMax

  const handleClear = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('medium')
    params.delete('period')
    params.delete('minH')
    params.delete('maxH')
    params.delete('minW')
    params.delete('maxW')
    params.delete('unit')
    params.delete('page')
    router.push(`${basePath}?${params.toString()}`)
  }, [basePath, router, searchParams])

  const handleUnitToggle = useCallback((newUnit: 'cm' | 'in') => {
    if (newUnit === unit) return
    const convert  = newUnit === 'in' ? toIn : toCm
    const newHMaxB = newUnit === 'in' ? toIn(heightMaxCm) : heightMaxCm
    const newWMaxB = newUnit === 'in' ? toIn(widthMaxCm)  : widthMaxCm
    const newHMinB = newUnit === 'in' ? toIn(heightMinCm) : heightMinCm
    const newWMinB = newUnit === 'in' ? toIn(widthMinCm)  : widthMinCm
    const newMinH = Math.max(newHMinB, Math.min(convert(minH), newHMaxB))
    const newMaxH = Math.max(newHMinB, Math.min(convert(maxH), newHMaxB))
    const newMinW = Math.max(newWMinB, Math.min(convert(minW), newWMaxB))
    const newMaxW = Math.max(newWMinB, Math.min(convert(maxW), newWMaxB))
    setMinH(newMinH)
    setMaxH(newMaxH)
    setMinW(newMinW)
    setMaxW(newMaxW)
    setUnit(newUnit)
    pushFilters({ unit: newUnit, minH: newMinH, maxH: newMaxH, minW: newMinW, maxW: newMaxW })
  }, [unit, minH, maxH, minW, maxW, heightMinCm, heightMaxCm, widthMinCm, widthMaxCm, pushFilters])

  return (
    <>
      {/* ── Styles ── */}
      <style href="sg-filter-panel" precedence="default">{`
        :root {
          --fp-navy: ${NAVY};
          --fp-cream: ${CREAM};
        }
        .sg-fp-range {
          -webkit-appearance: none;
          appearance: none;
          position: absolute;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          background: transparent;
          pointer-events: none;
          cursor: pointer;
        }
        .sg-fp-range::-webkit-slider-runnable-track {
          height: 4px;
          background: transparent;
        }
        .sg-fp-range::-moz-range-track {
          height: 4px;
          background: transparent;
          border: none;
        }
        .sg-fp-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          pointer-events: all;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--fp-navy);
          border: 2.5px solid #fff;
          box-shadow: 0 1px 4px rgba(0,0,0,0.25);
          cursor: pointer;
          margin-top: -6px;
        }
        .sg-fp-range::-moz-range-thumb {
          pointer-events: all;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: var(--fp-navy);
          border: none;
          box-shadow: 0 1px 4px rgba(0,0,0,0.25);
          cursor: pointer;
        }
      `}</style>

      {/* ── Show Filters tab ── */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open filters"
        style={{
          position: 'fixed',
          top: '50%',
          left: 0,
          zIndex: 200,
          transform: 'translateY(-50%)',
          writingMode: 'vertical-rl',
          background: NAVY,
          color: CREAM,
          border: 'none',
          padding: '0.9rem 0.5rem',
          cursor: 'pointer',
          fontSize: '0.72rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontWeight: 600,
          fontFamily: 'Lora, Georgia, serif',
          borderRadius: '0 4px 4px 0',
          userSelect: 'none',
        }}
      >
        Show Filters
      </button>

      {/* ── Backdrop ── */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.38)', zIndex: 300 }}
        />
      )}

      {/* ── Drawer ── */}
      <div
        role="dialog"
        aria-label="Filter products"
        aria-modal={isOpen}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: '320px',
          background: '#fff',
          zIndex: 400,
          transform: isOpen ? 'translateX(0)' : 'translateX(-320px)',
          transition: 'transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          overflowY: 'auto',
          padding: '1.5rem',
          boxSizing: 'border-box',
          boxShadow: '4px 0 24px rgba(0,0,0,0.14)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.2rem',
        }}
      >

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'Lora, Georgia, serif', fontWeight: 700, fontSize: '1.45rem', color: GREEN, margin: 0 }}>
            Filters
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {hasActiveFilters && (
              <button
                onClick={handleClear}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.78rem', color: '#999', fontFamily: 'Lora, Georgia, serif', textDecoration: 'underline', padding: 0 }}
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close filters"
              style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#777', lineHeight: 1, padding: '0.15rem 0.3rem', borderRadius: '3px' }}
            >
              ×
            </button>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: 0 }} />

        {/* ── Price ── */}
        <div>
          <SectionLabel>Filter by Price</SectionLabel>
          <DualSlider
            min={PRICE_MIN} max={PRICE_MAX} step={100}
            low={minPrice}  high={maxPrice}
            onLowChange={setMinPrice} onHighChange={setMaxPrice}
            onCommit={() => pushFilters({})}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <NumInput value={minPrice} min={PRICE_MIN} max={maxPrice}  step={100} prefix="£" onChange={setMinPrice} onBlur={() => pushFilters({})} />
            <NumInput value={maxPrice} min={minPrice}  max={PRICE_MAX} step={100} prefix="£" onChange={setMaxPrice} onBlur={() => pushFilters({})} />
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: 0 }} />

        {/* ── Medium ── */}
        <div>
          <SectionLabel>Filter by Medium</SectionLabel>
          <select
            value={medium}
            onChange={e => {
              const m = e.target.value
              setMedium(m)
              pushFilters({ medium: m })
            }}
            style={{ width: '100%', border: '1px solid #ccc', borderRadius: '4px', padding: '0.5rem', fontSize: '0.85rem', background: '#fff', color: '#333', outline: 'none' }}
          >
            {mediumOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: 0 }} />

        {/* ── Period ── */}
        <div>
          <SectionLabel>Filter by Period</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {periodOptions.map(option => (
              <label
                key={option}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: '#333' }}
              >
                <input
                  type="checkbox"
                  checked={periods.includes(option)}
                  onChange={e => {
                    const newPeriods = e.target.checked
                      ? [...periods, option]
                      : periods.filter(p => p !== option)
                    setPeriods(newPeriods)
                    pushFilters({ periods: newPeriods })
                  }}
                  style={{ accentColor: NAVY, width: '14px', height: '14px', cursor: 'pointer' }}
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: 0 }} />

        {/* ── Size ── */}
        <div>
          <SectionLabel>By Size</SectionLabel>

          {/* Height */}
          <p style={{ fontSize: '0.76rem', color: '#555', margin: '0 0 0.2rem', fontWeight: 500 }}>
            Height ({unit})
          </p>
          <DualSlider
            min={hBoundsMin} max={hBoundsMax} step={sStep}
            low={minH}  high={maxH}
            onLowChange={setMinH} onHighChange={setMaxH}
            onCommit={() => pushFilters({})}
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <NumInput value={minH} min={hBoundsMin} max={maxH}      step={sStep} suffix={unit} onChange={setMinH} onBlur={() => pushFilters({})} />
            <NumInput value={maxH} min={minH}       max={hBoundsMax} step={sStep} suffix={unit} onChange={setMaxH} onBlur={() => pushFilters({})} />
          </div>

          {/* Width */}
          <p style={{ fontSize: '0.76rem', color: '#555', margin: '0 0 0.2rem', fontWeight: 500 }}>
            Width ({unit})
          </p>
          <DualSlider
            min={wBoundsMin} max={wBoundsMax} step={sStep}
            low={minW}  high={maxW}
            onLowChange={setMinW} onHighChange={setMaxW}
            onCommit={() => pushFilters({})}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <NumInput value={minW} min={wBoundsMin} max={maxW}      step={sStep} suffix={unit} onChange={setMinW} onBlur={() => pushFilters({})} />
            <NumInput value={maxW} min={minW}       max={wBoundsMax} step={sStep} suffix={unit} onChange={setMaxW} onBlur={() => pushFilters({})} />
          </div>
        </div>

        {/* ── CM / IN toggle ── */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
          {(['cm', 'in'] as const).map(u => (
            <button
              key={u}
              onClick={() => handleUnitToggle(u)}
              style={{
                padding: '0.35rem 1.4rem',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                background: unit === u ? '#1a1a1a' : NAVY,
                color: unit === u ? '#fff' : CREAM,
                transition: 'background 0.15s',
              }}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Flexible spacer */}
        <div style={{ flex: 1 }} />

      </div>
    </>
  )
}
