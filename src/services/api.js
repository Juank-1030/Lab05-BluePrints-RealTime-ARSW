const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  listByAuthor(author) {
    return request(`/api/blueprints?author=${encodeURIComponent(author)}`)
  },

  getBlueprint(author, name) {
    return request(`/api/blueprints/${encodeURIComponent(author)}/${encodeURIComponent(name)}`)
  },

  createBlueprint(author, name) {
    return request('/api/blueprints', {
      method: 'POST',
      body: JSON.stringify({ author, name, points: [] }),
    })
  },

  saveBlueprint(author, name, points) {
    return request(`/api/blueprints/${encodeURIComponent(author)}/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify({ points }),
    })
  },

  deleteBlueprint(author, name) {
    return request(`/api/blueprints/${encodeURIComponent(author)}/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    })
  },
}
