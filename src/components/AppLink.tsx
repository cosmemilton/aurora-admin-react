import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router-dom'
import { CmLink, type CmLinkProps } from '@cosmemilton/ui/server'

type RouterLinkProps = ComponentPropsWithoutRef<'a'> & { href: string }

export const RouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(function RouterLink({ href, ...props }, ref) {
  return <Link ref={ref} to={href} {...props} />
})

export function AppLink(props: Omit<CmLinkProps, 'linkComponent'>) {
  return <CmLink {...props} linkComponent={RouterLink} />
}
