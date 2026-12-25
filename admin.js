const modules = [
  {key:'dashboard',icon:'▦',label:'Ringkasan',description:'Status konten dan akses cepat ke modul.'},
  {key:'settings',icon:'◈',label:'Identitas & Kontak',page:'kontak.html',description:'Nama sekolah, slogan, alamat, dan informasi kontak publik.',fields:[['schoolName','Nama sekolah'],['tagline','Slogan'],['address','Alamat lengkap','textarea'],['email','Email','email'],['phone','Telepon'],['hours','Jam layanan']]},
  {key:'home',icon:'⌂',label:'Beranda',page:'index.html',description:'Hero utama dan sambutan kepala sekolah.',fields:[['heroTitle','Judul hero'],['heroDescription','Deskripsi hero','textarea'],['heroImage','Foto hero','image'],['welcomeTitle','Judul sambutan'],['welcomeQuote','Kutipan sambutan','textarea'],['welcomeBody','Isi sambutan','textarea'],['welcomeName','Nama kepala sekolah'],['welcomeRole','Jabatan / keterangan'],['welcomeImage','Foto sambutan','image']]},
  {key:'profile',icon:'◉',label:'Profil Sekolah',page:'profil.html',description:'Cerita sekolah, visi, misi, dan nilai.',fields:[['storyTitle','Judul cerita'],['story','Cerita sekolah','textarea'],['vision','Visi','textarea'],['mission','Misi','textarea'],['values','Nilai sekolah','textarea']]},
  {key:'people',icon:'♙',label:'Pimpinan & Guru',page:'profil.html',description:'Foto dan peran tim sekolah yang tampil di profil.',list:true,fields:[['name','Nama lengkap'],['role','Jabatan'],['subject','Bidang / keterangan'],['image','Foto guru','image']]},
  {key:'subjects',icon:'▤',label:'Mata Pelajaran',page:'profil.html',description:'Daftar mata pelajaran dan nama pengajar.',list:true,fields:[['code','Singkatan'],['name','Mata pelajaran'],['teacher','Nama guru']]},
  {key:'achievements',icon:'★',label:'Capaian Siswa',page:'akademik.html',description:'Prestasi dan partisipasi lomba beserta fotonya.',list:true,fields:[['title','Judul capaian'],['year','Tahun'],['category','Kategori'],['description','Deskripsi','textarea'],['image','Foto capaian','image']]},
  {key:'activities',icon:'✧',label:'OSIS & Ekstrakurikuler',page:'akademik.html',description:'Penjelasan kegiatan dan organisasi siswa.',fields:[['osisTitle','Judul OSIS'],['osisDescription','Deskripsi OSIS','textarea'],['extrasTitle','Judul ekstrakurikuler'],['extrasDescription','Pilihan kegiatan','textarea']]},
  {key:'students',icon:'◫',label:'Data Siswa',page:'siswa.html',description:'Angka dan infografis siswa menurut kelas dan jenis kelamin.',fields:[['girls','Siswa perempuan','number'],['boys','Siswa laki-laki','number'],['classGroups','Rombongan belajar','number'],['clubs','Jumlah klub','number'],['extracurricular','Peserta ekstrakurikuler','number'],['osis','Anggota OSIS','number']]},
  {key:'calendar',icon:'▦',label:'Kalender Tahunan',page:'informasi.html#kalender-tahunan',description:'Periode dan agenda dalam kalender pendidikan.',fields:[['startMonth','Bulan mulai','month'],['endMonth','Bulan akhir','month']]},
  {key:'announcements',icon:'◧',label:'Pengumuman',page:'informasi.html#pengumuman',description:'Pembaruan resmi di halaman Info Sekolah.',list:true,fields:[['date','Tanggal','date'],['title','Judul'],['description','Isi pengumuman','textarea'],['link','Tautan halaman','link']]},
  {key:'facilities',icon:'▧',label:'Fasilitas',page:'fasilitas.html',description:'Kartu fasilitas dan foto ruang sekolah.',list:true,fields:[['title','Nama fasilitas'],['description','Deskripsi','textarea'],['image','Foto fasilitas','image']]},
  {key:'news',icon:'▤',label:'Berita & Kegiatan',page:'berita.html',description:'Kabar sekolah yang juga tampil di beranda.',list:true,fields:[['id','ID URL'],['title','Judul berita'],['category','Kategori'],['date','Tanggal','date'],['description','Ringkasan','textarea'],['image','Foto berita','image']]},
  {key:'journal',icon:'✎',label:'Artikel & Jurnal',page:'berita.html',description:'Tulisan guru dan siswa yang juga tampil di beranda.',list:true,fields:[['id','ID URL'],['author','Penulis'],['date','Tanggal','date'],['title','Judul artikel'],['summary','Ringkasan','textarea'],['body','Isi artikel','textarea']]},
  {key:'gallery',icon:'▥',label:'Galeri Foto',page:'galeri.html',description:'Foto dan bentuk kartu pada galeri.',list:true,fields:[['title','Judul foto'],['category','Kategori'],['image','Foto','image'],['shape','Bentuk kartu','shape']]},
  {key:'admission',icon:'↗',label:'Pendaftaran',page:'pendaftaran.html',description:'Tahun ajaran dan empat langkah pendaftaran.',fields:[['year','Tahun ajaran']]},
  {key:'users',icon:'♙',label:'Manajemen Akun',description:'Kelola pengguna, peran, dan akses ke CMS.',list:true,fields:[['name','Nama lengkap'],['username','Nama pengguna'],['role','Peran','userRole'],['active','Status akun','userStatus'],['password','Kata sandi','password']]}
];
const sidebarSections = [
  {key:'dashboard',label:'Ringkasan',icon:'▦',module:'dashboard'},
  {key:'home',label:'Beranda',icon:'⌂',module:'home'},
  {key:'profile',label:'Profil Sekolah',icon:'◉',children:[['profile','Profil & Visi Misi'],['people','Pimpinan & Guru'],['subjects','Mata Pelajaran']]},
  {key:'academic',label:'Akademik',icon:'★',children:[['achievements','Capaian Siswa'],['activities','OSIS & Ekstrakurikuler']]},
  {key:'students',label:'Siswa',icon:'◫',module:'students'},
  {key:'information',label:'Info Sekolah',icon:'▦',children:[['calendar','Kalender Tahunan'],['announcements','Pengumuman']]},
  {key:'facilities',label:'Fasilitas',icon:'▧',module:'facilities'},
  {key:'stories',label:'Berita & Kegiatan',icon:'▤',children:[['news','Berita Sekolah'],['journal','Artikel & Jurnal']]},
  {key:'gallery',label:'Galeri',icon:'▥',module:'gallery'},
  {key:'contact',label:'Kontak',icon:'◈',module:'settings'},
  {key:'admission',label:'Pendaftaran',icon:'↗',module:'admission'}
];
const eventFields = [[0,'Tanggal mulai','date'],[1,'Tanggal selesai','date'],[2,'Nama agenda'],[3,'Kategori','eventType'],[4,'Status publikasi','publishStatus']];
const stepFields = [['title','Judul langkah'],['description','Deskripsi','textarea'],['status','Status publikasi','publishStatus']];
const groups = {
  settings:[{key:'main',title:'Identitas dan kontak',summary:d=>`${d.schoolName} · ${d.email}`,fields:modules[1].fields}],
  home:[{key:'hero',title:'Hero Beranda',summary:d=>d.heroTitle,fields:modules[2].fields.slice(0,3)},{key:'welcome',title:'Sambutan Kepala Sekolah',summary:d=>`${d.welcomeTitle} · ${d.welcomeName}`,fields:modules[2].fields.slice(3)}],
  profile:[{key:'story',title:'Cerita Sekolah',summary:d=>d.storyTitle,fields:modules[3].fields.slice(0,2)},{key:'direction',title:'Visi, Misi, dan Nilai',summary:d=>d.vision,fields:modules[3].fields.slice(2)}],
  activities:[{key:'osis',title:'OSIS',summary:d=>d.osisTitle,fields:modules[7].fields.slice(0,2)},{key:'extras',title:'Ekstrakurikuler',summary:d=>d.extrasTitle,fields:modules[7].fields.slice(2)}],
  students:[{key:'stats',title:'Statistik Siswa',summary:d=>`${d.girls+d.boys} siswa menurut jenis kelamin · ${d.clubs} klub`,fields:modules[8].fields},{key:'grades',title:'Jumlah per Kelas',summary:d=>`${d.grades.reduce((a,n)=>a+n,0)} siswa dari kelas 1–12`,fields:null}],
  calendar:[{key:'period',title:'Periode Kalender',summary:d=>`${d.startMonth} sampai ${d.endMonth}`,fields:modules[9].fields}],
  admission:[{key:'year',title:'Tahun Ajaran',summary:d=>d.year,fields:modules[15].fields}]
};
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data, users=[], currentUser=null, csrf='', route, working=null, dirty=false, saving=false, confirmingSave=false, lastHash='', expandedGroup=null;
let demoDefault=null, demoModeError=null, browserDemo=false;
try { browserDemo=Boolean(window.SchoolDemo?.enabled()); }
catch(error) { browserDemo=true; demoModeError=error; }
let pendingConfirm=null;
const listingFilters={};

