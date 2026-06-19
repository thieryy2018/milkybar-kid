import Image from 'next/image'
import Link from 'next/link'
import { Lora } from 'next/font/google'
import SearchBar from '@/components/SearchBar'

const lora = Lora({ subsets: ['latin'], variable: '--font-lora' })

const NAVY = '#274873'
const CREAM = '#F1F0E6'

const navItems = [
  { label: 'Oil Paintings', href: '/items/oil-paintings' },
  { label: 'Watercolours', href: '/items/watercolours' },
  { label: 'Antique Maps', href: '/items/antique-maps' },
  { label: 'Antique Prints', href: '/items/antique-prints' },
]

export default function Header() {
  return (
    <>
      <style href="sg-header" precedence="default">{`
        :root {
          --sg-navy: ${NAVY};
          --sg-cream: ${CREAM};
        }
        .sg-header {
          background: var(--sg-navy);
          width: 100%;
          min-height: 80px;
          padding: 0 1.5rem;
          display: flex;
          align-items: center;
          box-sizing: border-box;
        }
        .sg-header-inner {
          display: flex;
          align-items: center;
          width: 100%;
          gap: 1.5rem;
        }
        .sg-header-left { flex: 0 0 auto; display: flex; align-items: center; }
        .sg-header-centre {
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.45rem;
        }
        .sg-search {
          background: var(--sg-cream);
          border: 2px solid var(--sg-navy);
          border-radius: 5px;
          padding: 0.5rem 1rem;
          width: 100%;
          max-width: 500px;
          font-size: 0.9rem;
          font-family: var(--font-lora), Georgia, serif;
          color: var(--sg-navy);
          outline: none;
          box-sizing: border-box;
        }
        .sg-search::placeholder { color: #7a7a6e; font-family: var(--font-lora), Georgia, serif; }
        .sg-nav {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
          justify-content: center;
        }
        .sg-nav-pill {
          border: 1px solid var(--sg-cream);
          color: var(--sg-navy);
          background: var(--sg-cream);
          border-radius: 5px;
          padding: 0.3rem 0.9rem;
          font-size: 0.85rem;
          font-family: var(--font-lora), Georgia, serif;
          text-decoration: none;
          white-space: nowrap;
          transition: opacity 0.15s;
        }
        .sg-nav-pill:hover {
          opacity: 0.85;
        }
        .sg-header-right {
          flex: 0 0 auto;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.45rem;
        }
        .sg-contact {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          line-height: 1.3;
          font-size: 0.78rem;
          color: var(--sg-cream);
        }
        .sg-actions {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .sg-watchlist-btn {
          border: 1px solid var(--sg-cream);
          color: var(--sg-navy);
          background: var(--sg-cream);
          border-radius: 5px;
          padding: 0.3rem 0.9rem;
          font-size: 0.85rem;
          text-decoration: none;
          white-space: nowrap;
          transition: opacity 0.15s;
        }
        .sg-watchlist-btn:hover {
          opacity: 0.85;
        }
        .sg-icon {
          display: flex;
          align-items: center;
          color: var(--sg-cream);
          text-decoration: none;
          opacity: 0.9;
          transition: opacity 0.15s;
        }
        .sg-icon:hover { opacity: 1; }

        @media (max-width: 768px) {
          .sg-header { padding: 0.75rem 1rem; min-height: auto; }
          .sg-header-inner {
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
          }
          .sg-header-right { width: 100%; align-items: center; }
          .sg-search { max-width: 100%; }
          .sg-nav {
            flex-wrap: nowrap;
            overflow-x: auto;
            justify-content: flex-start;
            width: 100%;
            scrollbar-width: none;
            padding-bottom: 2px;
          }
          .sg-nav::-webkit-scrollbar { display: none; }
        }
      `}</style>

      <header className={`sg-header ${lora.variable}`}>
        <div className="sg-header-inner">

          {/* Left: Logo */}
          <div className="sg-header-left">
            <Link href="/">
              <Image
                src="https://swangallery.co.uk/wp-content/uploads/2026/02/swan-gallery-sherborne.png"
                alt="Swan Gallery Sherborne"
                width={120}
                height={60}
                style={{ height: 'auto' }}
                priority
              />
            </Link>
          </div>

          {/* Centre: Search + Nav */}
          <div className="sg-header-centre">
            <SearchBar />
            <nav className="sg-nav">
              {navItems.map(({ label, href }) => (
                <Link key={href} href={href} className="sg-nav-pill">
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Contact + Actions */}
          <div className="sg-header-right">
            <div className="sg-contact">
              <span>t. 01935 814465</span>
              <span>e. swangallery@aol.com</span>
            </div>
            <div className="sg-actions">
              <Link href="/watchlist" className="sg-watchlist-btn">
                Your Watchlist
              </Link>
              <Link href="/basket" className="sg-icon" aria-label="Basket">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
              </Link>
              <Link href="/account" className="sg-icon" aria-label="Account">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </Link>
            </div>
          </div>

        </div>
      </header>
    </>
  )
}
