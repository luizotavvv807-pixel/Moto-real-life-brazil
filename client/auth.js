// Autenticação independente do motor 3D: continua funcionando mesmo se o jogo demorar a iniciar.
(()=>{
 const $=id=>document.getElementById(id);
 const status=t=>{const el=$('authStatus');if(el)el.textContent=t;};
 function apiBase(){
  if(location.protocol==='http:'||location.protocol==='https:')return location.origin;
  const raw=$('serverUrl')?.value.trim()||$('serverUrl2')?.value.trim()||'';
  if(!raw)return '';
  try{const u=new URL(raw);if(u.protocol==='wss:')u.protocol='https:';else if(u.protocol==='ws:')u.protocol='http:';else if(u.protocol!=='https:'&&u.protocol!=='http:')return '';return u.origin;}catch{return '';}
 }
 window.mvrApiBase=apiBase;
 let busy=false;
 async function submit(mode,event){
  event.preventDefault();event.stopImmediatePropagation();if(busy)return;
  const email=$('authEmail')?.value.trim()||'';
  const password=$('authPassword')?.value||'';
  const name=$('authName')?.value.trim()||'';
  if(mode==='register'&&name.length<3)return status('Escolha um nick com pelo menos 3 caracteres.');
  if(!email||!password)return status('Preencha e-mail e senha.');
  if(password.length<8)return status('A senha precisa ter pelo menos 8 caracteres.');
  busy=true;const buttons=[$('loginBtn'),$('registerBtn')].filter(Boolean);buttons.forEach(b=>b.disabled=true);
  status(mode==='register'?'Criando sua conta...':'Verificando seus dados...');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
  try{
   const base=apiBase();if(!base)throw new Error('Configure o endereço do servidor nas configurações antes de entrar ou criar uma conta.');
   const response=await fetch(base+(mode==='register'?'/api/register':'/api/login'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,name}),signal:controller.signal,cache:'no-store'});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'Servidor recusou a solicitação ('+response.status+').');
   if(!data.token||!data.user)throw new Error('Resposta inválida do servidor.');
   localStorage.setItem('mrlAuthToken',data.token);
   window.dispatchEvent(new CustomEvent('mvr-authenticated',{detail:{token:data.token,user:data.user}}));
   const label=$('signedInAs');if(label)label.textContent='Conectado: '+data.user.name+' · '+data.user.email+' · '+(data.user.role==='admin'?'ADMINISTRADOR':'JOGADOR');
   $('authScreen')?.classList.add('hidden');$('mainMenu')?.classList.remove('hidden');status('Acesso confirmado!');
  }catch(error){status(error.name==='AbortError'?'O servidor demorou para responder. Tente novamente.':(error.message||'Falha de conexão.'));}
  finally{clearTimeout(timeout);busy=false;buttons.forEach(b=>b.disabled=false);}
 }
 $('loginBtn')?.addEventListener('click',e=>submit('login',e),true);
 $('registerBtn')?.addEventListener('click',e=>submit('register',e),true);
})();
