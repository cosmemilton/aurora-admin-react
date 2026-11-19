import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/auth'
import { APP_PATHS, getReturnPath, legacyLoginRoutes } from './auth/paths'
import { AdminLayout } from './layout/AdminLayout'
import { navigation } from './navigation'
import { NotFoundPage, RecoverEmailPage, RecoverPasswordPage, RegisterPage, SetPasswordPage } from './pages/auth/AccountPages'
import { LoginV1, LoginV2 } from './pages/auth/LoginPage'
import { catalog } from './pages/componentes/catalog'
import { ComponentPage, IsolatedExample } from './pages/componentes/ComponentPage'

function RequireAuth() {
  const { user } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (user) return <Outlet />
  return <Navigate to={APP_PATHS.loginV1} state={{ returnTo: `${pathname}${search}${hash}` }} replace />
}

function GuestAccess() {
  const { user } = useAuth()
  const { state } = useLocation()
  return user ? <Navigate to={getReturnPath(state)} replace /> : <Outlet />
}

function RedirectLoginPath({ destination }: { destination: string }) {
  const { search, hash, state } = useLocation()
  return <Navigate to={{ pathname: destination, search, hash }} state={state} replace />
}

function RedirectLegacyPath() {
  const { pathname, search, hash } = useLocation()
  const legacyRoute = /^\/(dashboard|crm|erp|financeiro|servicos|relatorios|componentes|exemplo-isolado)(\/|$)/i.test(pathname)
  const destination = legacyRoute ? `${APP_PATHS.root}${pathname}${search}${hash}` : APP_PATHS.notFound
  return <Navigate to={destination} replace />
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to={APP_PATHS.root} replace />} />
        <Route path={APP_PATHS.root}>
          <Route index element={<Navigate to={APP_PATHS.dashboard} replace />} />
          {legacyLoginRoutes.map(({ path, destination }) => (
            <Route key={path} path={path} element={<RedirectLoginPath destination={destination} />} />
          ))}
          <Route element={<GuestAccess />}>
            <Route path={APP_PATHS.loginV1} element={<LoginV1 />} />
            <Route path={APP_PATHS.loginV2} element={<LoginV2 />} />
            <Route path={APP_PATHS.register} element={<RegisterPage />} />
          </Route>
          <Route path={APP_PATHS.recoverEmail} element={<RecoverEmailPage />} />
          <Route path={APP_PATHS.recoverPassword} element={<RecoverPasswordPage />} />
          <Route path={APP_PATHS.setPassword} element={<SetPasswordPage />} />
          <Route path={APP_PATHS.notFound} element={<NotFoundPage />} />
          <Route element={<RequireAuth />}>
            <Route path={`${APP_PATHS.isolatedExample}/:category/:slug/:mode`} element={<IsolatedExample />} />
            <Route element={<AdminLayout />}>
              {navigation.flatMap(group => group.pages.map(page => (
                <Route key={page.path} path={page.path} element={<page.component />} />
              )))}
              {catalog.map(item => <Route key={item.path} path={item.path} element={<ComponentPage item={item} />} />)}
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="*" element={<RedirectLegacyPath />} />
      </Routes>
    </AuthProvider>
  )
}
