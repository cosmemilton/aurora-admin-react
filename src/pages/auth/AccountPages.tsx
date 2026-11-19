import { useId, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ContactRound, FileSearch, LifeBuoy, UserRoundPlus } from '@cosmemilton/ui/icons'
import { CmButton, CmInput, useCmToast } from '@cosmemilton/ui/client'
import { CmForm, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { maxUsernameLength, minPasswordLength, minUsernameLength, useAuth, usernamePattern } from '../../auth/auth'
import { APP_PATHS, getLoginPath } from '../../auth/paths'
import { AppLink } from '../../components/AppLink'
import { AuthLayout, AuthPasswordInput } from './AuthLayout'

const passwordHint = `Use pelo menos ${minPasswordLength} caracteres.`

function getInput(form: HTMLFormElement, name: string) {
  const input = form.elements.namedItem(name)
  if (!(input instanceof HTMLInputElement)) throw new Error(`Campo de acesso ausente: ${name}`)
  return input
}

function useAccountForm() {
  const { toast } = useCmToast()
  const [invalidField, setInvalidField] = useState('')

  function invalidate(input: HTMLInputElement, message: string) {
    setInvalidField(input.name)
    input.focus()
    toast(message, { tone: 'danger' })
  }

  function reportFailure(error: unknown) {
    const message = error instanceof Error ? error.message : 'A operação falhou. Tente novamente.'
    toast(message, { tone: 'danger' })
  }

  return {
    toast, invalidate, reportFailure,
    clear: () => setInvalidField(''),
    invalid: (name: string) => invalidField === name || undefined,
  }
}

function BackToLogin() {
  const { state } = useLocation()
  return <Link className="cm-auth-link" to={getLoginPath(state)} state={state}>Voltar ao login</Link>
}

function NewPasswordInput({ label, invalid }: { label: string; invalid?: boolean }) {
  const hintId = useId()
  return (
    <CmStack gap="xs">
      <AuthPasswordInput name="password" label={label} autoComplete="new-password" minLength={minPasswordLength}
        aria-describedby={hintId} aria-invalid={invalid} required />
      <CmText id={hintId} size="sm" tone="muted" spacing="none">{passwordHint}</CmText>
    </CmStack>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const formStatus = useAccountForm()
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const name = getInput(form, 'name')
    const email = getInput(form, 'email')
    const username = getInput(form, 'username')
    const password = getInput(form, 'password')
    const trimmedUsername = username.value.trim()

    if (!name.value.trim()) return formStatus.invalidate(name, 'Informe seu nome completo.')
    if (!email.validity.valid) return formStatus.invalidate(email, 'Informe um endereço de e-mail válido.')
    if (
      trimmedUsername.length < minUsernameLength ||
      trimmedUsername.length > maxUsernameLength ||
      !usernamePattern.test(trimmedUsername)
    ) {
      return formStatus.invalidate(username,
        `Use de ${minUsernameLength} a ${maxUsernameLength} caracteres no usuário, com letras sem acentos, números, ponto, hífen ou sublinhado.`)
    }
    if (password.value.length < minPasswordLength) return formStatus.invalidate(password, passwordHint)

    setSaving(true)
    try {
      await register({ name: name.value, email: email.value, username: trimmedUsername, password: password.value })
      formStatus.toast('Conta criada. Entre com seu usuário e senha.', { tone: 'success' })
      navigate(getLoginPath(state), { replace: true, state: { ...state, identifier: trimmedUsername } })
    } catch (error) {
      formStatus.reportFailure(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthLayout title="Crie sua conta"
      description="Cadastre seus dados para acessar o Aurora Ops neste navegador."
      icon={<UserRoundPlus size={21} aria-hidden="true" />} footer={<BackToLogin />}>
      <CmForm className="cm-auth-form" surface="plain" gap="sm" onSubmit={submit} onChange={formStatus.clear} noValidate>
        <CmInput name="name" label="Nome completo" autoComplete="name" required aria-invalid={formStatus.invalid('name')} />
        <CmInput name="email" type="email" label="E-mail" autoComplete="email" required aria-invalid={formStatus.invalid('email')} />
        <CmInput name="username" label="Usuário" autoComplete="username" autoCapitalize="none" spellCheck={false}
          maxLength={maxUsernameLength} required aria-invalid={formStatus.invalid('username')} />
        <NewPasswordInput label="Senha" invalid={formStatus.invalid('password')} />
        <CmButton type="submit" tone="primary" size="lg" fullWidth loading={saving} loadingLabel="Criando conta"
          trailingIcon={<ArrowRight size={18} aria-hidden="true" />}>Criar conta</CmButton>
      </CmForm>
    </AuthLayout>
  )
}

export function RecoverEmailPage() {
  const { findRegisteredEmail } = useAuth()
  const { state } = useLocation()
  const formStatus = useAccountForm()
  const [maskedEmail, setMaskedEmail] = useState<string | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const username = getInput(event.currentTarget, 'username')
    if (!username.value.trim()) return formStatus.invalidate(username, 'Informe seu nome de usuário.')

    try {
      const email = findRegisteredEmail(username.value)
      setMaskedEmail(email)
      if (!email) formStatus.toast('Nenhuma conta com esse usuário foi encontrada neste navegador.', { tone: 'warning' })
    } catch (error) {
      formStatus.reportFailure(error)
    }
  }

  return (
    <AuthLayout title="Recuperar e-mail"
      description="Informe o usuário para conferir uma parte do e-mail vinculado à conta neste navegador."
      icon={<ContactRound size={21} aria-hidden="true" />} footer={<BackToLogin />}>
      <CmForm className="cm-auth-form" surface="plain" onSubmit={submit} noValidate onChange={() => {
        formStatus.clear()
        setMaskedEmail(null)
      }}>
        <CmInput name="username" label="Usuário" autoComplete="username" autoCapitalize="none" spellCheck={false}
          required aria-invalid={formStatus.invalid('username')} />
        <CmButton type="submit" tone="primary" size="lg" fullWidth>Consultar e-mail</CmButton>
        {maskedEmail && (
          <CmStack role="status" surface="muted" radius="md" padding="md" gap="xs">
            <CmText tone="muted" size="sm" spacing="none">E-mail vinculado</CmText>
            <CmText weight="semibold" spacing="none" wrap="anywhere">{maskedEmail}</CmText>
          </CmStack>
        )}
        <Link className="cm-auth-link" to={APP_PATHS.recoverPassword} state={state}>Esqueci minha senha</Link>
      </CmForm>
    </AuthLayout>
  )
}

export function RecoverPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const { state } = useLocation()
  const formStatus = useAccountForm()
  const [resetLink, setResetLink] = useState<string | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = getInput(event.currentTarget, 'email')
    if (!email.validity.valid) return formStatus.invalidate(email, 'Informe um endereço de e-mail válido.')

    try {
      const token = requestPasswordReset(email.value)
      setResetLink(token ? `${APP_PATHS.setPassword}?token=${encodeURIComponent(token)}` : null)
      if (token) formStatus.toast('Link de recuperação gerado.', { tone: 'success' })
      else formStatus.toast('Nenhuma conta com esse e-mail foi encontrada neste navegador.', { tone: 'warning' })
    } catch (error) {
      formStatus.reportFailure(error)
    }
  }

  return (
    <AuthLayout title="Recuperar senha"
      description="Informe o e-mail da sua conta para gerar um link de recuperação neste navegador."
      icon={<LifeBuoy size={21} aria-hidden="true" />} footer={<BackToLogin />}>
      <CmForm className="cm-auth-form" surface="plain" onSubmit={submit} noValidate onChange={() => {
        formStatus.clear()
        setResetLink(null)
      }}>
        <CmInput name="email" type="email" label="E-mail cadastrado" autoComplete="email" required
          aria-invalid={formStatus.invalid('email')} />
        <CmButton type="submit" tone="primary" size="lg" fullWidth>Gerar link de recuperação</CmButton>
        {resetLink ? (
          <CmStack surface="muted" radius="md" padding="md" gap="xs">
            <CmText tone="muted" size="sm" spacing="none">Link da demonstração. Válido por 30 minutos e para um único uso.</CmText>
            <Link className="cm-auth-link" to={resetLink} state={state}>Abrir link para cadastrar nova senha</Link>
          </CmStack>
        ) : (
          <CmText size="sm" tone="muted" spacing="none">Na demonstração, o link aparece aqui após a consulta.</CmText>
        )}
        <Link className="cm-auth-link" to={APP_PATHS.recoverEmail} state={state}>Esqueci meu e-mail</Link>
      </CmForm>
    </AuthLayout>
  )
}

