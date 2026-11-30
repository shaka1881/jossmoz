const share = document.querySelector('[data-share]')
if (share && navigator.clipboard) {
  share.hidden = false
  share.addEventListener('click', async () => {
    const status = document.querySelector('[data-share-status]')
    try {
      await navigator.clipboard.writeText(location.href)
      status.textContent = 'Lien copié.'
    } catch {
      status.textContent = 'Tu peux copier l’adresse depuis la barre du navigateur.'
    }
  })
}