const moduleOf = key => modules.find(item=>item.key===key);
const listPath = key => key==='calendar'?'calendar.events':key==='admission'?'admission.steps':key;
const listFields = key => key==='calendar'?eventFields:key==='admission'?stepFields:moduleOf(key).fields;
const getList = key => key==='calendar'?data.calendar.events:key==='admission'?data.admission.steps:key==='users'?users:data[key];
const canEdit = () => currentUser?.role==='admin'||currentUser?.role==='editor';
function apiFetch(url,options={}) {
  const headers={...(options.headers||{})};
  if(options.method&&options.method!=='GET')headers['X-CSRF-Token']=csrf;
  return fetch(url,{...options,headers}).then(response=>{
    if(response.status===401){location.replace('/login.html');throw new Error('Sesi berakhir. Silakan masuk kembali.');}
    return response;
  });
}
const href = (key,action,index) => `#/${key}${action?`/${action}${index===undefined?'':`/${index}`}`:''}`;
function parseRoute() {
  const parts=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
  const requested=moduleOf(parts[0])?parts[0]:'dashboard';
  const key=requested==='users'&&currentUser?.role!=='admin'?'dashboard':requested;
  if(key==='dashboard') return {key,view:'dashboard'};
  if(!canEdit()&&parts[1])return {key,view:'list'};
  if(parts[1]==='new' && (moduleOf(key).list||key==='calendar'||key==='admission')) return {key,view:'new'};
  if(parts[1]==='edit' && parts[2]!==undefined) return {key,view:'edit',item:parts[2]};
  return {key,view:'list'};
}
function titleFor(item,key,index) {
  if(key==='calendar') return item[2]||`Agenda ${index+1}`;
  return item.title||item.name||`Item ${index+1}`;
}
function metaFor(item,key) {
  if(key==='calendar') return `${item[0]}${item[1]!==item[0]?` – ${item[1]}`:''} · ${category(item[3])}`;
  if(key==='admission') return item.description;
  return [item.role,item.teacher,item.category,item.date,item.year,item.subject].filter(Boolean).join(' · ')||item.description||item.summary||'';
}
function category(type) {return {academic:'Akademik',exam:'Asesmen',event:'Kegiatan',holiday:'Libur'}[type]||type;}
function statusOf(item,key) {return (key==='calendar'?item[4]:item.status)==='archived'?'archived':'published';}
function yearsOf(item,key) {const values=key==='calendar'?[item[0],item[1]]:[item.year||item.date];return [...new Set(values.map(value=>String(value||'').slice(0,4)).filter(year=>/^\d{4}$/.test(year)))];}
function filtersFor(key) {return listingFilters[key] ||= {status:'published',query:'',year:''};}
function count(key) {return key==='users'?users.length:moduleOf(key)?.list?data[key].length:key==='calendar'?data.calendar.events.length:key==='admission'?data.admission.steps.length:undefined;}
function sidebarParent(moduleKey) {return sidebarSections.find(section=>section.children?.some(([key])=>key===moduleKey))?.key||null;}
function navMarkup() {const publicNavigation=sidebarSections.map(section=>{
  if(!section.children) return `<a class="nav-item ${section.module===route.key?'active':''}" href="${href(section.module)}"><span class="nav-icon">${section.icon}</span><span>${esc(section.label)}</span></a>`;
  const open=expandedGroup===section.key;
  const current=section.children.some(([key])=>key===route.key);
  return `<div class="nav-group"><button class="nav-item nav-group-toggle ${current?'active-group':''}" type="button" data-sidebar-group="${section.key}" aria-expanded="${open}" aria-controls="sidebar-sub-${section.key}"><span class="nav-icon">${section.icon}</span><span>${esc(section.label)}</span><span class="nav-chevron" aria-hidden="true">⌄</span></button><div class="nav-submenu" id="sidebar-sub-${section.key}" ${open?'':'hidden'}>${section.children.map(([key,label])=>`<a class="nav-subitem ${route.key===key?'active':''}" href="${href(key)}" ${route.key===key?'aria-current="page"':''}>${esc(label)}${count(key)!==undefined?`<span class="nav-count">${count(key)}</span>`:''}</a>`).join('')}</div></div>`;
}).join('');return publicNavigation+(currentUser?.role==='admin'?`<div class="sidebar-label admin-label">ADMINISTRASI</div><a class="nav-item ${route.key==='users'?'active':''}" href="${href('users')}"><span class="nav-icon">♙</span><span>Manajemen Akun</span><span class="nav-count">${users.length}</span></a>`:'');}
function toast(message,error=false) {const box=$('#toast');box.textContent=message;box.className=`show${error?' error':''}`;clearTimeout(toast.timer);toast.timer=setTimeout(()=>box.className='',4500);}
function confirmAction({title,message,confirmText='Lanjutkan',danger=false}) {
  if(pendingConfirm)return Promise.resolve(false);
  const dialog=$('#confirm-dialog');
  const previous=document.activeElement;
  $('#confirm-title').textContent=title;
  $('#confirm-message').textContent=message;
  $('#confirm-icon').textContent=danger?'!':'✓';
  $('#confirm-submit').textContent=confirmText;
  $('#confirm-submit').classList.toggle('confirm-danger',danger);
  dialog.classList.toggle('danger',danger);
  return new Promise(resolve=>{
    pendingConfirm={resolve,previous};
    dialog.showModal();
    $('#confirm-cancel').focus();
  });
}
function finishConfirm(approved) {
  if(!pendingConfirm)return;
  const {resolve,previous}=pendingConfirm;
  pendingConfirm=null;
  const dialog=$('#confirm-dialog');
  if(dialog.open)dialog.close();
  previous?.focus?.();
  resolve(approved);
}
function pageHead(m,kicker,title,description,action='') {return `<div class="editor-head"><div><span class="page-kicker">${esc(kicker)}</span><h1 class="page-title">${esc(title)}</h1><p class="page-subtitle">${esc(description)}</p></div>${action}</div>`;}
function rowImage(item) {return item.image?`<img class="list-thumb" src="${esc(item.image)}" alt="">`:`<span class="list-placeholder">▤</span>`;}
function rowActions(key,index,length,item) {if(!canEdit())return '';const archived=statusOf(item,key)==='archived',items=getList(key),same=other=>statusOf(other,key)===statusOf(item,key),hasPrevious=items.slice(0,index).some(same),hasNext=items.slice(index+1).some(same);return `<div class="table-actions"><a class="btn btn-light" href="${href(key,'edit',index)}">Edit</a><button class="btn btn-light status-action" type="button" data-status-change="${key}:${index}">${archived?'Tayangkan':'Arsipkan'}</button><button class="icon-btn" type="button" data-move="${key}:${index}:-1" aria-label="Geser ke atas" ${hasPrevious?'':'disabled'}>↑</button><button class="icon-btn" type="button" data-move="${key}:${index}:1" aria-label="Geser ke bawah" ${hasNext?'':'disabled'}>↓</button><button class="icon-btn danger" type="button" data-delete="${key}:${index}" aria-label="Hapus">×</button></div>`;}
function singletonRows(key) {
  const records=groups[key]||[];
  if(!records.length) return '';
  return `<section class="panel list-panel"><div class="list-panel-head"><div><h2 class="panel-title">Bagian halaman</h2><p class="panel-desc">Pilih bagian yang ingin diperbarui.</p></div><span class="pill">${records.length} bagian</span></div><div class="records-table">${records.map((g,i)=>`<div class="record-row"><span class="row-index">${String(i+1).padStart(2,'0')}</span><div class="row-main"><strong>${esc(g.title)}</strong><small>${esc(g.summary(data[key]))}</small></div>${canEdit()?`<a class="btn btn-light" href="${href(key,'edit',g.key)}">Edit data →</a>`:''}</div>`).join('')}</div></section>`;
}
function collectionRows(key) {
  const items=getList(key);
  if(!items) return '';
  const filters=filtersFor(key);
  const years=[...new Set(items.flatMap(item=>yearsOf(item,key)))].sort((a,b)=>b.localeCompare(a));
  const published=items.filter(item=>statusOf(item,key)==='published').length;
  const archived=items.length-published;
  return `<section class="panel list-panel"><div class="list-panel-head"><div><h2 class="panel-title">${key==='calendar'?'Daftar agenda':key==='admission'?'Langkah pendaftaran':'Daftar konten'}</h2><p class="panel-desc">${items.length} item tersimpan · Tayang berarti tampil di website publik.</p></div>${canEdit()?`<a class="btn btn-primary" href="${href(key,'new')}">+ Tambah Baru</a>`:''}</div><div class="listing-controls"><div class="status-tabs" role="tablist" aria-label="Status konten">${[['published','Tayang',published],['archived','Arsip',archived]].map(([status,label,total])=>`<button class="status-tab ${filters.status===status?'active':''}" type="button" role="tab" data-status-tab="${status}" aria-selected="${filters.status===status}">${label}<span>${total}</span></button>`).join('')}</div><div class="list-tools"><input type="search" id="list-search" placeholder="Cari judul atau nama..." aria-label="Cari judul atau nama" value="${esc(filters.query)}">${years.length?`<select id="year-filter" aria-label="Filter tahun"><option value="">Semua tahun</option>${years.map(year=>`<option value="${year}" ${filters.year===year?'selected':''}>${year}</option>`).join('')}</select>`:''}<button class="btn btn-light clear-filters" id="clear-filters" type="button">Reset</button></div></div><div class="records-table">${items.length?items.map((item,i)=>`<div class="record-row searchable-row" data-title="${esc(titleFor(item,key,i))}" data-year="${esc(yearsOf(item,key).join(','))}" data-status="${statusOf(item,key)}">${rowImage(item)}<div class="row-main"><strong>${esc(titleFor(item,key,i))}</strong><small>${esc(metaFor(item,key))}</small></div>${rowActions(key,i,items.length,item)}</div>`).join(''):'<div class="empty-list">Belum ada konten.</div>'}</div><p id="search-empty" class="search-empty" hidden>Belum ada konten yang cocok dengan filter ini.</p></section>`;
}
function listingPage() {
  if(route.key==='users')return userListing();
  const m=moduleOf(route.key);
  const action=`<a class="btn btn-light" href="${esc(m.page)}" target="_blank" rel="noopener">↗ Lihat halaman publik</a>`;
  return pageHead(m,'DAFTAR KONTEN',m.label,m.description,action)+singletonRows(route.key)+collectionRows(route.key);
}
const roleName = role => ({admin:'Administrator',editor:'Editor',viewer:'Pembaca'}[role]||role);
function userListing() {
  return pageHead(moduleOf('users'),'ADMINISTRASI','Manajemen Akun','Tambah pengguna dan atur peran akses ke CMS.')+`<section class="panel list-panel"><div class="list-panel-head"><div><h2 class="panel-title">Daftar pengguna</h2><p class="panel-desc">${users.length} akun terdaftar</p></div><a class="btn btn-primary" href="${href('users','new')}">+ Tambah Pengguna</a></div><div class="listing-controls"><div class="list-tools"><input type="search" id="user-search" placeholder="Cari nama atau nama pengguna..." aria-label="Cari pengguna"></div><span class="user-list-note">Hanya Administrator yang dapat mengubah akun.</span></div><div class="records-table">${users.map(user=>`<div class="record-row user-row" data-user-search="${esc(`${user.name} ${user.username}`.toLowerCase())}"><span class="user-avatar">${esc(user.name.slice(0,1).toUpperCase())}</span><div class="row-main"><strong>${esc(user.name)}</strong><small>${esc(user.username)}</small></div><span class="user-role">${roleName(user.role)}</span><span class="user-status ${user.active?'active':'inactive'}">${user.active?'Aktif':'Nonaktif'}</span><a class="btn btn-light" href="${href('users','edit',user.id)}">Edit</a></div>`).join('')}</div><p id="user-search-empty" class="search-empty" hidden>Pengguna tidak ditemukan.</p></section>`;
}
function fieldMarkup(key,label,type='text') {
  const value=key.split('.').reduce((item,part)=>item?.[part],working)??'';
  const full=type==='textarea'||type==='image';
  const labelOpen=`<label class="field ${full?'full':''}"><span>${esc(label)}</span>`;
  if(type==='textarea') return `${labelOpen}<textarea data-field="${esc(key)}" required>${esc(value)}</textarea></label>`;
  if(type==='image') return `<div class="field full"><span>${esc(label)}</span><div class="image-field"><div class="image-preview-frame"><img class="image-preview" src="${esc(value||'assets/images/hero-campus.jpg')}" alt="Pratinjau gambar utuh"></div><div class="image-details"><button class="btn btn-light" type="button" data-upload="${esc(key)}">Unggah gambar</button><small>${esc(value||'Belum ada gambar')}</small><p>Pratinjau menampilkan gambar secara utuh. Format JPG, PNG, atau WebP, maksimal 4 MB.</p></div></div></div>`;
  if(['shape','eventType','link','publishStatus','userRole','userStatus'].includes(type)) {
    const choices=type==='shape'?[['normal','Normal'],['featured','Unggulan / besar'],['tall','Tinggi'],['wide','Lebar']]:type==='eventType'?[['event','Kegiatan'],['academic','Akademik'],['exam','Asesmen'],['holiday','Libur']]:type==='publishStatus'?[['published','Tayang di website'],['archived','Arsip — tidak tampil']]:type==='userRole'?[['admin','Administrator'],['editor','Editor'],['viewer','Pembaca']]:type==='userStatus'?[['true','Aktif'],['false','Nonaktif']]:[['informasi.html','Info Sekolah'],['pendaftaran.html','Pendaftaran'],['akademik.html','Akademik'],['siswa.html','Siswa'],['kontak.html','Kontak'],['berita.html','Berita']];
    return `${labelOpen}<select data-field="${esc(key)}">${choices.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
  }
  const inputType=['number','date','month','email','password'].includes(type)?type:'text';
  const required=type==='password'&&route.key==='users'&&route.view==='edit'?'':'required';
  return `${labelOpen}<input data-field="${esc(key)}" type="${inputType}" value="${type==='password'?'':esc(value)}" ${type==='number'?'min="0" step="1"':''} ${type==='password'?'minlength="12" autocomplete="new-password"':''} ${required}></label>`;
}
function formFields(fields) {return `<div class="field-grid">${fields.map(([key,label,type])=>fieldMarkup(String(key),label,type)).join('')}</div>`;}
function formPage() {
  if(route.key==='users')return userForm();
  const m=moduleOf(route.key),isNew=route.view==='new',group=(groups[route.key]||[]).find(g=>g.key===route.item);
  const itemTitle=isNew?'Tambah Baru':group?.title||titleFor(working,route.key,Number(route.item));
  const fields=group?.fields||(route.key==='calendar'?eventFields:route.key==='admission'?stepFields:m.list?[...m.fields,['status','Status publikasi','publishStatus']]:m.fields);
  let content;
  if(route.key==='students'&&route.item==='grades') {
    const total=working.grades.reduce((a,n)=>a+Number(n||0),0);
    content=`<div class="notice">Total siswa dari kelas 1–12: <strong>${total.toLocaleString('id-ID')}</strong>.</div><div class="grade-grid">${working.grades.map((_,i)=>fieldMarkup(`grades.${i}`,`Kelas ${i+1}`,'number')).join('')}</div>`;
  } else content=formFields(fields);
  return `<div class="form-crumb"><a href="${href(route.key)}">← Kembali ke daftar ${esc(m.label)}</a></div>${pageHead(m,isNew?'TAMBAH KONTEN':'EDIT KONTEN',itemTitle,isNew?`Isi data baru untuk modul ${m.label}.`:`Perbarui data pada modul ${m.label}.`)}<form id="editor-form"><section class="panel form-panel"><h2 class="panel-title">${esc(itemTitle)}</h2><p class="panel-desc">Kolom yang ditampilkan sesuai kebutuhan halaman publik.</p>${content}</section><div class="form-footer"><span id="save-hint">${dirty?'Ada perubahan yang belum disimpan.':'Perubahan akan tampil setelah disimpan.'}</span><div class="actions"><a class="btn btn-light" href="${href(route.key)}" data-cancel>Batal</a><button class="btn btn-primary" type="submit" ${saving?'disabled':''}>${saving?'Menyimpan…':'Simpan data'}</button></div></div></form>`;
}
function userForm() {
  const isNew=route.view==='new';
  const fields=moduleOf('users').fields.map(field=>field[0]==='password'&&!isNew?['password','Kata sandi baru (opsional)','password']:field);
  return `<div class="form-crumb"><a href="${href('users')}">← Kembali ke daftar pengguna</a></div>${pageHead(moduleOf('users'),'MANAJEMEN AKUN',isNew?'Tambah Pengguna':`Edit ${working.name}`,isNew?'Buat akun dan tentukan perannya.':'Ubah profil, peran, atau status akun. Kosongkan kata sandi jika tidak ingin mengubahnya.')}<form id="editor-form"><section class="panel form-panel"><h2 class="panel-title">Detail akun</h2><p class="panel-desc">Administrator dapat mengakses seluruh CMS; Editor mengelola konten; Pembaca hanya melihat daftar.</p>${formFields(fields)}</section><div class="form-footer"><span id="save-hint">${dirty?'Ada perubahan yang belum disimpan.':'Perubahan akan berlaku setelah disimpan.'}</span><div class="actions"><a class="btn btn-light" href="${href('users')}">Batal</a><button class="btn btn-primary" type="submit" ${saving?'disabled':''}>${saving?'Menyimpan…':'Simpan akun'}</button></div></div></form>`;
}
function dashboard() {const total=data.students.grades.reduce((a,n)=>a+Number(n||0),0);return `<div class="dashboard-hero"><div><span class="page-kicker" style="color:#9fd0ff">DASHBOARD KONTEN</span><h1>${canEdit()?'Kelola cerita dan informasi sekolah dari satu tempat.':'Lihat informasi sekolah dari satu tempat.'}</h1><p>${canEdit()?'Pilih modul untuk melihat daftar konten, lalu buka formulir Tambah Baru atau Edit.':'Akun Pembaca memiliki akses lihat tanpa izin mengubah konten.'}</p></div><div class="hero-badge">✦ 10 halaman publik</div></div><div class="summary-grid"><div class="summary-card"><div class="icon">♙</div><strong>${data.people.length}</strong><span>Profil pimpinan & guru</span></div><div class="summary-card"><div class="icon">★</div><strong>${data.achievements.length}</strong><span>Capaian siswa</span></div><div class="summary-card"><div class="icon">▦</div><strong>${data.calendar.events.length}</strong><span>Agenda kalender</span></div><div class="summary-card"><div class="icon">◫</div><strong>${total.toLocaleString('id-ID')}</strong><span>Siswa dalam data dummy</span></div></div><h2 class="section-heading">Akses cepat</h2><div class="shortcut-grid">${['home','people','calendar','facilities','news','gallery'].map(key=>{const m=moduleOf(key);return `<a class="shortcut" href="${href(key)}"><span class="pill">${esc(m.label)}</span><strong>${esc(m.label)}</strong><span>${esc(m.description)}</span></a>`;}).join('')}</div>`;}
function newItem(key) {
  if(key==='users')return {name:'',username:'',role:'editor',active:true,password:''};
  if(key==='calendar') return [data.calendar.startMonth+'-01',data.calendar.startMonth+'-01','Agenda baru','event','published'];
  if(key==='admission') return {title:'',description:'',status:'published'};
  const today=new Date().toISOString().slice(0,10);
  return {...Object.fromEntries(moduleOf(key).fields.map(([name,,type])=>[name,type==='shape'?'normal':type==='link'?'informasi.html':type==='date'?today:type==='image'?'assets/images/hero-campus.jpg':''])),status:'published'};
}
function loadWorking() {
  if(route.view==='new') return newItem(route.key);
  if(route.view!=='edit') return null;
  if(route.key==='users'){const user=users.find(item=>item.id===route.item);return user?{...user,password:''}:null;}
  if(moduleOf(route.key).list||route.key==='calendar'&&/^\d+$/.test(route.item)||route.key==='admission'&&/^\d+$/.test(route.item)) {
    const index=Number(route.item),item=getList(route.key)?.[index];
    return item===undefined?null:structuredClone(item);
  }
  const group=(groups[route.key]||[]).find(g=>g.key===route.item);
  return group?structuredClone(data[route.key]):null;
}
function render() {
  const nextRoute=parseRoute();
  if(!route||route.key!==nextRoute.key)expandedGroup=sidebarParent(nextRoute.key);
  route=nextRoute;
  $('#module-nav').innerHTML=navMarkup();
  $('#breadcrumb-current').textContent=`${moduleOf(route.key).label}${route.view==='new'?' / Tambah Baru':route.view==='edit'?' / Edit':route.view==='list'?' / Daftar':''}`;
  $('#save-button').hidden=(!canEdit()&&route.key!=='users')||(route.view!=='edit'&&route.view!=='new');
  $('#save-button').disabled=saving;
  $('#user-identity').textContent=browserDemo?`${currentUser.name} · Demo`:`${currentUser.name} · ${{admin:'Admin',editor:'Editor',viewer:'Pembaca'}[currentUser.role]||roleName(currentUser.role)}`;
  if(route.view==='edit'||route.view==='new') {
    if(!working) working=loadWorking();
    $('#app').innerHTML=working?formPage():`<div class="notice">Konten tidak ditemukan. <a href="${href(route.key)}">Kembali ke daftar</a>.</div>`;
  } else {working=null;dirty=false;$('#app').innerHTML=route.view==='dashboard'?dashboard():listingPage();}
  document.querySelector('.sidebar').classList.remove('open');
  if(route.view==='list')filterRows();
}
async function persist(candidate,successMessage) {
  if(browserDemo){await window.SchoolDemo.saveContent(candidate);data=candidate;toast(successMessage||'Konten demo tersimpan di browser ini.');return;}
  const response=await apiFetch('/api/content',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(candidate)});
  const result=await response.json();
  if(!response.ok) throw new Error(result.error||'Gagal menyimpan konten.');
  data=candidate;
  toast(successMessage||result.message);
}
async function saveForm() {
  if(saving||confirmingSave||!working||(!canEdit()&&route.key!=='users')) return;
  const form=$('#editor-form');if(form&&!form.reportValidity())return;
  confirmingSave=true;
  const approved=await confirmAction({
    title:route.key==='users'?'Simpan akun pengguna?':route.view==='new'?'Tambahkan konten baru?':'Simpan perubahan?',
    message:route.key==='users'?'Peran dan status akses pengguna akan langsung berlaku.':'Konten akan disimpan dan halaman publik langsung diperbarui.',
    confirmText:route.key==='users'?'Ya, simpan akun':route.view==='new'?'Ya, tambah konten':'Ya, simpan perubahan'
  });
  confirmingSave=false;
  if(!approved)return;
  if(route.key==='users')return saveUser();
  const candidate=structuredClone(data);
  if(route.view==='new') getTargetList(candidate,route.key).push(working);
  else if(moduleOf(route.key).list||route.key==='calendar'&&/^\d+$/.test(route.item)||route.key==='admission'&&/^\d+$/.test(route.item)) getTargetList(candidate,route.key)[Number(route.item)]=working;
  else candidate[route.key]=working;
  saving=true;$('#save-button').disabled=true;
  try {await persist(candidate,'Konten disimpan dan halaman publik diperbarui.');if(Array.isArray(getList(route.key))){const filters=filtersFor(route.key);filters.status=statusOf(working,route.key);filters.query='';filters.year='';}dirty=false;working=null;location.hash=href(route.key);if(location.hash===lastHash)render();}
  catch(error){toast(error.message,true);}
  finally{saving=false;$('#save-button').disabled=false;}
}
async function saveUser() {
  if(currentUser.role!=='admin')return;
  saving=true;$('#save-button').disabled=true;
  try {
    const isNew=route.view==='new';
    const url=isNew?'/api/users':`/api/users/${encodeURIComponent(route.item)}`;
    const response=await apiFetch(url,{method:isNew?'POST':'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(working)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Gagal menyimpan akun.');
    const index=users.findIndex(user=>user.id===result.user.id);
    if(index<0)users.push(result.user);else users[index]=result.user;
    const changedOwnPassword=result.user.id===currentUser.id&&Boolean(working.password);
    if(result.user.id===currentUser.id)currentUser=result.user;
    dirty=false;working=null;
    if(changedOwnPassword){location.replace('/login.html');return;}
    toast('Akun pengguna tersimpan.');location.hash=href('users');if(location.hash===lastHash)render();
  }catch(error){toast(error.message,true);}
  finally{saving=false;$('#save-button').disabled=false;}
}
function getTargetList(source,key) {return key==='calendar'?source.calendar.events:key==='admission'?source.admission.steps:source[key];}
async function changeList(key,index,action) {
  if(!canEdit())return;
  const candidate=structuredClone(data),list=getTargetList(candidate,key);
  if(action==='delete') {
    const approved=await confirmAction({title:'Hapus konten ini?',message:`“${titleFor(list[index],key,index)}” akan dihapus dari ${moduleOf(key).label} dan halaman publik.`,confirmText:'Ya, hapus konten',danger:true});
    if(!approved)return;
    list.splice(index,1);
  } else {const step=Number(action),status=statusOf(list[index],key);let other=index+step;while(other>=0&&other<list.length&&statusOf(list[other],key)!==status)other+=step;if(other<0||other>=list.length)return;[list[index],list[other]]=[list[other],list[index]];}
  try {await persist(candidate,action==='delete'?'Konten dihapus.':'Urutan konten diperbarui.');render();}
  catch(error){toast(error.message,true);}
}
async function toggleItemStatus(key,index) {
  if(!canEdit())return;
  const candidate=structuredClone(data),item=getTargetList(candidate,key)[index];
  if(!item)return;
  const next=statusOf(item,key)==='archived'?'published':'archived';
  const approved=await confirmAction({title:next==='archived'?'Arsipkan konten ini?':'Tayangkan konten ini?',message:next==='archived'?`“${titleFor(item,key,index)}” tidak akan tampil di website publik, tetapi tetap tersimpan di CMS.`:`“${titleFor(item,key,index)}” akan kembali tampil di website publik.`,confirmText:next==='archived'?'Ya, arsipkan':'Ya, tayangkan',danger:next==='archived'});
  if(!approved)return;
  if(key==='calendar')item[4]=next;else item.status=next;
  try {await persist(candidate,next==='archived'?'Konten masuk Arsip.':'Konten kembali Tayang.');const filters=filtersFor(key);filters.status=next;filters.query='';filters.year='';render();}
  catch(error){toast(error.message,true);}
}
async function upload(file,key) {
  if(!canEdit())throw new Error('Anda tidak memiliki izin mengunggah gambar.');
  if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Gunakan gambar JPG, PNG, atau WebP.');
  if(file.size>4_000_000)throw new Error('Gambar maksimal 4 MB.');
  const content=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
  if(browserDemo){setWorking(key,content);render();toast('Gambar siap. Simpan formulir untuk menampilkannya.');return;}
  const response=await apiFetch('/api/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:file.name,data:content})});
  const result=await response.json();if(!response.ok)throw new Error(result.error||'Unggah gagal.');
  setWorking(key,result.path);render();toast('Gambar diunggah. Simpan formulir untuk memasangnya.');
}
function setWorking(path,value) {const parts=path.split('.'),last=parts.pop(),parent=parts.reduce((item,key)=>item[key],working);parent[last]=path==='active'?value==='true':value;dirty=true;const hint=$('#save-hint');if(hint)hint.textContent='Ada perubahan yang belum disimpan.';}
function filterRows() {const rows=[...document.querySelectorAll('.searchable-row')],filters=filtersFor(route.key),query=filters.query.trim().toLocaleLowerCase('id');let shown=0;for(const row of rows){const visible=row.dataset.status===filters.status&&(!filters.year||row.dataset.year.split(',').includes(filters.year))&&(!query||row.dataset.title.toLocaleLowerCase('id').includes(query));row.hidden=!visible;if(visible)shown++;}const empty=$('#search-empty');if(empty)empty.hidden=shown>0||!rows.length;}

document.addEventListener('input',event=>{
  if(event.target.id==='user-search'){const query=event.target.value.trim().toLowerCase();let shown=0;document.querySelectorAll('.user-row').forEach(row=>{row.hidden=!row.dataset.userSearch.includes(query);if(!row.hidden)shown++;});const empty=$('#user-search-empty');if(empty)empty.hidden=shown>0;return;}
  if(event.target.id==='list-search'){filtersFor(route.key).query=event.target.value;return filterRows();}
  const key=event.target.dataset.field;if(!key||!working)return;
  const value=event.target.type==='number'?Number(event.target.value||0):event.target.value;
  setWorking(key,value);
});
document.addEventListener('change',event=>{if(event.target.id==='year-filter'){filtersFor(route.key).year=event.target.value;return filterRows();}if(event.target.matches('select[data-field],input[type=date][data-field],input[type=month][data-field]')&&working)setWorking(event.target.dataset.field,event.target.value);});
document.addEventListener('submit',event=>{if(event.target.id==='editor-form'){event.preventDefault();saveForm();}});
document.addEventListener('click',event=>{
  if(event.target.closest('#mobile-menu'))return $('.sidebar').classList.toggle('open');
  if(event.target.closest('#logout-button'))return logout();
  if(event.target.closest('#demo-new-account'))return location.assign('/register.html?demo=1');
  if(event.target.closest('#demo-reset'))return resetDemo();
  const groupToggle=event.target.closest('[data-sidebar-group]');
  if(groupToggle){expandedGroup=expandedGroup===groupToggle.dataset.sidebarGroup?null:groupToggle.dataset.sidebarGroup;$('#module-nav').innerHTML=navMarkup();return;}
  if(event.target.closest('#save-button'))return saveForm();
  if(event.target.closest('#confirm-cancel'))return finishConfirm(false);
  if(event.target.closest('#confirm-submit'))return finishConfirm(true);
  if(event.target.closest('#clear-filters')){listingFilters[route.key]={status:'published',query:'',year:''};return render();}
  const statusTab=event.target.closest('[data-status-tab]');if(statusTab){filtersFor(route.key).status=statusTab.dataset.statusTab;document.querySelectorAll('[data-status-tab]').forEach(tab=>{const active=tab===statusTab;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));});return filterRows();}
  const statusChange=event.target.closest('[data-status-change]');if(statusChange){const [key,index]=statusChange.dataset.statusChange.split(':');return toggleItemStatus(key,Number(index));}
  const remove=event.target.closest('[data-delete]');if(remove){const [key,index]=remove.dataset.delete.split(':');return changeList(key,Number(index),'delete');}
  const move=event.target.closest('[data-move]');if(move){const [key,index,delta]=move.dataset.move.split(':');return changeList(key,Number(index),delta);}
  const button=event.target.closest('[data-upload]');if(button){const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.onchange=async()=>{try{await upload(input.files[0],button.dataset.upload)}catch(error){toast(error.message,true)}};input.click();}
});
window.addEventListener('hashchange',async()=>{
  if(location.hash===lastHash)return;
  const target=location.hash;
  if(dirty){
    const approved=await confirmAction({title:'Tinggalkan formulir?',message:'Perubahan yang belum disimpan akan dibatalkan.',confirmText:'Ya, tinggalkan',danger:true});
    if(!approved){location.hash=lastHash;return;}
  }
  dirty=false;working=null;lastHash=target;render();window.scrollTo(0,0);
});
$('#confirm-dialog').addEventListener('cancel',event=>{event.preventDefault();finishConfirm(false);});
async function logout() {
  if(dirty){const approved=await confirmAction({title:'Keluar dari CMS?',message:'Perubahan yang belum disimpan akan hilang.',confirmText:'Ya, keluar',danger:true});if(!approved)return;}
  if(browserDemo){window.SchoolDemo.logout();location.assign('/login.html?demo=1');return;}
  try{await apiFetch('/api/logout',{method:'POST'});}catch(error){/* The session may already have expired. */}
  location.assign('/login.html');
}
async function resetDemo() {
  const approved=await confirmAction({title:'Kembalikan data awal?',message:'Semua perubahan konten pada ruang demo ini akan dihapus.',confirmText:'Ya, reset data',danger:true});
  if(!approved)return;
  try {await window.SchoolDemo.resetContent();data=structuredClone(demoDefault);working=null;dirty=false;location.hash='#/dashboard';lastHash=location.hash;render();toast('Data demo kembali ke kondisi awal.');}
  catch(error){toast(error.message||'Gagal mereset data demo.',true);}
}
(async()=>{try{
  if(browserDemo){
    if(demoModeError)throw demoModeError;
    const profile=window.SchoolDemo.currentProfile();
    if(!profile){location.replace(window.SchoolDemo.profiles().length?'/login.html?demo=1':'/register.html?demo=1');return;}
    const response=await fetch('/demo-content.json',{cache:'no-store'});
    if(!response.ok)throw Error('Data awal demo tidak tersedia.');
    demoDefault=await response.json();
    data=await window.SchoolDemo.loadContent(demoDefault);
    currentUser={id:profile.id,name:profile.name,role:'editor'};
    $('.sidebar-bottom').querySelector('span:last-child').innerHTML='Mode demo browser<br><small>Perubahan hanya tersimpan di browser ini</small>';
    const actions=$('.top-actions');
    const create=document.createElement('button');create.id='demo-new-account';create.type='button';create.className='btn btn-light';create.textContent='Demo baru';
    const reset=document.createElement('button');reset.id='demo-reset';reset.type='button';reset.className='btn btn-light';reset.textContent='Reset data';
    actions.insertBefore(create,$('#logout-button'));actions.insertBefore(reset,$('#logout-button'));
    if(!location.hash)location.hash='#/dashboard';lastHash=location.hash;render();return;
  }
  const sessionResponse=await fetch('/api/session');
  if(!sessionResponse.ok){location.replace('/login.html');return;}
  const session=await sessionResponse.json();currentUser=session.user;csrf=session.csrf;
  const requests=[apiFetch('/api/content')];
  if(currentUser.role==='admin')requests.push(apiFetch('/api/users'));
  const responses=await Promise.all(requests);
  for(const response of responses)if(!response.ok)throw new Error('Gagal memuat data CMS.');
  data=await responses[0].json();
  if(responses[1])users=(await responses[1].json()).users;
  if(!location.hash)location.hash='#/dashboard';lastHash=location.hash;render();
}catch(error){$('#app').innerHTML=`<div class="notice">${esc(error.message)}. Muat ulang halaman atau masuk kembali.</div>`;}})();