function PasswordForm({ token }: { token: string }) {
  const { canResetPassword, resetPassword } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const formStatus = useAccountForm()
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const password = getInput(form, 'password')
    const confirmation = getInput(form, 'confirmation')
    if (password.value.length < minPasswordLength) return formStatus.invalidate(password, passwordHint)
    if (confirmation.value !== password.value) return formStatus.invalidate(confirmation, 'As senhas precisam ser iguais.')

    setSaving(true)
    try {
      await resetPassword(token, password.value)
      formStatus.toast('Senha salva. Entre com a nova senha.', { tone: 'success' })
      navigate(getLoginPath(state), { replace: true, state: { ...state, identifier: '' } })
    } catch (error) {
      formStatus.reportFailure(error)
      if (!canResetPassword(token)) navigate(APP_PATHS.setPassword, { replace: true, state })
    } finally {
      setSaving(false)
    }
  }

  return (
    <CmForm className="cm-auth-form" surface="plain" onSubmit={submit} onChange={formStatus.clear} noValidate>
      <NewPasswordInput label="Nova senha" invalid={formStatus.invalid('password')} />
      <AuthPasswordInput name="confirmation" label="Confirmar nova senha" autoComplete="new-password"
        required aria-invalid={formStatus.invalid('confirmation')} />
      <CmButton type="submit" tone="primary" size="lg" fullWidth loading={saving} loadingLabel="Salvando senha">
        Salvar nova senha
      </CmButton>
    </CmForm>
  )
}

