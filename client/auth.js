// Autenticação independente do motor 3D; sem reload e sem handlers duplicados.
(()=>{
 const $=id=>document.getElementById(id),status=t=>{const e=$('authStatus');if(e)e.textContent=t;};
 let busy=false;
 async function submit(mode,event){
  event?.preventDefault();event?.stopImmediatePropagation();if(busy)return;
  const email=$('authEmail')?.value.trim()||'',password=$('authPassword')?.value||'',name=$('authName')?.value.trim()||'';
  if(mode==='register'&&name.length<3)return status('Escolha um nick com pelo menos 3 caracteres.');
  if(!email||!password)return status('Preencha e-mail e senha.');
  if(password.length<8)return status('A senha precisa ter pelo menos 8 caracteres.');
  busy=true;const buttons=[$('loginBtn'),$('registerBtn')].filter(Boolean);buttons.forEach(b=>b.disabled=true);
  status(mode==='register'?'Criando sua conta...':'Verificando seus dados...');
  try{
   const response=await fetch(location.origin+(mode==='register'?'/api/register':'/api/login'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,name})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'Não foi possível concluir. Tente novamente.');
   if(!data.token||!data.user)throw new Error('O servidor retornou uma resposta incompleta.');
   sessionStorage.setItem('mrlAuthToken',data.token);
   window.dispatchEvent(new CustomEvent('mvr-authenticated',{detail:{token:data.token,user:data.user}}));
   const label=$('signedInAs');if(label)label.textContent='Conectado: '+data.user.name+' · '+data.user.email+' · '+(data.user.role==='admin'?'ADMINISTRADOR':'JOGADOR');
   $('authScreen')?.classList.add('hidden');$('mainMenu')?.classList.remove('hidden');status('Acesso confirmado!');
  }catch(error){status(error.message||'Falha de conexão.');}
  finally{busy=false;buttons.forEach(b=>b.disabled=false);}
 }
 $('loginBtn')?.addEventListener('click',e=>submit('login',e),true);
 $('registerBtn')?.addEventListener('click',e=>submit('register',e),true);
})();