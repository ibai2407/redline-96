import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.urdibai.redline96',
  appName: 'REDLINE / 96',
  webDir: 'dist',
  android: { allowMixedContent: false, webContentsDebuggingEnabled: false },
  server: { hostname: 'redline96.localhost', androidScheme: 'https', cleartext: false },
}
export default config
