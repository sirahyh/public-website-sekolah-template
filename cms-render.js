const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = value => /^(assets\/images\/|assets\/uploads\/)[\w./-]+$/.test(value || '') || /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value || '') ? esc(value) : 'assets/images/hero-campus.jpg';
const number = value => new Intl.NumberFormat('id-ID').format(Number(value) || 0);
const date = value => { const [y,m,d] = (value || '').split('-').map(Number); return y && m && d ? `${d} ${['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][m-1]} ${y}` : esc(value); };
const safeLink = value => /^(index|profil|akademik|siswa|informasi|fasilitas|berita|galeri|pendaftaran|kontak)\.html(#[\w-]+)?$/.test(value || '') ? esc(value) : 'informasi.html';

function elementRange(html, className) {
  const tags = /<([a-z][\w-]*)\b[^>]*\bclass="([^"]*)"[^>]*>/gi;
  let match;
  while ((match = tags.exec(html))) {
    if (!match[2].split(/\s+/).includes(className)) continue;
    const tag = match[1];
    const openEnd = tags.lastIndex;
    const endings = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
    endings.lastIndex = openEnd;
    let depth = 1, token;
    while ((token = endings.exec(html))) {
      depth += token[0].startsWith('</') ? -1 : 1;
      if (!depth) return { start: match.index, openEnd, closeStart: token.index, end: endings.lastIndex };
    }
    break;
  }
  return null;
}
function inner(html, className, markup) {
  const range = elementRange(html, className);
  return range ? html.slice(0, range.openEnd) + markup + html.slice(range.closeStart) : html;
}
function element(html, className, markup) {
  const range = elementRange(html, className);
  return range ? html.slice(0, range.start) + markup + html.slice(range.end) : html;
}
function attrOnClass(html, className, attribute, value) {
  const tags = /<([a-z][\w-]*)\b[^>]*\bclass="([^"]*)"[^>]*>/gi;
  let match;
  while ((match = tags.exec(html))) {
    if (!match[2].split(/\s+/).includes(className)) continue;
    const next = match[0].replace(new RegExp(`\\b${attribute}="[^"]*"`), `${attribute}="${value}"`);
    return html.slice(0, match.index) + next + html.slice(tags.lastIndex);
  }
  return html;
}

