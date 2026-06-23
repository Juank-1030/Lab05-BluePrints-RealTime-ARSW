export function calculateTotalPoints(blueprintsList) {
  return blueprintsList.reduce((sum, bp) => sum + (bp.totalPoints ?? bp.points.length), 0)
}

export function formatBlueprint(bp) {
  return {
    author: bp.author,
    name: bp.name,
    points: bp.points || [],
    totalPoints: bp.totalPoints ?? (bp.points || []).length,
  }
}
