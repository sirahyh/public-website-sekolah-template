// Terapkan konten ruang demo pada halaman publik sebelum interaksi halaman dipasang.
window.schoolDemoReady = (async () => {
  const demo = window.SchoolDemo
  const entry = document.createElement('a')
  entry.href = 'admin.html?demo=1'
  entry.textContent = 'Coba admin demo'
  document.querySelector('.footer-main .footer-links')?.append(entry)
  try {
    if (!demo?.enabled()) return
    const profile = demo.currentProfile()
    if (!profile) return
    const response = await fetch('demo-content.json', { cache: 'no-store' })
    if (!response.ok) throw Error('Data awal demo tidak tersedia.')
    const initial = await response.json()
    const content = await demo.loadContent(initial)
    const markup = window.SchoolRender.renderPublic(document.body.innerHTML, document.body.dataset.page, content)
    const next = new DOMParser().parseFromString('<!doctype html><html><body>' + markup + '</body></html>', 'text/html')
    for (const selector of ['.topbar', '.site-header', '#main-content', '.footer']) {
      const current = document.querySelector(selector)
      const updated = next.querySelector(selector)
      if (current && updated) current.replaceWith(updated)
    }
    const name = content.settings.schoolName.replace(/^Sekolah\s+/i, '')
    document.title = document.title.replaceAll('Cakrawala Nusantara', name)
    const banner = document.createElement('div')
    banner.className = 'demo-banner'
    const info = document.createElement('span')
    info.textContent = 'Pratinjau ' + profile.name + ' · hanya di browser ini'
    const back = document.createElement('a')
    back.href = 'admin.html?demo=1'
    back.textContent = 'Kembali ke admin →'
    banner.append(info, back)
    document.querySelector('.site-header')?.insertAdjacentElement('afterend', banner)
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
  } catch (error) {
    const warning = document.createElement('p')
    warning.className = 'demo-warning'
    warning.textContent = 'Pratinjau demo tidak dapat dimuat. Halaman menampilkan data awal.'
    document.body.prepend(warning)
    console.error(error)
  }
})()
