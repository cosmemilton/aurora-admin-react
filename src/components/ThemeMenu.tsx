import { CmButton, CmDropdownMenu } from '@cosmemilton/ui/client'
import { Palette } from '@cosmemilton/ui/icons'
import { useCmTheme } from '@cosmemilton/ui/theme'
import { themes } from '../layout/themes'

export function ThemeMenu({ className }: { className?: string }) {
  const { theme, setThemeByName } = useCmTheme()
  const currentTheme = themes.find(item => item.id === theme.name)

  return (
    <CmDropdownMenu
      keyboardNavigation
      dismissOnEscape
      trigger={({ ref, toggle, open, onKeyDown }) => (
        <CmButton
          ref={ref}
          type="button"
          variant="ghost"
          iconOnly
          className={className}
          aria-label={`Tema atual: ${currentTheme?.label ?? theme.name}`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={toggle}
          onKeyDown={onKeyDown}
          icon={<Palette size={18} aria-hidden="true" />}
        />
      )}
      items={themes.map(item => ({
        id: item.id,
        label: item.label,
        icon: <item.icon size={16} aria-hidden="true" />,
        shortcut: item.id === theme.name ? 'Atual' : undefined,
        onSelect: () => setThemeByName(item.id),
      }))}
    />
  )
}
