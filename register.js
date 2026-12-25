const form=document.getElementById('register-form');
const submit=document.getElementById('register-submit');
const error=document.getElementById('register-error');
let demoMode=false;
try{demoMode=Boolean(window.SchoolDemo?.enabled());}catch(cause){error.textContent=cause.message;error.hidden=false;}
if(demoMode){
  document.title='Daftar Demo | Cakrawala Nusantara';
  document.querySelector('.login-card .eyebrow').textContent='MULAI DEMO';
  document.querySelector('.login-card h2').textContent='Buat ruang demo';
  document.querySelector('.login-card .intro').textContent='Isi nama dan nama pengguna sebagai penanda ruang demo di browser ini. Tidak perlu kata sandi.';
  document.querySelector('.story-note').textContent='Data demo hanya tersimpan di browser ini selama 24 jam.';
  for(const key of ['password','confirmPassword']){const input=form.elements[key];input.required=false;input.disabled=true;input.closest('label').hidden=true;}
  document.querySelector('.show-password').hidden=true;
  submit.firstChild.textContent='Buat demo dan buka dashboard ';
  const link=document.querySelector('.account-switch a');link.href='login.html?demo=1';link.textContent='Lanjutkan demo sebelumnya →';
}
document.getElementById('show-password').addEventListener('change',event=>{
  const type=event.currentTarget.checked?'text':'password';
  form.elements.password.type=type;
  form.elements.confirmPassword.type=type;
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  error.hidden=true;
  if(demoMode){
    try{window.SchoolDemo.createProfile(form.elements.name.value,form.elements.username.value);location.assign('/admin.html?demo=1');}
    catch(cause){error.textContent=cause.message;error.hidden=false;}
    return;
  }
  if(form.elements.password.value!==form.elements.confirmPassword.value){error.textContent='Ulangi kata sandi dengan benar.';error.hidden=false;form.elements.confirmPassword.focus();return;}
  submit.disabled=true;submit.firstChild.textContent='Membuat akun… ';
  try {
    const response=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.elements.name.value.trim(),username:form.elements.username.value.trim(),password:form.elements.password.value,confirmPassword:form.elements.confirmPassword.value})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Gagal membuat akun.');
    location.assign('/admin.html');
  }catch(cause){error.textContent=cause.message;error.hidden=false;}
  finally{submit.disabled=false;submit.firstChild.textContent='Daftar dan buka dashboard ';}
});
