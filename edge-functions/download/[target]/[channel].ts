import { downloadEnv, type EdgeOneEnv } from '../../env.ts'
import { handleDownload } from '../../../worker/download.ts'
import { edgeOneSnapshotKey } from '../../../worker/snapshot.ts'

interface Context {
  request: Request
  params: { target?: string; channel?: string }
  env?: EdgeOneEnv
}

export function onRequest(context: Context): Promise<Response> {
  try {
    return handleDownload(context.request, downloadEnv(context.env), context.params.target ?? '', context.params.channel ?? '', edgeOneSnapshotKey)
  } catch {
    return Promise.resolve(new Response('Download storage unavailable', { status: 503 }))
  }
}
