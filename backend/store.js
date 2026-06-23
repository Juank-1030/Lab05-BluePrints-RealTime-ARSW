const blueprints = {}

export function save(author, name, points) {
  if (!blueprints[author]) blueprints[author] = {}
  blueprints[author][name] = { points: [...points] }
}

export function findById(author, name) {
  const bp = blueprints[author]?.[name]
  return bp ? [...bp.points] : null
}

export function listByAuthor(author) {
  const authorBlueprints = blueprints[author]
  if (!authorBlueprints) return []
  return Object.entries(authorBlueprints).map(([name, data]) => ({
    author, name,
    points: data.points,
    totalPoints: data.points.length,
  }))
}

export function remove(author, name) {
  if (!blueprints[author]) return
  delete blueprints[author][name]
  if (Object.keys(blueprints[author]).length === 0) {
    delete blueprints[author]
  }
}
