const fs = require('node:fs')
const path = require('node:path')

process.env.SCHOOL_DEMO_BUILD = '1'
const { renderPage } = require('./site')

const root = __dirname
const output = path.join(root, 'dist')
const template = fs.readFileSync(path.join(root, 'page-template.html'), 'utf8')
const pages = ['index:home','profil:profil','akademik:akademik','siswa:siswa','informasi:informasi','fasilitas:fasilitas','berita:berita','galeri:galeri','pendaftaran:pendaftaran','kontak:kontak']
const htmlFiles = ['admin.html','login.html','register.html']
const assets = ['styles.css','interactions.js','demo-store.js','cms-render.js','demo-public.js','admin.css','admin.js','login.css','login.js','register.js','demo-content.json']
const markDemo = html => html.replace('<html lang="id">', '<html lang="id" data-school-demo="true">')

fs.rmSync(output, { recursive: true, force: true })
fs.mkdirSync(path.join(output, 'assets', 'images'), { recursive: true })
for (const entry of pages) {
  const [name, key] = entry.split(':')
  const { title, html } = renderPage(key)
  const page = template.replace('{{PAGE}}', key).replace('{{TITLE}}', title).replace('{{CONTENT}}', html)
  fs.writeFileSync(path.join(output, name + '.html'), markDemo(page))
}
for (const name of htmlFiles) {
  const page = fs.readFileSync(path.join(root, name), 'utf8')
  fs.writeFileSync(path.join(output, name), markDemo(page))
}
for (const name of assets) fs.copyFileSync(path.join(root, name), path.join(output, name))
fs.copyFileSync(path.join(root, 'assets', 'favicon.svg'), path.join(output, 'assets', 'favicon.svg'))
fs.cpSync(path.join(root, 'assets', 'images'), path.join(output, 'assets', 'images'), { recursive: true })

console.log('Demo statis siap di ' + output)
console.log('Data awal berasal dari demo-content.json. Akun server, API, dan aplikasi mobile tidak ikut.')
