const fs = require('fs');
const path = require('path');
const { renderPage } = require('./site.js');

const pages = ['index:home', 'profil:profil', 'akademik:akademik', 'siswa:siswa', 'informasi:informasi', 'fasilitas:fasilitas', 'berita:berita', 'galeri:galeri', 'pendaftaran:pendaftaran', 'kontak:kontak'];
const template = fs.readFileSync(path.join(__dirname, 'page-template.html'), 'utf8');

for (const entry of pages) {
  const [filename, key] = entry.split(':');
  const { title, html } = renderPage(key);
  const output = template.replace('{{PAGE}}', key).replace('{{TITLE}}', title).replace('{{CONTENT}}', html);
  fs.writeFileSync(path.join(__dirname, `${filename}.html`), output);
  console.log(`Built ${filename}.html`);
}
