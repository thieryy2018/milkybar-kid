'use client'

export default function GoBackButton() {
  return (
    <button
      onClick={() => history.back()}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: 'var(--text-muted)',
        fontSize: '0.82rem',
        padding: 0,
        fontFamily: 'Lora, Georgia, serif',
      }}
    >
      ← Go Back
    </button>
  )
}