function annualCalendar(calendar) {
  const names=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const [startYear,startMonth]=calendar.startMonth.split('-').map(Number);
  const [endYear,endMonth]=calendar.endMonth.split('-').map(Number);
  const length=Math.max(1,Math.min(24,(endYear-startYear)*12+endMonth-startMonth+1));
  const months=Array.from({length},(_,index)=>{const day=new Date(Date.UTC(startYear,startMonth-1+index,1));return [day.getUTCFullYear(),day.getUTCMonth()];});
  const key=(year,month)=>`${year}-${String(month+1).padStart(2,'0')}`;
  const today=new Date().toISOString().slice(0,7);
  const selected=months.some(([year,month])=>key(year,month)===today)?today:key(...months[0]);
  const label=iso=>{const [year,month,day]=iso.split('-').map(Number);return `${day} ${names[month-1]} ${year}`;};
  const events=calendar.events.filter(item=>item[4]!=='archived');
  const inMonth=(item,year,month)=>item[0]<=`${key(year,month)}-31`&&item[1]>=`${key(year,month)}-01`;
  const typeOf=value=>['academic','exam','event','holiday'].includes(value)?value:'event';
  const cards=months.map(([year,month])=>{
    const monthKey=key(year,month),count=new Date(Date.UTC(year,month+1,0)).getUTCDate();
    const offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;
    const days=Array.from({length:offset},()=>'<span class="calendar-empty"></span>');
    for(let day=1;day<=count;day++){
      const iso=`${monthKey}-${String(day).padStart(2,'0')}`;
      const matches=events.filter(([from,to])=>from<=iso&&to>=iso);
      const dots=[...new Set(matches.map(item=>typeOf(item[3])))].map(type=>`<i class="dot ${type}"></i>`).join('');
      days.push(`<button type="button" class="calendar-day ${matches.length?'has-event':''}" data-calendar-month="${monthKey}" aria-label="${label(iso)}${matches.length?`: ${esc(matches.map(item=>item[2]).join(', '))}`:''}"><span>${day}</span><span class="day-dots">${dots}</span></button>`);
    }
    return `<article class="calendar-month ${monthKey===selected?'selected':''}" data-month-card="${monthKey}"><div class="calendar-month-head"><button type="button" data-calendar-month="${monthKey}">${names[month]} ${year}</button><span>${events.filter(item=>inMonth(item,year,month)).length} agenda</span></div><div class="calendar-weekdays"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span></div><div class="calendar-days">${days.join('')}</div></article>`;
  }).join('');
  const panels=months.map(([year,month])=>{
    const monthKey=key(year,month),items=events.filter(item=>inMonth(item,year,month));
    return `<div class="calendar-event-list" data-calendar-panel="${monthKey}" ${monthKey===selected?'':'hidden'}>${items.length?items.map(([from,to,title,type])=>`<article class="calendar-event"><span class="event-date ${typeOf(type)}">${esc(from.slice(8))}</span><div><small>${label(from)}${from===to?'':` – ${label(to)}`}</small><h4>${esc(title)}</h4></div></article>`).join(''):'<p class="muted">Belum ada agenda pada bulan ini.</p>'}</div>`;
  }).join('');
  return `<section class="calendar-feature" id="kalender-tahunan"><div class="container"><div class="calendar-intro"><span class="eyebrow">Kalender pendidikan · ${startYear}/${endYear}</span><h2>Kalender satu tahun ajaran.</h2><p>Hari penting, kegiatan sekolah, masa asesmen, dan libur dalam satu tampilan. Semua agenda di bawah adalah data dummy.</p></div><div class="calendar-layout"><div class="calendar-months">${cards}</div><aside class="calendar-aside"><div class="calendar-aside-head"><span>Agenda bulan terpilih</span><div><button type="button" id="calendar-prev" aria-label="Bulan sebelumnya">‹</button><strong id="calendar-current">${names[Number(selected.slice(5))-1]} ${selected.slice(0,4)}</strong><button type="button" id="calendar-next" aria-label="Bulan berikutnya">›</button></div></div>${panels}<div class="calendar-legend"><h4>Legenda</h4><span><i class="dot academic"></i> Akademik</span><span><i class="dot exam"></i> Asesmen</span><span><i class="dot event"></i> Kegiatan</span><span><i class="dot holiday"></i> Libur</span></div><div class="calendar-meta"><h4>Informasi kalender</h4><p><span>Periode</span><b>${names[startMonth-1]} ${startYear} – ${names[endMonth-1]} ${endYear}</b></p><p><span>Total agenda</span><b>${events.length} agenda</b></p><p><span>Total bulan</span><b>${length} bulan</b></p><p><span>Status</span><b>Data ilustratif</b></p></div></aside></div></div></section>`;
}

