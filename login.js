const form=document.getElementById('login-form');
const submit=document.getElementById('login-submit');
const error=document.getElementById('login-error');
let demoMode=false;
try{demoMode=Boolean(window.SchoolDemo?.enabled());}catch(cause){error.textContent=cause.message;error.hidden=false;}
if(demoMode){
  const demo=window.SchoolDemo;
  const active=demo.currentProfile();
  if(active)location.replace('/admin.html?demo=1');
  else {
    const profiles=demo.profiles();
    if(!profiles.length)location.replace('/register.html?demo=1');
    form.hidden=true;
    document.title='Masuk Demo | Cakrawala Nusantara';
    document.querySelector('.login-card .eyebrow').textContent='RUANG DEMO';
    document.querySelector('.login-card h2').textContent='Lanjutkan demo';
    document.querySelector('.login-card .intro').textContent='Pilih ruang demo yang tersimpan di browser ini.';
    document.querySelector('.story-note').textContent='Perubahan hanya terlihat pada browser ini.';
    const list=document.createElement('div');list.className='demo-profile-list';
    for(const profile of profiles){
      const button=document.createElement('button');button.type='button';button.className='secondary-action demo-profile';
      button.textContent=`${profile.name} · @${profile.username} · berlaku sampai ${new Date(profile.expiresAt).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}`;
      button.addEventListener('click',()=>{try{demo.selectProfile(profile.id);location.assign('/admin.html?demo=1');}catch(cause){error.textContent=cause.message;error.hidden=false;}});
      list.append(button);
    }
    document.querySelector('.account-switch').before(list);
    document.querySelector('.account-switch span').textContent='Ingin mencoba dengan data baru?';
    const register=document.querySelector('.account-switch a');register.href='register.html?demo=1';register.textContent='Buat demo baru →';
  }
}
document.getElementById('show-password').addEventListener('change',event=>{
  form.elements.password.type=event.currentTarget.checked?'text':'password';
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(demoMode)return;
  if(!form.reportValidity())return;
  error.hidden=true;submit.disabled=true;submit.firstChild.textContent='Memeriksa akun… ';
  try {
    const response=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.elements.username.value.trim(),password:form.elements.password.value})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Gagal masuk.');
    location.assign('/admin.html');
  }catch(cause){error.textContent=cause.message;error.hidden=false;}
  finally{submit.disabled=false;submit.firstChild.textContent='Masuk ke dashboard ';}
});
