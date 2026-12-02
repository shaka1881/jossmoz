const photos = {
  'accompagnement-cercle': [1600, 1067, 'JossMoz à l’écoute, assis au milieu du cercle pendant une retraite Voice Temple'],
  'appel-du-divin': [480, 270, 'JossMoz à la guitare sur la miniature de L’Appel du divin'],
  'the-sound-of-yoga': [800, 800, 'Pochette de The Sound of Yoga, album de JossMoz'],
  'cercle-chant-collectif': [1600, 1067, 'JossMoz chante avec les participants d’un cercle de chant'],
  'retraite-ecoute-collective': [1600, 1067, 'Les participants écoutent ensemble, assis près des fenêtres pendant une retraite Voice Temple'],
  'retraite-partage': [1600, 1067, 'Des participantes se retrouvent et sourient pendant une retraite Voice Temple'],
  'retraite-pratique-vocale': [1600, 1067, 'Les participants d’une retraite Voice Temple lèvent les bras pendant une pratique collective'],
  'portrait-yeux-fermes': [1073, 1080, 'Portrait de JossMoz, les yeux fermés dans une lumière dorée'],
  'guitare-cascade': [1600, 1067, 'JossMoz joue de la guitare devant une cascade'],
  'cercle-panoramique': [1600, 1067, 'Les participants assis en cercle autour de JossMoz lors d’une retraite Voice Temple'],
  'handpan-retraite': [1600, 1067, 'JossMoz joue du handpan lors d’une retraite Voice Temple'],
  'bougie-retraite': [1600, 1067, 'Une bougie au premier plan pendant une rencontre Voice Temple'],
  'harmonium-scene': [1600, 1067, 'JossMoz chante en jouant de l’harmonium'],
  'portrait-souriant': [1600, 1067, 'Portrait de JossMoz souriant, en lumière chaude'],
  'portrait-soleil': [1600, 1066, 'Portrait de JossMoz au soleil couchant'],
  'retraite': [1600, 1066, 'Participants réunis pour une retraite Voice Temple'],
  'guitare': [866, 1300, 'JossMoz chante avec sa guitare'],
  'cercles': [1600, 1067, 'JossMoz anime un cercle de chant'],
  'coquelicots': [1300, 1300, 'JossMoz joue de la guitare dans un champ de coquelicots'],
  'voyage': [1600, 1067, 'Une bougie allumée pendant une rencontre Voice Temple'],
  'instruments': [1600, 1067, 'JossMoz chante et joue sur scène'],
  'retraite-rencontre': [1600, 1067, 'JossMoz et une participante au milieu du cercle'],
  'portrait-guitare': [1040, 1300, 'Portrait de JossMoz avec sa guitare'],
  'retraite-mouvement': [1600, 1066, 'Les participants se mettent en mouvement lors d’une retraite Voice Temple'],
  'retraite-mains': [1600, 1066, 'Des mains réunies au cours d’une rencontre Voice Temple']
}

const column = '(max-width: 800px) 90vw, (max-width: 1490px) 44vw, 650px'

export function photo(name, { className = '', sizes = column, priority = false } = {}) {
  const [width, height, alt] = photos[name]
  const variants = [...new Set([480, 800, 1200, 1600].map(size => Math.min(size, width)))]
  const path = size => `/images/${name}-${size}.webp`
  const srcset = variants.map(size => `${path(size)} ${size}w`).join(', ')
  return `<img class="${className}" src="${path(variants.at(-1))}" srcset="${srcset}" sizes="${sizes}"
    alt="${alt}" width="${width}" height="${height}" decoding="async" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`
}

export function photoBand(name) {
  return `<figure class="photo-band photo-band--${name}">${photo(name, { sizes: '100vw' })}</figure>`
}
