// Se aplica antes de las hojas de estilo para evitar un destello al recargar.
{
  let saved
  try { saved=localStorage.getItem('studio.theme') } catch {}
  document.documentElement.dataset.theme=['light','dark'].includes(saved)
    ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
