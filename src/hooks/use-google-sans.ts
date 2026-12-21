import { useEffect } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap'

// Apple devices render the system font, which comes first in styles.css. The
// rest get the font after start: a <link> in the static <head> would hold back
// the first paint until Google answers.
export const useGoogleSans = () => {
  useEffect(() => {
    if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return
    if (document.querySelector(`link[href="${FONT_URL}"]`)) return

    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FONT_URL
    document.head.append(link)
  }, [])
}
