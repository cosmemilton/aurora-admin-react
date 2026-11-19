import { CmNativeSelect } from '@cosmemilton/ui/server'

type StatusFilterProps = {
  id: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
  allValue?: string
}

export function StatusFilter({ id, value, options, onChange, allValue = '' }: StatusFilterProps) {
  return (
    <CmNativeSelect label="Situação" id={id} value={value} onChange={event => onChange(event.target.value)}
      options={[{ value: allValue, label: 'Todas as situações' }, ...options]} />
  )
}
