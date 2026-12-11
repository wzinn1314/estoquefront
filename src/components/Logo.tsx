import logo from '../assets/logo-estoque.png'

type LogoProps = { className?: string }

export function Logo({ className = '' }: LogoProps) {
  return (
    <div className={`logo ${className}`} aria-label="Estoque simples">
      <img src={logo} alt="" className="brand-image" />
      <span className="brand-name">estoque<span className="logo-accent">.simples</span></span>
    </div>
  )
}
