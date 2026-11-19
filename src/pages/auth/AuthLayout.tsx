import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { Activity } from '@cosmemilton/ui/icons'
import { CmButton, CmInput } from '@cosmemilton/ui/client'
import { CmAuthLayout, CmRow } from '@cosmemilton/ui/server'
import { useCmTheme } from '@cosmemilton/ui/theme'
import { ThemeMenu } from '../../components/ThemeMenu'
import { basePath } from '../../deployment'

const auroraLoginArt = {
  backgroundImage: `${basePath}login-v1-aurora-claro.webp`,
  artworkImage: `${basePath}login-v2-aurora-claro.webp`,
}

const loginArtByTheme = new Map([
  ['cm-v4-aurora', auroraLoginArt],
  ['cm-v4-light', { backgroundImage: `${basePath}login-v1-claro.webp`, artworkImage: `${basePath}login-v2-claro.webp` }],
  ['cm-v4-dark', { backgroundImage: `${basePath}login-v1-aurora.webp`, artworkImage: `${basePath}login-v2-ribbon.webp` }],
])

export function useLoginArtwork() {
  const { theme } = useCmTheme()
  return loginArtByTheme.get(theme.name) ?? auroraLoginArt
}

type AuthLayoutProps = {
  title: string
  description?: string
  children: ReactNode
  loginVersion?: 'LoginV1' | 'LoginV2'
  eyebrow?: string
  icon?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, description, children, loginVersion, eyebrow, icon, actions, footer }: AuthLayoutProps) {
  const split = loginVersion === 'LoginV2'
  const art = useLoginArtwork()

  useEffect(() => {
    document.title = `${loginVersion ?? title} | Aurora Ops`
  }, [loginVersion, title])

  return (
    <CmAuthLayout
      title={title}
      description={description}
      eyebrow={eyebrow}
      icon={icon}
      brand={{ title: 'Aurora Ops', icon: <Activity size={20} /> }}
      layout={split ? 'split' : 'centered'}
      appearance={loginVersion ? 'glass' : 'plain'}
      backgroundImage={loginVersion === 'LoginV1' ? art.backgroundImage : undefined}
      artworkImage={split ? art.artworkImage : undefined}
      actions={actions}
      footer={loginVersion ? (
        <CmRow align="center" justify="between" gap="xs" wrap>
          {footer}
          <ThemeMenu className="cm-auth__theme-menu" />
        </CmRow>
      ) : footer}
    >
      {children}
    </CmAuthLayout>
  )
}

type AuthPasswordInputProps = Omit<ComponentProps<typeof CmInput>, 'type' | 'endButton'> & { externalLabel?: boolean }

export function AuthPasswordInput({ disabled, autoComplete, label = 'Senha', externalLabel, ...props }: AuthPasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <CmInput
      {...props}
      label={externalLabel ? undefined : label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      disabled={disabled}
      spellCheck={false}
      autoCapitalize="none"
      endButton={
        <CmButton
          type="button" variant="ghost" size="sm" className="cm-auth__password-toggle"
          disabled={disabled} aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
          onClick={() => setVisible(value => !value)}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </CmButton>
      }
    />
  )
}
