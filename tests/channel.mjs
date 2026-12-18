// A preview served from / locally can opt into the same checks with PREVIEW=1.
// Never pick the first matching localStorage key: stable saves may also exist.
export function channel(url) {
  const preview = process.env.PREVIEW === '1' || new URL(url).pathname.split('/').includes('preview')
  const prefix = preview ? 'redline96.preview.' : 'redline96.'
  return {
    preview,
    profile: prefix + 'urdibai.1',
    traces: prefix + 'traces.1',
    duels: prefix + 'duels.v1',
    dyno: preview ? 'r96.preview.dyno.v1.' : 'r96.dyno.v1.',
  }
}
