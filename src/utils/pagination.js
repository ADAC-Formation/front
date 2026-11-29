// Découpe une liste en pages, côté client (F26). La page demandée est ramenée entre 1 et le nombre
// de pages : une liste qui rétrécit affiche sa dernière page plutôt qu'une page vide.
export function paginate(items, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(Math.max(page, 1), pageCount)
  const start = (currentPage - 1) * pageSize
  return { items: items.slice(start, start + pageSize), page: currentPage, pageCount }
}
