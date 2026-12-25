const form=document.getElementById('login-form');
const submit=document.getElementById('login-submit');
const error=document.getElementById('login-error');
document.getElementById('show-password').addEventListener('change',event=>{
  form.elements.password.type=event.currentTarget.checked?'text':'password';
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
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
