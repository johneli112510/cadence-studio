import {access} from './access.js'
import { onRequest as books } from './functions/api/books.js'

export default {
  async fetch(request, env, ctx) {
    return access(request,env,async policy=>{
    const { pathname } = new URL(request.url)
    if (['/api/books','/api/scores','/api/private-scores'].includes(pathname)) return books({ request, env, policy })
    if (pathname.startsWith('/api/')) {
      return Response.json({ error: 'Unknown API route.' }, { status: 404 })
    }
    return env.ASSETS.fetch(request)
    },ctx)
  }
}


