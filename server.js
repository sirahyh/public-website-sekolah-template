const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const auth = require('./auth');

const root = __dirname;
const contentFile = path.join(root, 'cms-content.json');
const allowedPages = new Set(['index.html','profil.html','akademik.html','siswa.html','informasi.html','fasilitas.html','berita.html','galeri.html','pendaftaran.html','kontak.html','admin.html','login.html','register.html']);
const allowedFiles = new Set(['styles.css','interactions.js','demo-store.js','cms-render.js','demo-public.js','admin.css','admin.js','login.css','login.js','register.js','assets/favicon.svg']);
const mimes = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};

function send(res, status, data, type='application/json; charset=utf-8', headers={}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, {'Content-Type':type,'Content-Length':Buffer.byteLength(body),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
  res.end(body);
}
const etagOf = raw => `"${crypto.createHash('sha256').update(raw).digest('hex').slice(0,32)}"`;
function redirect(res, location) {res.writeHead(302,{'Location':location,'Cache-Control':'no-store'});res.end();}
function requireAccess(req,res,roles,mutation=false) {
  const session=auth.readSession(req);
  if(!session){send(res,401,{error:'Sesi berakhir. Silakan masuk kembali.'});return null;}
  if(!roles.includes(session.user.role)){send(res,403,{error:'Anda tidak memiliki izin untuk tindakan ini.'});return null;}
  if(mutation&&req.headers?.['x-csrf-token']!==session.csrf){send(res,403,{error:'Token keamanan tidak valid. Muat ulang halaman admin.'});return null;}
  if(mutation&&req.headers?.origin&&new URL(req.headers.origin).host!==req.headers.host){send(res,403,{error:'Asal permintaan tidak diizinkan.'});return null;}
  return session;
}
function readBody(req, max=3_000_000) {
  return new Promise((resolve,reject)=>{
    const parts=[]; let size=0;
    req.on('data', chunk=>{ size+=chunk.length; if(size>max){reject(new Error('Ukuran data terlalu besar.'));req.destroy();} else parts.push(chunk); });
    req.on('end',()=>resolve(Buffer.concat(parts)));
    req.on('error',reject);
  });
}
function validate(data) {
  const original=JSON.parse(fs.readFileSync(contentFile,'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Format konten tidak valid.');
  for (const [key,sample] of Object.entries(original)) {
    const value=data[key];
    if (Array.isArray(sample)) {
      if (!Array.isArray(value) || value.length>100) throw new Error(`Modul ${key} tidak valid.`);
      for (const item of value) check(item,sample[0],key);
    } else check(value,sample,key);
  }
  const st=data.students;
  if (st.grades.length!==12 || st.grades.some(n=>!Number.isInteger(n)||n<0||n>10000)) throw new Error('Data kelas 1–12 harus berupa angka bulat positif.');
  for(const key of ['girls','boys','classGroups','clubs','extracurricular','osis']) if(!Number.isInteger(st[key])||st[key]<0||st[key]>100000) throw new Error(`Angka ${key} tidak valid.`);
  const start=data.calendar.startMonth, end=data.calendar.endMonth;
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(start)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(end)||start>end) throw new Error('Periode kalender tidak valid.');
  const [sy,sm]=start.split('-').map(Number), [ey,em]=end.split('-').map(Number);
  if((ey-sy)*12+em-sm>=24) throw new Error('Kalender maksimal 24 bulan.');
  const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
  const validStatus = value => value==='published'||value==='archived';
  for(const [from,to,title,type,status] of data.calendar.events){
    if(!isDate(from)||!isDate(to)||from>to||(status==='published'&&(to.slice(0,7)<start||from.slice(0,7)>end))||!['academic','exam','event','holiday'].includes(type)||!title.trim()||!validStatus(status)) throw new Error('Ada agenda kalender yang tidak valid atau berada di luar periode.');
  }
  for(const key of ['people','subjects','achievements','announcements','facilities','news','journal','gallery']) if(data[key].some(item=>!validStatus(item.status))) throw new Error(`Status pada modul ${key} tidak valid.`);
  if(data.admission.steps.some(item=>!validStatus(item.status))) throw new Error('Status langkah pendaftaran tidak valid.');
  for(const item of [...data.announcements,...data.news,...data.journal]) if(!isDate(item.date)) throw new Error('Tanggal pengumuman, berita, atau artikel tidak valid.');
  for(const key of ['news','journal']) {
    const ids=data[key].map(n=>n.id);
    if(ids.some(id=>!/^[a-z0-9-]+$/.test(id))||new Set(ids).size!==ids.length) throw new Error(`ID ${key} harus unik dan berisi huruf kecil, angka, atau tanda hubung.`);
  }
  return data;
}
function check(value, sample, name) {
  if (Array.isArray(sample)) {
    if(!Array.isArray(value)||value.length>100) throw new Error(`Data ${name} tidak valid.`);
    for(const item of value) check(item,sample[0],name);
  } else if (sample && typeof sample==='object') {
    if(!value||typeof value!=='object'||Array.isArray(value)) throw new Error(`Data ${name} tidak valid.`);
    for(const [key,child] of Object.entries(sample)) check(value[key],child,`${name}.${key}`);
  } else if(typeof value!==typeof sample || (typeof value==='string' && value.length>5000) || (typeof value==='number' && !Number.isFinite(value))) {
    throw new Error(`Kolom ${name} tidak valid.`);
  }
}
function rebuild() {
  const run=spawnSync(process.execPath,['build.js'],{cwd:root,encoding:'utf8'});
  if(run.status!==0) throw new Error(run.stderr || run.stdout || 'Gagal membangun situs.');
}
async function handler(req,res) {
  try {
    const url=new URL(req.url,'http://localhost');
    const pathname=decodeURIComponent(url.pathname);
    if(pathname==='/demo-content.json' && req.method==='GET') return send(res,200,fs.readFileSync(path.join(root,'demo-content.json'),'utf8'),'application/json; charset=utf-8');
    if(pathname==='/api/register' && req.method==='POST') {
      if(req.headers?.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'Asal permintaan tidak diizinkan.'});
      const key=`register:${req.socket?.remoteAddress||'local'}`;
      if(!auth.checkLoginRate(key))return send(res,429,{error:'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'});
      const input=JSON.parse((await readBody(req,100_000)).toString('utf8'));
      let user;
      try{user=auth.registerSelf(input);}catch(error){auth.recordLoginFailure(key);throw error;}
      auth.clearLoginFailures(key);
      const session=auth.createSession(user);
      return send(res,201,{user,csrf:session.csrf},'application/json; charset=utf-8',{'Set-Cookie':auth.cookieFor(req,session.token)});
    }
    if(pathname==='/api/login' && req.method==='POST') {
      if(req.headers?.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'Asal permintaan tidak diizinkan.'});
      const {username,password,client}=JSON.parse((await readBody(req,100_000)).toString('utf8'));
      const mobileClient=client==='mobile';
      const key=`login:${req.socket?.remoteAddress||'local'}:${String(username||'').trim().toLowerCase()}`;
      if(!auth.checkLoginRate(key))return send(res,429,{error:'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'});
      const user=auth.authenticate(username,password);
      if(!user){auth.recordLoginFailure(key);return send(res,401,{error:'Nama pengguna atau kata sandi tidak sesuai.'});}
      auth.clearLoginFailures(key);
      const session=auth.createSession(user);
      // App mobile tidak memakai cookie: token dikirim di body hanya bila diminta, lalu dipakai sebagai header Authorization.
      if(mobileClient)return send(res,200,{user,csrf:session.csrf,token:session.token});
      return send(res,200,{user,csrf:session.csrf},'application/json; charset=utf-8',{'Set-Cookie':auth.cookieFor(req,session.token)});
    }
    if(pathname==='/api/session' && req.method==='GET') {
      const session=requireAccess(req,res,['admin','editor','viewer']);
      if(!session)return;
      return send(res,200,{user:session.user,csrf:session.csrf});
    }
    if(pathname==='/api/logout' && req.method==='POST') {
      const session=requireAccess(req,res,['admin','editor','viewer'],true);
      if(!session)return;
      auth.revokeSession(req);
      return send(res,200,{ok:true},'application/json; charset=utf-8',{'Set-Cookie':auth.clearCookie});
    }
    if(pathname==='/api/users' && req.method==='GET') {
      if(!requireAccess(req,res,['admin']))return;
      return send(res,200,{users:auth.listUsers()});
    }
    if(pathname==='/api/users' && req.method==='POST') {
      if(!requireAccess(req,res,['admin'],true))return;
      const user=auth.addUser(JSON.parse((await readBody(req,100_000)).toString('utf8')));
      return send(res,201,{user});
    }
    const userMatch=/^\/api\/users\/([a-f0-9-]+)$/.exec(pathname);
    if(userMatch && req.method==='PUT') {
      const session=requireAccess(req,res,['admin'],true);
      if(!session)return;
      const user=auth.updateUser(session.user.id,userMatch[1],JSON.parse((await readBody(req,100_000)).toString('utf8')));
      return send(res,200,{user});
    }
    if(pathname==='/api/content' && req.method==='GET') {
      if(!requireAccess(req,res,['admin','editor','viewer']))return;
      const raw=fs.readFileSync(contentFile,'utf8');
      return send(res,200,JSON.parse(raw),'application/json; charset=utf-8',{'ETag':etagOf(raw)});
    }
    if(pathname==='/api/content' && req.method==='PUT') {
      if(!requireAccess(req,res,['admin','editor'],true))return;
      const next=validate(JSON.parse((await readBody(req)).toString('utf8')));
      const previous=fs.readFileSync(contentFile,'utf8');
      if(req.headers?.['if-match']&&req.headers['if-match']!==etagOf(previous))return send(res,412,{error:'Konten sudah diubah dari perangkat lain. Muat ulang data terbaru sebelum menyimpan.'});
      const temp=contentFile+'.tmp';
      fs.writeFileSync(temp,JSON.stringify(next,null,2)+'\n');
      fs.renameSync(temp,contentFile);
      try { rebuild(); } catch(error) { fs.writeFileSync(contentFile,previous); rebuild(); throw error; }
      return send(res,200,{ok:true,message:'Konten tersimpan dan halaman publik diperbarui.'},'application/json; charset=utf-8',{'ETag':etagOf(fs.readFileSync(contentFile,'utf8'))});
    }
    if(pathname==='/api/upload' && req.method==='POST') {
      if(!requireAccess(req,res,['admin','editor'],true))return;
      const {name,data}=JSON.parse((await readBody(req,8_000_000)).toString('utf8'));
      const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(data||'');
      if(!match) throw new Error('Gunakan gambar JPG, PNG, atau WebP.');
      const bytes=Buffer.from(match[2],'base64');
      if(bytes.length>4_000_000||bytes.length<20) throw new Error('Ukuran gambar harus di bawah 4 MB.');
      const signatures={jpeg:bytes[0]===0xff&&bytes[1]===0xd8,png:bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),webp:bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'};
      if(!signatures[match[1]]) throw new Error('Isi file gambar tidak valid.');
      const ext=match[1]==='jpeg'?'jpg':match[1];
      const filename=`${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const dir=path.join(root,'assets/uploads'); fs.mkdirSync(dir,{recursive:true});
      fs.writeFileSync(path.join(dir,filename),bytes);
      return send(res,200,{path:`assets/uploads/${filename}`,name:String(name||'gambar')});
    }
    if(req.method!=='GET' && req.method!=='HEAD') return send(res,405,{error:'Metode tidak didukung.'});
    const file=pathname==='/'?'index.html':pathname==='/admin'?'admin.html':pathname==='/login'?'login.html':pathname==='/register'?'register.html':pathname.slice(1);
    if(!allowedPages.has(file)&&!allowedFiles.has(file)&&!/^assets\/(images|uploads)\/[\w.-]+\.(jpg|jpeg|png|webp)$/.test(file)) return send(res,404,{error:'Halaman tidak ditemukan.'});
    const session=['admin.html','login.html','register.html'].includes(file)?auth.readSession(req):null;
    const browserDemo=url.searchParams.has('demo');
    const serverSuffix=url.searchParams.has('server')?'?server=1':'';
    if(file==='admin.html'&&!session&&!browserDemo)return redirect(res,(auth.hasUsers()?'/login.html':'/register.html')+serverSuffix);
    if(file==='login.html'&&!auth.hasUsers()&&!browserDemo)return redirect(res,'/register.html'+serverSuffix);
    if(['login.html','register.html'].includes(file)&&session&&!browserDemo)return redirect(res,'/admin.html'+serverSuffix);
    const full=path.join(root,file);
    if(!fs.existsSync(full)) return send(res,404,{error:'File tidak ditemukan.'});
    res.writeHead(200,{'Content-Type':mimes[path.extname(full)]||'application/octet-stream','Cache-Control':file.endsWith('.html')||['admin.js','admin.css','login.js','login.css','register.js'].includes(file)?'no-store':'public, max-age=3600','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD') return res.end();
    fs.createReadStream(full).pipe(res);
  } catch(error) { send(res,400,{error:error.message||'Terjadi kesalahan.'}); }
}

if(require.main===module) {
  if(process.argv.includes('--reset-admin')) {
    const credentials=auth.resetAdmin();
    console.log(`Kata sandi baru untuk ${credentials.username}: ${credentials.password}`);
  } else {
    const port=Number(process.env.PORT||3000);
    const host=process.env.SEKOLAH_HOST||'127.0.0.1';
    http.createServer(handler).listen(port,host,()=>{
      console.log(`CMS tersedia di http://${host==='0.0.0.0'?'127.0.0.1':host}:${port}/admin.html`);
      if(host!=='127.0.0.1')console.log(`Server juga mendengarkan di ${host}:${port} untuk app mobile pada jaringan lokal.`);
    });
  }
}
module.exports={handler,validate};
