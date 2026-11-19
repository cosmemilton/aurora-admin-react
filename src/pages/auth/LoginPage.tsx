import { useId, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CmButton, CmInput, useCmToast } from '@cosmemilton/ui/client'
import { ArrowRight, ArrowUpRight, UserRound } from '@cosmemilton/ui/icons'
import { CmForm, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { demoCredentials, useAuth } from '../../auth/auth'
import { APP_PATHS, getReturnPath } from '../../auth/paths'
import { AuthLayout, AuthPasswordInput } from './AuthLayout'

export function LoginV1() {
  return <LoginPage version="LoginV1" />
}

export function LoginV2() {
  return <LoginPage version="LoginV2" />
}

function LoginPage({ version }: { version: 'LoginV1' | 'LoginV2' }) {
  const { login } = useAuth()
  const { toast } = useCmToast()
  const location = useLocation()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [invalidField, setInvalidField] = useState<'identifier' | 'password' | null>(null)
  const identifier = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const identifierId = useId()
  const passwordId = useId()
  const split = version === 'LoginV2'
  const alternateLayout = split ? APP_PATHS.loginV1 : APP_PATHS.loginV2
  const loginState = location.state as { identifier?: unknown } | null
  const accountState = { ...loginState, loginVersion: version }
  const prefilledIdentifier = typeof loginState?.identifier === 'string' ? loginState.identifier : undefined

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const values = new FormData(event.currentTarget)
    const enteredIdentifier = String(values.get('identifier') ?? '').trim()
    const enteredPassword = String(values.get('password') ?? '')
    if (!enteredIdentifier || !enteredPassword) {
      setInvalidField(enteredIdentifier ? 'password' : 'identifier')
      const field = enteredIdentifier ? password : identifier
      field.current?.focus()
      toast(enteredIdentifier ? 'Informe sua senha.' : 'Informe seu usuário ou e-mail.', { tone: 'danger' })
      return
    }

    setInvalidField(null)
    setPending(true)
    try {
      await login(enteredIdentifier, enteredPassword)
      navigate(getReturnPath(location.state), { replace: true })
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Tente novamente em instantes.', {
        title: 'Não foi possível entrar', tone: 'danger',
      })
      password.current?.select()
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      loginVersion={version}
      title={split ? 'Entre na sua conta' : 'Entrar no Aurora Ops'}
      actions={
        <Link to={{ pathname: alternateLayout, search: location.search, hash: location.hash }}
          state={location.state} className="cm-auth__switch">
          {split ? 'LoginV1' : 'LoginV2'}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      }
      footer={
        <CmText size="sm" tone="muted" spacing="none">
          {!split && 'Ainda não tem uma conta? '}
          <Link to={APP_PATHS.register} state={accountState}>Inscreva-se</Link>
        </CmText>
      }
    >
      <CmForm surface="plain" gap="md" className="cm-auth-form" onSubmit={submit} noValidate>
        <CmStack gap="xs">
          <CmText as="label" htmlFor={identifierId} className="cm-auth__field-label" size="sm" weight="semibold" spacing="none">
            Usuário ou e-mail
          </CmText>
          <CmInput
            id={identifierId} ref={identifier} density="comfortable" name="identifier" autoComplete="username"
            defaultValue={prefilledIdentifier ?? demoCredentials.identifier} autoCapitalize="none" spellCheck={false} required
            aria-invalid={invalidField === 'identifier' || undefined} onChange={() => setInvalidField(null)}
            startIcon={<UserRound size={17} aria-hidden="true" />}
          />
        </CmStack>
        <CmStack gap="xs">
          <CmText as="label" htmlFor={passwordId} className="cm-auth__field-label" size="sm" weight="semibold" spacing="none">
            Senha
          </CmText>
          <AuthPasswordInput
            id={passwordId} ref={password} density="comfortable" name="password" autoComplete="current-password" externalLabel
            defaultValue={prefilledIdentifier === undefined ? demoCredentials.password : ''} required
            aria-invalid={invalidField === 'password' || undefined} onChange={() => setInvalidField(null)}
          />
        </CmStack>
        <CmRow className="cm-auth__form-links" justify="between" gap="xs" wrap>
          <Link to={APP_PATHS.recoverEmail} state={accountState} className="cm-auth-link">
            {split ? 'Recuperar e-mail' : 'Esqueci meu e-mail'}
          </Link>
          <Link to={APP_PATHS.recoverPassword} state={accountState} className="cm-auth-link">
            {split ? 'Recuperar senha' : 'Esqueci minha senha'}
          </Link>
        </CmRow>
        <CmStack gap="sm">
          <CmButton
            className="cm-auth__submit" type="submit" tone="primary" size="lg" fullWidth
            loading={pending} loadingLabel="Entrando…"
            trailingIcon={<ArrowRight size={18} aria-hidden="true" />}
          >
            Entrar
          </CmButton>
          <CmText className="cm-auth__demo-hint" align="center" size="sm" tone="muted" spacing="none">
            Usuário <CmText as="code" family="mono" inline>{demoCredentials.identifier}</CmText>
            {' · Senha '}<CmText as="code" family="mono" inline>{demoCredentials.password}</CmText>
          </CmText>
        </CmStack>
      </CmForm>
    </AuthLayout>
  )
}
