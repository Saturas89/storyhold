import './Logo.css'
import { useTranslation } from '../locales'

function AppLogo({ size }: { size: number }) {
  return (
    <div
      className="app-logo-wrap"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img src="/logo.jpeg" className="app-logo-img" alt="" />
    </div>
  )
}

// ── HeroLogo – large centred version for HomeView / Onboarding ──
export function HeroLogo() {
  const { t } = useTranslation()
  return (
    <div className="hero-logo" aria-label="Storyhold">
      <div className="hero-logo__heart-wrap" style={{
        width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem'
      }}>
        <AppLogo size={140} />
      </div>
      <p className="hero-logo__tagline">{t.logo.tagline}</p>
      <p className="hero-logo__name">
        <span className="hero-logo__name-remember">Storyhold</span>
      </p>
    </div>
  )
}

// ── Compact Logo – for headers etc. ──
interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_PX: Record<string, number> = { sm: 36, md: 48, lg: 64 }

export function Logo({ size = 'md' }: LogoProps) {
  const { t } = useTranslation()
  const px = SIZE_PX[size]
  return (
    <div className={`logo logo--${size}`} aria-label="Storyhold">
      <AppLogo size={px} />
      <div className="logo__wordmark">
        <span className="logo__tagline">{t.logo.tagline}</span>
        <span className="logo__name">
          <span className="logo__name-grad">Storyhold</span>
        </span>
      </div>
    </div>
  )
}

// ── Standalone icon (no text) – for tiny usages ──
export function LogoIcon({ size = 32 }: { size?: number }) {
  return <AppLogo size={size} />
}
