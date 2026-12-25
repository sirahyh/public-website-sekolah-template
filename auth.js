const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const usersFile = process.env.CMS_USERS_FILE || path.join(__dirname, 'cms-users.json');
const sessions = new Map();
const attempts = new Map();
const sessionLength = 8 * 60 * 60 * 1000;
const roles = new Set(['admin', 'editor', 'viewer']);
const publicUser = user => ({ id:user.id, name:user.name, username:user.username, role:user.role, active:user.active, createdAt:user.createdAt });

function readUsers() {
  if (!fs.existsSync(usersFile)) return [];
  const parsed = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
  if (!Array.isArray(parsed)) throw new Error('Penyimpanan akun tidak valid.');
  let migrated=false;
  const used=new Set(parsed.map(user=>user.username).filter(Boolean));
  for(const user of parsed) if(!user.username) {
    const base=String(user.email?.split('@')[0]||user.name||'pengguna').toLowerCase().normalize('NFKD').replace(/[^a-z0-9._-]/g,'').slice(0,28)||'pengguna';
    let username=base.length<3?`${base}akun`:base, index=2;
    while(used.has(username))username=`${base}${index++}`;
    user.username=username;used.add(username);migrated=true;
  }
  if(migrated)writeUsers(parsed);
  return parsed;
}
function writeUsers(users) {
  fs.mkdirSync(path.dirname(usersFile), {recursive:true});
  const temp = `${usersFile}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(users, null, 2) + '\n', {mode:0o600});
  fs.chmodSync(temp, 0o600);
  fs.renameSync(temp, usersFile);
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}
function newPassword() { return crypto.randomBytes(18).toString('base64url'); }
function hasUsers() {return readUsers().length>0;}
function registerSelf(input) {
  const name=String(input.name||'').trim(), username=String(input.username||'').trim().toLowerCase();
  const password=String(input.password||''), confirmPassword=String(input.confirmPassword||'');
  if(name.length<2||name.length>100)throw new Error('Nama harus berisi 2–100 karakter.');
  if(!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username))throw new Error('Nama pengguna harus berisi 3–32 huruf kecil, angka, titik, garis bawah, atau tanda hubung.');
  if(password.length<12||password.length>256)throw new Error('Kata sandi minimal 12 karakter.');
  if(password!==confirmPassword)throw new Error('Ulangi kata sandi dengan benar.');
  const users=readUsers();
  if(users.some(user=>user.username===username))throw new Error('Nama pengguna sudah dipakai.');
  const user={id:crypto.randomUUID(),name,username,role:users.length?'editor':'admin',active:true,passwordHash:hashPassword(password),createdAt:new Date().toISOString()};
  users.push(user);writeUsers(users);return publicUser(user);
}
function resetAdmin() {
  const users = readUsers();
  const admin = users.find(user => user.active && user.role === 'admin');
  if (!admin) throw new Error('Akun administrator aktif tidak ditemukan.');
  const password = newPassword();
  admin.passwordHash = hashPassword(password);
  writeUsers(users);
  revokeUser(admin.id);
  return {username:admin.username,password};
}
function cleanExpired() {
  const now = Date.now();
  for (const [token, session] of sessions) if (session.expiresAt <= now) sessions.delete(token);
}
function createSession(user) {
  cleanExpired();
  const token = crypto.randomBytes(32).toString('base64url');
  const csrf = crypto.randomBytes(24).toString('base64url');
  sessions.set(crypto.createHash('sha256').update(token).digest('hex'), {userId:user.id,csrf,expiresAt:Date.now()+sessionLength});
  return {token,csrf};
}
function readSession(req) {
  cleanExpired();
  const cookie = String(req.headers?.cookie || '').split(';').map(part=>part.trim()).find(part=>part.startsWith('cms_session='));
  const bearer = /^Bearer ([A-Za-z0-9_-]{20,})$/.exec(String(req.headers?.authorization || ''))?.[1];
  const token = cookie?.slice('cms_session='.length) || bearer;
  if (!token) return null;
  const key = crypto.createHash('sha256').update(token).digest('hex');
  const session = sessions.get(key);
  if (!session) return null;
  const user = readUsers().find(item=>item.id===session.userId && item.active);
  if (!user) {sessions.delete(key);return null;}
  return {user:publicUser(user),csrf:session.csrf,key};
}
function revokeSession(req) {
  const session = readSession(req);
  if (session) sessions.delete(session.key);
}
function revokeUser(userId) {for(const [key,session] of sessions) if(session.userId===userId)sessions.delete(key);}
function cookieFor(req, token) {
  const secure = req.socket?.encrypted ? '; Secure' : '';
  return `cms_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionLength/1000}${secure}`;
}
const clearCookie = 'cms_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0';
function checkLoginRate(key) {
  const now=Date.now(), entry=attempts.get(key);
  if (entry && entry.until>now && entry.count>=5) return false;
  if (!entry || entry.until<=now) attempts.set(key,{count:0,until:now+15*60*1000});
  return true;
}
function recordLoginFailure(key) {const entry=attempts.get(key);if(entry)entry.count++;}
function clearLoginFailures(key) {attempts.delete(key);}
function authenticate(username, password) {
  const user=readUsers().find(item=>item.username===String(username||'').trim().toLowerCase() && item.active);
  if (!user || !verifyPassword(String(password||''),user.passwordHash)) return null;
  return publicUser(user);
}
function listUsers() {return readUsers().map(publicUser);}
function validateUserInput(input,creating=false) {
  const name=String(input.name||'').trim(),username=String(input.username||'').trim().toLowerCase();
  const role=String(input.role||''),active=input.active;
  const password=String(input.password||'');
  if(name.length<2||name.length>100)throw new Error('Nama harus berisi 2–100 karakter.');
  if(!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username))throw new Error('Nama pengguna harus berisi 3–32 huruf kecil, angka, titik, garis bawah, atau tanda hubung.');
  if(!roles.has(role))throw new Error('Peran akun tidak valid.');
  if(typeof active!=='boolean')throw new Error('Status akun tidak valid.');
  if((creating||password)&& (password.length<12||password.length>256))throw new Error('Kata sandi minimal 12 karakter.');
  return {name,username,role,active,password};
}
function addUser(input) {
  const next=validateUserInput(input,true),users=readUsers();
  if(users.some(user=>user.username===next.username))throw new Error('Nama pengguna sudah dipakai.');
  const user={id:crypto.randomUUID(),name:next.name,username:next.username,role:next.role,active:next.active,passwordHash:hashPassword(next.password),createdAt:new Date().toISOString()};
  users.push(user);writeUsers(users);return publicUser(user);
}
function updateUser(actorId,id,input) {
  const next=validateUserInput(input,false),users=readUsers(),user=users.find(item=>item.id===id);
  if(!user)throw new Error('Akun tidak ditemukan.');
  if(users.some(item=>item.id!==id&&item.username===next.username))throw new Error('Nama pengguna sudah dipakai.');
  if(id===actorId&&(!next.active||next.role!=='admin'))throw new Error('Administrator tidak dapat menonaktifkan atau menurunkan perannya sendiri.');
  const activeAdmins=users.filter(item=>item.active&&item.role==='admin');
  if(user.active&&user.role==='admin'&&(!next.active||next.role!=='admin')&&activeAdmins.length<=1)throw new Error('Minimal satu administrator aktif harus tersedia.');
  Object.assign(user,{name:next.name,username:next.username,role:next.role,active:next.active});
  if(next.password)user.passwordHash=hashPassword(next.password);
  writeUsers(users);
  if(!next.active||next.password||next.role!=='admin')revokeUser(user.id);
  return publicUser(user);
}

module.exports={hasUsers,registerSelf,resetAdmin,authenticate,createSession,readSession,revokeSession,cookieFor,clearCookie,checkLoginRate,recordLoginFailure,clearLoginFailures,listUsers,addUser,updateUser};
