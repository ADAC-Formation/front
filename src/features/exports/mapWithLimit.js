// Applique `fn` à chaque élément avec au plus `limit` appels en cours, et rend les résultats dans l'ordre des
// éléments. Rejette dès qu'un appel échoue (E4 : tout ou rien) ; les appels déjà partis vont à leur terme,
// aucun nouveau ne part.
export async function mapWithLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0
  let failed = false

  const worker = async () => {
    while (!failed && next < items.length) {
      const index = next
      next += 1
      try {
        results[index] = await fn(items[index], index)
      } catch (error) {
        failed = true
        throw error
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, worker)
  await Promise.all(workers)
  return results
}
