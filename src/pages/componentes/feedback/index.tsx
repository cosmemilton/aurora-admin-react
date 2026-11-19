import { withSource } from '../source'
import { navigation } from './navigation'
import { overlays } from './overlays'
import { status } from './status'
import { references } from './referencias'

export const examples = {
  ...references,
  ...withSource('feedback/navigation.tsx', navigation),
  ...withSource('feedback/overlays.tsx', overlays),
  ...withSource('feedback/status.tsx', status),
}
