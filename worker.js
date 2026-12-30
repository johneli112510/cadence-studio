import { onRequest as books } from './functions/api/books.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/books') return books({ request, env })
    if (pathname.startsWith('/api/')) {
      return Response.json({ error: 'Unknown API route.' }, { status: 404 })
    }
    return env.ASSETS.fetch(request)
  }
}
