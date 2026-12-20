// Compatibility entry for a previously cached questionnaire. No authentication here.
export function beginAdmin() {
  const url = new URL('/open.html', location.origin)
  if (new URLSearchParams(location.search).has('u') || location.hash.includes('user')) url.search = '?u'
  if (!new URLSearchParams(location.search).has('aromd_refresh')) {
    location.replace(url.href)
    return
  }
  const link = document.createElement('a')
  link.href = url.href
  link.textContent = '이전 화면이 남아 있어요. 여기를 눌러 다시 열어 주세요.'
  ;(document.getElementById('app') || document.body).replaceChildren(link)
}