function renderPublic(html, page, data) {
  const { settings:s, home:h, profile:p, people:allPeople, subjects:allSubjects, achievements:allAchievements, activities:a, students:st, calendar, announcements:allAnnouncements, facilities:allFacilities, news:allNews, journal:allJournal, gallery:allGallery, admission:admissionData } = data;
  const visible = items => items.filter(item => item.status !== 'archived');
  const people=visible(allPeople),subjects=visible(allSubjects),achievements=visible(allAchievements),announcements=visible(allAnnouncements),facilities=visible(allFacilities),news=visible(allNews),journal=visible(allJournal),gallery=visible(allGallery);
  const calendarEvents=calendar.events.filter(item=>item[4]!=='archived');
  const admission={...admissionData,steps:visible(admissionData.steps)};
  const total = st.grades.reduce((sum,n) => sum + Number(n || 0), 0);
  const girls = Number(st.girls || 0), boys = Number(st.boys || 0);
  const femalePct = total ? Math.round(girls / total * 100) : 0;
  const malePct = total ? Math.round(boys / total * 100) : 0;
  const gradeSums = [0,1,2].map(i => st.grades.slice(i*6,i*6+6).reduce((sum,n) => sum + Number(n || 0),0));
  const shownGender = girls + boys;
  const upcoming = [...calendarEvents].sort((a,b)=>a[0].localeCompare(b[0])).filter(item=>item[1]>=new Date().toISOString().slice(0,10)).slice(0,4);
  const agendaItems = (upcoming.length?upcoming:calendarEvents.slice(0,4)).map(([start,,title])=>`<a class="agenda-item" href="informasi.html#kalender-tahunan"><time datetime="${esc(start)}"><strong>${esc(start.slice(8))}</strong><span>${esc(['JAN','FEB','MAR','APR','MEI','JUN','JUL','AGU','SEP','OKT','NOV','DES'][Number(start.slice(5,7))-1])}</span></time><div><b>${esc(title)}</b><small>${date(start)}</small></div><span class="arrow" aria-hidden="true">→</span></a>`).join('');
  const announcementItems = announcements.slice(0,3).map(item=>`<div class="notice-item"><span class="tag">Info</span><small>${date(item.date)}</small><h4>${esc(item.title)}</h4><p>${esc(item.description)}</p></div>`).join('');
  const journalPreview = journal.map(item=>`<article class="journal-card"><span class="eyebrow">Oleh ${esc(item.author)} · ${date(item.date)}</span><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p><a class="text-link" href="berita.html#${esc(item.id)}">Baca artikel <span class="arrow" aria-hidden="true">→</span></a></article>`).join('');
  html = html.replaceAll('Belajar hari ini, menginspirasi esok hari.', esc(s.tagline))
    .replaceAll('halo@cakrawala.example', esc(s.email))
    .replaceAll('021-0000-2026', esc(s.phone))
    .replaceAll('Jl. Pendidikan No. 18<br>Jakarta Selatan, Indonesia', esc(s.address))
    .replaceAll('Jl. Pendidikan No. 18, Jakarta Selatan, Indonesia', esc(s.address))
    .replaceAll('Senin–Jumat · 07.00–16.00 WIB', esc(s.hours))
    .replaceAll('Senin–Jumat, 07.00–16.00 WIB', esc(s.hours));
  html = inner(html,'topbar-inner',`<span>${esc(s.tagline)}</span><div class="topbar-right"><span>${esc(s.hours)}</span><strong>TA ${esc(admission.year)} DIBUKA</strong></div>`);
  html = inner(html,'footer-address',`${esc(s.address)}<br><br>${esc(s.email)}<br>${esc(s.phone)}`);
  html = html.replaceAll('Cakrawala Nusantara', esc(s.schoolName.replace(/^Sekolah\s+/i,'')));
  const brandWords = s.schoolName.replace(/^Sekolah\s+/i,'').trim().split(/\s+/);
  const brandName = `${esc(brandWords.shift() || 'Sekolah')}<br>${esc(brandWords.join(' ') || 'Indonesia')}`;
  html = html.replaceAll('CAKRAWALA<br>NUSANTARA', brandName);

  if (page === 'home') {
    html = attrOnClass(html, 'hero-bg', 'src', image(h.heroImage));
    html = inner(html, 'hero-content', `<span class="eyebrow">Selamat datang di ${esc(s.schoolName)}</span><h1>${esc(h.heroTitle)}</h1><p>${esc(h.heroDescription)}</p><div class="hero-actions"><a href="profil.html" class="btn btn-primary">Kenali Sekolah Kami <span class="arrow" aria-hidden="true">→</span></a><a href="pendaftaran.html" class="btn btn-outline">Informasi Pendaftaran <span class="arrow" aria-hidden="true">→</span></a></div>`);
    html = inner(html, 'welcome-photo', `<img src="${image(h.welcomeImage)}" alt="Potret ${esc(h.welcomeName)}" loading="lazy"><span>Sambutan Kepala Sekolah</span>`);
    html = inner(html, 'welcome-copy', `<span class="eyebrow">Dari kepala sekolah</span><h2 class="section-title">${esc(h.welcomeTitle)}</h2><p class="body-lead">“${esc(h.welcomeQuote)}”</p><p>${esc(h.welcomeBody)}</p><strong>${esc(h.welcomeName)}</strong><small>${esc(h.welcomeRole)}</small><a class="text-link" href="profil.html">Kenali cerita sekolah <span class="arrow" aria-hidden="true">→</span></a>`);
    html = inner(html, 'stats', `<div class="stat"><strong>18+</strong><span>Tahun bertumbuh bersama</span></div><div class="stat"><strong>${number(total)}</strong><span>Siswa aktif</span></div><div class="stat"><strong>65+</strong><span>Guru & tenaga pendidik</span></div><div class="stat"><strong>${number(st.clubs)}</strong><span>Pilihan kegiatan siswa</span></div>`);
    html = inner(html, 'data-metrics', `<div><strong>${number(st.classGroups)}</strong><span>Rombongan belajar</span></div><div><strong>${total ? Math.round(total/65) : 0}:1</strong><span>Rasio siswa dan guru</span></div><div><strong>${number(st.clubs)}</strong><span>Klub & ekstrakurikuler</span></div><div><strong>3</strong><span>Jenjang pendidikan</span></div>`);
    html = inner(html, 'news-grid', news.slice(0,3).map(n => `<article class="news-card"><a href="berita.html#${esc(n.id)}"><img src="${image(n.image)}" alt="${esc(n.title)}" loading="lazy"></a><div class="news-card-body"><span class="tag">${esc(n.category)}</span><small>${date(n.date)}</small><h3>${esc(n.title)}</h3><p>${esc(n.description)}</p><a class="text-link" href="berita.html#${esc(n.id)}">Baca cerita <span class="arrow" aria-hidden="true">→</span></a></div></article>`).join(''));
    html = inner(html, 'agenda-panel', `<div class="panel-heading"><h3>Agenda mendatang</h3><a class="text-link" href="informasi.html#kalender-tahunan">Semua agenda <span class="arrow" aria-hidden="true">→</span></a></div>${agendaItems}`);
    html = inner(html, 'notice-panel', `<div class="panel-heading"><h3>Pengumuman</h3><a class="text-link" href="informasi.html#pengumuman">Lihat semua <span class="arrow" aria-hidden="true">→</span></a></div>${announcementItems}`);
    html = inner(html, 'journal-grid', journalPreview);
    html = inner(html, 'gallery-preview', gallery.slice(0,3).map((item,i)=>`<a class="${i===0?'gallery-large':''}" href="galeri.html"><img src="${image(item.image)}" alt="${esc(item.title)}" loading="lazy"><span>${esc(item.title)} ${i===0?'→':''}</span></a>`).join(''));
  }
  if (page === 'profil') {
    html = inner(html, 'prose', `<span class="eyebrow">Cerita kami</span><h2>${esc(p.storyTitle)}</h2><p>${esc(p.story)}</p><div class="quote-card"><p>“Setiap anak membawa cakrawalanya sendiri. Tugas kami membantu mereka melihat sejauh mungkin.”</p><span>— Pesan Kepala Sekolah (dummy)</span></div>`);
    html = inner(html, 'values-grid', [['VISI','Generasi pembelajar',p.vision],['MISI','Belajar bermakna',p.mission],['NILAI','Hati dan tindakan',p.values]].map(([label,title,body],i)=>`<article class="value-card"><b>0${i+1} / ${label}</b><h3>${title}</h3><p>${esc(body)}</p></article>`).join(''));
    html = inner(html, 'teacher-grid', people.map(person=>`<article class="teacher-card"><img src="${image(person.image)}" alt="Potret ${esc(person.name)}" loading="lazy"><div><span>${esc(person.role)}</span><h4>${esc(person.name)}</h4><p>${esc(person.subject)}</p></div></article>`).join(''));
    html = inner(html, 'subject-grid', subjects.map(item=>`<div><span>${esc(item.code)}</span><p><strong>${esc(item.name)}</strong><small>${esc(item.teacher)}</small></p></div>`).join(''));
    const head=people.find(person=>person.role==='Kepala Sekolah');
    const chart = people.filter(person=>person!==head).slice(0,3).map(person=>`<span>${esc(person.role)}<br><small>${esc(person.name)}</small></span>`).join('');
    html = inner(html, 'org-chart', `<div class="org-head">${esc(head?.role || 'Tim Sekolah')}</div><div class="org-branches">${chart}</div>`);
  }
  if (page === 'akademik') {
    html = inner(html, 'achievement-grid', achievements.map((item,i)=>`<article class="achievement-card"><img src="${image(item.image)}" alt="${esc(item.title)}" loading="lazy"><span>${String(i+1).padStart(2,'0')} / ${esc(item.year)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><b>${esc(item.category)}</b></article>`).join(''));
    html = inner(html, 'activity-content', `<div class="info-card"><span class="eyebrow">Kepemimpinan</span><h3>${esc(a.osisTitle)}</h3><p>${esc(a.osisDescription)}</p><ul><li>${number(st.osis)} pengurus dan anggota aktif</li><li>4 bidang kerja: akademik, kreativitas, olahraga, sosial</li><li>Rapat dan refleksi program setiap bulan</li></ul></div><div class="info-card"><span class="eyebrow">Pilihan minat</span><h3>${esc(a.extrasTitle)}</h3><p>${esc(a.extrasDescription)}</p><a class="text-link" href="siswa.html">Lihat data & kegiatan siswa <span class="arrow" aria-hidden="true">→</span></a></div>`);
  }
  if (page === 'siswa') {
    html = inner(html, 'student-kpis', [[total,'Total siswa aktif'],[st.classGroups,'Rombongan belajar'],[st.clubs,'Klub & kegiatan'],[st.extracurricular,'Siswa ikut ekstrakurikuler']].map(([n,label])=>`<div><strong>${number(n)}</strong><span>${label}</span></div>`).join(''));
    html = inner(html, 'student-charts', `<div class="chart-card"><h3>Per jenjang</h3>${['SD','SMP','SMA'].map((label,i)=>`<div class="chart-row"><span>${label}</span><div class="bar-track"><i style="width:${total ? Math.round(gradeSums[i]/total*100) : 0}%"></i></div><b>${number(gradeSums[i])} <small>${total ? Math.round(gradeSums[i]/total*100) : 0}%</small></b></div>`).join('')}</div><div class="chart-card"><h3>Komposisi siswa</h3><div class="gender-bar" role="img" aria-label="Perempuan ${number(girls)} siswa; laki-laki ${number(boys)} siswa"><span style="width:${femalePct}%"></span><span style="width:${malePct}%"></span></div><div class="legend"><div><i class="female"></i><span>Perempuan</span><b>${number(girls)} · ${femalePct}%</b></div><div><i class="male"></i><span>Laki-laki</span><b>${number(boys)} · ${malePct}%</b></div></div>${shownGender!==total?`<p class="data-note">Jumlah menurut jenis kelamin (${number(shownGender)}) berbeda dari total per kelas (${number(total)}).</p>`:''}</div>`);
    html = inner(html, 'grade-grid', st.grades.map((n,i)=>`<div class="grade-card"><span>Kelas ${i+1}</span><strong>${number(n)}</strong><small>siswa</small></div>`).join(''));
    html = html.replace(/(?:Kelas 1–6 masing-masing 80 siswa; kelas 7–12 masing-masing 120 siswa\. )?Jumlah keseluruhan [\d.]+ siswa(?: berdasarkan data per kelas)?\./, `Jumlah keseluruhan ${number(total)} siswa berdasarkan data per kelas.`);
    html = inner(html, 'three-col', `<article class="info-card"><h3>${total ? Math.round(st.extracurricular/total*100) : 0}% aktif berkegiatan</h3><p>${number(st.extracurricular)} dari ${number(total)} siswa mengikuti setidaknya satu kegiatan ekstrakurikuler pilihan.</p></article><article class="info-card"><h3>${number(st.osis)} anggota OSIS</h3><p>Perwakilan siswa menyusun program kepemimpinan, kreativitas, dan aksi sosial.</p></article><article class="info-card"><h3>3 jenjang, satu komunitas</h3><p>Siswa SD, SMP, dan SMA bertemu dalam festival, proyek sosial, serta kegiatan lintas usia.</p></article>`);
  }
  if (page === 'informasi') {
    html = element(html,'calendar-feature',annualCalendar(calendar));
    html = inner(html, 'agenda-layout', `<div class="agenda-panel"><div class="panel-heading"><h3>Agenda pilihan</h3></div>${agendaItems}</div><div class="info-card"><h3>Kalender akademik ringkas</h3><ul>${calendarEvents.filter(item=>['academic','exam','holiday'].includes(item[3])).slice(0,5).map(item=>`<li>${esc(item[2])}: ${date(item[0])}</li>`).join('')}</ul><p>Lihat kalender tahunan untuk seluruh tanggal penting.</p></div>`);
    html = inner(html, 'three-col', announcements.map(item=>`<article class="info-card"><span class="tag">${date(item.date)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><a class="text-link" href="${safeLink(item.link)}">Selengkapnya <span class="arrow" aria-hidden="true">→</span></a></article>`).join(''));
    html = inner(html, 'data-cards', [[total,'Siswa aktif'],['65+','Guru & staf'],[st.classGroups,'Rombongan belajar'],[st.clubs,'Klub & kegiatan'],['3','Jenjang pendidikan']].map(([n,label])=>`<div><strong>${typeof n === 'number' ? number(n) : n}</strong><span>${label}</span></div>`).join(''));
  }
  if (page === 'fasilitas') html = inner(html, 'facility-grid', facilities.map(item=>`<article class="facility-card"><img src="${image(item.image)}" alt="${esc(item.title)}" loading="lazy"><div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div></article>`).join(''));
  if (page === 'berita') {
    html = inner(html, 'card-list', news.map(item=>`<article class="story-card" id="${esc(item.id)}"><img src="${image(item.image)}" alt="${esc(item.title)}"><div><span class="tag">${esc(item.category)}</span><small>${date(item.date)}</small><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div></article>`).join(''));
    html = inner(html, 'journal-grid', journal.map(item=>`<article class="journal-card" id="${esc(item.id)}"><span class="eyebrow">Oleh ${esc(item.author)} · ${date(item.date)}</span><h3>${esc(item.title)}</h3>${esc(item.body).split(/\n\n+/).map(paragraph=>`<p>${paragraph.replace(/\n/g,'<br>')}</p>`).join('')}</article>`).join(''));
  }
  if (page === 'galeri') html = inner(html, 'gallery-grid', gallery.map(item=>`<figure class="gallery-item ${['featured','tall','wide'].includes(item.shape) ? item.shape : ''}"><img src="${image(item.image)}" alt="${esc(item.title)}" loading="lazy"><figcaption>${esc(item.title)}<span>${esc(item.category)}</span></figcaption></figure>`).join(''));
  if (page === 'pendaftaran') {
    html = inner(html, 'steps', admission.steps.map((item,i)=>`<div class="step"><span>${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div>`).join(''));
    html = html.replace('Tahun ajaran 2027/2028.', `Tahun ajaran ${esc(admission.year)}.`);
  }
  return html;
}

if (typeof module !== 'undefined') module.exports = { renderPublic };
if (typeof window !== 'undefined') window.SchoolRender = { renderPublic };