export function SetPasswordPage() {
  const [search] = useSearchParams()
  const { canResetPassword } = useAuth()
  const { state } = useLocation()
  const token = search.get('token') ?? ''
  const validToken = canResetPassword(token)

  return (
    <AuthLayout title="Cadastrar nova senha"
      description={validToken
        ? 'Defina a senha que você vai usar para entrar na sua conta.'
        : 'Solicite um link válido de recuperação para cadastrar uma nova senha.'}
      icon={<LifeBuoy size={21} aria-hidden="true" />} footer={<BackToLogin />}>
      {validToken ? <PasswordForm key={token} token={token} /> : (
        <Link className="cm-auth-link" to={APP_PATHS.recoverPassword} state={state}>Solicitar link de recuperação</Link>
      )}
    </AuthLayout>
  )
}

export function NotFoundPage() {
  const { user } = useAuth()
  return (
    <AuthLayout eyebrow="Erro 404" title="Página não encontrada"
      description="Confira o endereço ou volte para uma página do Aurora Ops."
      icon={<FileSearch size={21} aria-hidden="true" />}>
      <CmRow>
        <AppLink href={user ? APP_PATHS.dashboard : APP_PATHS.loginV1} variant="button" tone="primary">
          {user ? 'Voltar ao dashboard' : 'Ir para o login'}
        </AppLink>
      </CmRow>
    </AuthLayout>
  )
}
