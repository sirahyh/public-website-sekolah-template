const form=document.getElementById('register-form');
const submit=document.getElementById('register-submit');
const error=document.getElementById('register-error');
document.getElementById('show-password').addEventListener('change',event=>{
  const type=event.currentTarget.checked?'text':'password';
  form.elements.password.type=type;
  form.elements.confirmPassword.type=type;
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  error.hidden=true;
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
