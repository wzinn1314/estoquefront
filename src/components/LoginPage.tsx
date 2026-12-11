import { useState, type FormEvent } from 'react'
import { Logo } from './Logo'
import { DeveloperCredit } from './DeveloperCredit'

type LoginPageProps = {
  error: string
  onLogin: (event: FormEvent<HTMLFormElement>) => void
}

export function LoginPage({ error, onLogin }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="login-page">
      <aside className="login-art">
        <Logo className="light" />
        <div className="login-art-content">
          <div className="login-kicker"><span /> GESTÃO PARA SUAS LOJAS</div>
          <h1>Mais controle.<br /><em>Mais possibilidades.</em></h1>
          <p>Organize seus produtos e acompanhe o estoque das suas lojas em um só lugar.</p>

          <div className="login-preview" aria-hidden="true">
            <div className="preview-header">
              <span className="preview-icon">▦</span>
              <div><strong>Seu estoque</strong><small>Uma visão mais clara do seu negócio</small></div>
              <span className="preview-dots">•••</span>
            </div>
            <div className="preview-line"><span className="preview-product">▣</span><span><b>Produtos organizados</b><small>Seu catálogo sempre à mão</small></span><i>✓</i></div>
            <div className="preview-line"><span className="preview-product alternate">⌁</span><span><b>Mais praticidade</b><small>Encontre itens pelo código de barras</small></span><i>✓</i></div>
          </div>
        </div>
        <div className="art-footer"><span>✳</span> Simplicidade para o seu dia a dia.</div>
      </aside>

      <main className="login-main">
        <Logo className="mobile-logo" />
        <div className="login-content">
          <div className="login-form-icon" aria-hidden="true">↗</div>
          <div className="login-welcome">BEM-VINDO DE VOLTA</div>
          <h2>Bom ter você aqui.</h2>
          <p>Acesse sua conta para continuar.</p>

          <form className="login-card" onSubmit={onLogin}>
            <label htmlFor="login-email">E-mail</label>
            <input id="login-email" name="email" type="email" placeholder="voce@loja.com" required autoComplete="username" />

            <label htmlFor="login-password">Senha</label>
            <span className="password-field">
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Digite sua senha" required autoComplete="current-password" />
              <button type="button" className="password-toggle" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </span>

            {error && <div className="error" role="alert">{error}</div>}
            {error === 'Não foi possível conectar à API.' && (
              <button type="button" className="retry-connection" onClick={() => window.location.reload()}>
                Tentar novamente
              </button>
            )}
            <button className="primary login-button" type="submit">Entrar na minha conta <span aria-hidden="true">→</span></button>
          </form>
          <div className="login-support">Seu estoque mais organizado começa aqui. <span>✳</span></div>
        </div>
        <div className="login-footer">© Estoque.simples · <DeveloperCredit /></div>
      </main>
    </div>
  )
}
