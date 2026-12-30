const WebSocket = require('ws');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) { console.error('SESSION_SECRET precisa ser configurada em produção.'); process.exit(1); }
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_SETUP_CODE = String(process.env.ADMIN_SETUP_CODE || '');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
let users = [];
try { users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); if (!Array.isArray(users)) users = []; } catch { users = []; }
function saveUsers() { const tmp = USERS_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(users, null, 2), { mode: 0o600 }); fs.renameSync(tmp, USERS_FILE); }
function json(res, status, body) { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Headers':'Content-Type, Authorization', 'Access-Control-Allow-Methods':'GET,POST,OPTIONS' }); res.end(JSON.stringify(body)); }
function readBody(req) { return new Promise((resolve, reject) => { let raw=''; req.on('data', c => { raw += c; if (raw.length > 12000) { reject(new Error('Corpo muito grande')); req.destroy(); } }); req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('JSON inválido')); } }); req.on('error', reject); }); }
function sign(payload) { const body = Buffer.from(JSON.stringify(payload)).toString('base64url'); const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url'); return body+'.'+sig; }
function verify(token) { try { const [body,sig] = String(token||'').split('.'); if (!body || !sig) return null; const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest(); const actual = Buffer.from(sig,'base64url'); if (actual.length !== expected.length || !crypto.timingSafeEqual(actual,expected)) return null; const p = JSON.parse(Buffer.from(body,'base64url').toString()); if (p.exp < Date.now()) return null; return p; } catch { return null; } }
function authUser(req) { const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):''; const p=verify(token); return p ? users.find(u=>u.id===p.sub) || null : null; }
const attempts = new Map();
function rateOk(req) { const ip=req.socket.remoteAddress||'unknown'; const now=Date.now(); const a=(attempts.get(ip)||[]).filter(t=>now-t<60000); if(a.length>=12){attempts.set(ip,a);return false;} a.push(now);attempts.set(ip,a);return true; }
async function authRoutes(req,res,url) {
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS'});return res.end();}
 if(url.pathname==='/api/health'&&req.method==='GET') return json(res,200,{ok:true,service:'moto-real-life-auth'});
 if(url.pathname==='/api/register'&&req.method==='POST'){
  if(!rateOk(req)) return json(res,429,{error:'Muitas tentativas. Aguarde um minuto.'});
  let b;try{b=await readBody(req)}catch(e){return json(res,400,{error:e.message});}
  const email=String(b.email||'').trim().toLowerCase(), name=String(b.name||'Piloto').trim().slice(0,18), password=String(b.password||'');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res,400,{error:'Informe um e-mail válido.'});
  if(password.length<8||password.length>128) return json(res,400,{error:'A senha deve ter entre 8 e 128 caracteres.'});
  if(users.some(u=>u.email===email)) return json(res,409,{error:'Este e-mail já possui conta. Entre em vez de criar outra.'});
  const salt=crypto.randomBytes(16).toString('hex'); const hash=(await scrypt(password,salt,64)).toString('hex');
  const wantsAdmin=!!ADMIN_EMAIL && email===ADMIN_EMAIL && !!ADMIN_SETUP_CODE && String(b.adminCode||'')===ADMIN_SETUP_CODE;
  const user={id:crypto.randomUUID(),email,name,salt,hash,role:wantsAdmin?'admin':'player',createdAt:new Date().toISOString()}; users.push(user); saveUsers();
  const token=sign({sub:user.id,exp:Date.now()+30*24*60*60*1000}); return json(res,201,{token,user:{email:user.email,name:user.name,role:user.role}});
 }
 if(url.pathname==='/api/login'&&req.method==='POST'){
  if(!rateOk(req)) return json(res,429,{error:'Muitas tentativas. Aguarde um minuto.'});
  let b;try{b=await readBody(req)}catch(e){return json(res,400,{error:e.message});}
  const email=String(b.email||'').trim().toLowerCase(), password=String(b.password||''); const user=users.find(u=>u.email===email);
  if(!user) return json(res,401,{error:'E-mail ou senha incorretos.'});
  const candidate=await scrypt(password,user.salt,64); const stored=Buffer.from(user.hash,'hex');
  if(candidate.length!==stored.length||!crypto.timingSafeEqual(candidate,stored)) return json(res,401,{error:'E-mail ou senha incorretos.'});
  const token=sign({sub:user.id,exp:Date.now()+30*24*60*60*1000}); return json(res,200,{token,user:{email:user.email,name:user.name,role:user.role}});
 }
 if(url.pathname==='/api/me'&&req.method==='GET') { const u=authUser(req); return u?json(res,200,{user:{email:u.email,name:u.name,role:u.role}}):json(res,401,{error:'Sessão inválida ou expirada.'}); }
 if(url.pathname==='/api/save'&&req.method==='GET') {
  const u=authUser(req);
  return u?json(res,200,{save:u.gameSave||null}):json(res,401,{error:'Entre na conta para carregar o progresso.'});
 }
 if(url.pathname==='/api/save'&&req.method==='POST') {
  const u=authUser(req);
  if(!u)return json(res,401,{error:'Entre na conta para salvar o progresso.'});
  let b;try{b=await readBody(req)}catch(e){return json(res,400,{error:e.message});}
  if(!b.save||typeof b.save!=='object'||Array.isArray(b.save))return json(res,400,{error:'Dados de progresso inválidos.'});
  const allowed=['money','rep','jobs','upgrade','heat','mission','fuel','engine','vehicle','jacket','helmet','gearMode','compactHud','properties','owned','position','worldTime','weather','skin','hair','version','updatedAt'];
  const clean={};
  for(const key of allowed)if(Object.prototype.hasOwnProperty.call(b.save,key))clean[key]=b.save[key];
  for(const key of ['money','rep','jobs','upgrade','heat','fuel','engine','jacket','helmet','worldTime','skin','hair']){
   if(clean[key]!==undefined){const n=Number(clean[key]);if(!Number.isFinite(n))return json(res,400,{error:'Campo numérico inválido: '+key});clean[key]=Math.max(0,Math.min(key==='money'?100000000:key==='fuel'?100:10000000,n));}
  }
  if(clean.vehicle!==undefined&&(typeof clean.vehicle!=='string'||clean.vehicle.length>60))return json(res,400,{error:'Veículo inválido.'});
  if(clean.gearMode!==undefined&&!['AUTO','MANUAL'].includes(clean.gearMode))return json(res,400,{error:'Câmbio inválido.'});
  if(clean.weather!==undefined&&!['clear','rain'].includes(clean.weather))return json(res,400,{error:'Clima inválido.'});
  if(clean.properties!==undefined&&(!Array.isArray(clean.properties)||clean.properties.length>100||clean.properties.some(x=>typeof x!=='string'||x.length>60)))return json(res,400,{error:'Lista de imóveis inválida.'});
  if(clean.owned!==undefined&&(!Array.isArray(clean.owned)||clean.owned.length>100||clean.owned.some(x=>typeof x!=='string'||x.length>60)))return json(res,400,{error:'Lista de veículos inválida.'});
  if(clean.position!==undefined){
   const p=clean.position;
   if(!p||typeof p!=='object'||!Number.isFinite(Number(p.x))||!Number.isFinite(Number(p.z))||!Number.isFinite(Number(p.rotation)))return json(res,400,{error:'Posição inválida.'});
   clean.position={x:Math.max(-2450,Math.min(2450,Number(p.x))),z:Math.max(-2450,Math.min(2450,Number(p.z))),rotation:Number(p.rotation)};
  }
  const encoded=JSON.stringify(clean);
  if(encoded.length>10000)return json(res,413,{error:'Progresso excede o limite permitido.'});
  clean.updatedAt=Date.now();u.gameSave=clean;saveUsers();
  return json(res,200,{ok:true,updatedAt:clean.updatedAt});
 }
 if(url.pathname==='/api/admin/claim'&&req.method==='POST') { const u=authUser(req); if(!u) return json(res,401,{error:'Entre na conta primeiro.'}); let b;try{b=await readBody(req)}catch(e){return json(res,400,{error:e.message});} if(!ADMIN_EMAIL||u.email!==ADMIN_EMAIL||!ADMIN_SETUP_CODE||String(b.adminCode||'')!==ADMIN_SETUP_CODE) return json(res,403,{error:'Não autorizado para ativar administrador.'}); u.role='admin';saveUsers();return json(res,200,{ok:true,user:{email:u.email,name:u.name,role:u.role}}); }
 if(url.pathname==='/api/admin/status'&&req.method==='GET') { const u=authUser(req); return u&&u.role==='admin'?json(res,200,{ok:true,role:'admin'}):json(res,403,{error:'Acesso restrito ao administrador.'}); }
 return json(res,404,{error:'Rota não encontrada.'});
}
const PUBLIC_DIR = path.resolve(__dirname, '../client');
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
const MODEL_ASSETS = new Set(["red-commuter-motorcycle","orange-dirt-bike","naked-street-motorcycle","blue-sport-bike-motorcycle","black-cruiser-motorcycle","red-sport-bike-motorcycle","green-motocross-bike","blue-street-motorbike","touring-motorcycle","cafe-racer-motorcycle","modern-commuter-scooter","adventure-touring-motorcycle","red-sport-bike-motorcycle","cyberpunk-motorcycle","mint-green-retro-scooter","black-moped","scrambler-motorcycle","bobber-motorcycle","vintage-classic-motorcycle","blue-hatchback-car","silver-sedan-car","blue-pickup-truck","jdm-tuner-sports-car","1960s-fastback-coupe"]);
const modelCacheDir = path.join(DATA_DIR, 'models');
const localModelDir = path.join(PUBLIC_DIR, 'models');
fs.mkdirSync(modelCacheDir, { recursive: true });
async function serveModel(req,res,url){
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
 const match=url.pathname.match(/^\/models\/([a-z0-9-]+)\.glb$/);
 if(!match||!MODEL_ASSETS.has(match[1])){res.writeHead(404);return res.end('Modelo não encontrado.');}
 const slug=match[1],file=path.join(modelCacheDir,slug+'.glb');
 try{
  let data;
  try{data=fs.readFileSync(path.join(localModelDir,slug+'.glb'))}catch{
   try{data=fs.readFileSync(file)}catch{
    const upstream=await fetch('https://mint.gg/free-3d-models/download/'+slug+'.glb',{redirect:'follow',headers:{'User-Agent':'MotoVidaRealBrasil/1.0'}});
    if(!upstream.ok)throw new Error('Origem respondeu '+upstream.status);
    const buffer=Buffer.from(await upstream.arrayBuffer());
    if(buffer.length<20||buffer.length>15000000||buffer.toString('ascii',0,4)!=='glTF')throw new Error('Arquivo GLB inválido ou fora do limite.');
    fs.writeFileSync(file,buffer);data=buffer;
   }
  }
  res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':data.length,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=31536000'});
  if(req.method==='HEAD')return res.end();res.end(data);
 }catch(err){console.error('Falha ao obter modelo 3D',slug,err.message);res.writeHead(502,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end('Modelo 3D temporariamente indisponível.');}
}
function serveStatic(req,res,url){
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
 let pathname;try{pathname=decodeURIComponent(url.pathname)}catch{return json(res,400,{error:'Caminho inválido.'});}
 if(pathname==='/'||pathname==='/index.html')pathname='/index.html';
 const file=path.resolve(PUBLIC_DIR,'.'+pathname);
 if(!file.startsWith(PUBLIC_DIR+path.sep)&&file!==path.join(PUBLIC_DIR,'index.html')){res.writeHead(403);return res.end('Forbidden');}
 fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Arquivo não encontrado.');}
  res.writeHead(200,{'Content-Type':MIME[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':st.size,'X-Content-Type-Options':'nosniff','Cache-Control':path.extname(file)==='.html'?'no-cache':'public, max-age=3600'});
  if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
 });
}
const server = http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname.startsWith('/models/')) return serveModel(req,res,url);if(url.pathname.startsWith('/api/')) return authRoutes(req,res,url).catch(()=>json(res,500,{error:'Erro interno do servidor.'}));return serveStatic(req,res,url);});
const wss = new WebSocket.Server({ noServer:true, maxPayload:2048, perMessageDeflate:false }); const players = new Map();
// Browser clients answer WebSocket ping frames automatically. Keep idle players connected
// while still removing dead network sessions promptly. Short intervals are injectable in tests.
const WS_HEARTBEAT_MS = Math.max(100, Number(process.env.WS_HEARTBEAT_MS) || 15000);
const WS_TIMEOUT_MS = Math.max(WS_HEARTBEAT_MS * 2, Number(process.env.WS_TIMEOUT_MS) || 45000);
function broadcast(data,exclude){const msg=JSON.stringify(data);for(const [id,p] of players){if(id!==exclude&&p.ws.readyState===WebSocket.OPEN)p.ws.send(msg)}}
server.on('upgrade',(req,socket,head)=>{const url=new URL(req.url,'http://localhost');const payload=verify(url.searchParams.get('token'));const user=payload&&users.find(u=>u.id===payload.sub);if(!user){socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');socket.destroy();return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req,user));});
wss.on('connection', (ws,req,user) => {
 const id=crypto.randomBytes(6).toString('hex');
 const player={id,name:user.name,x:0,z:0,rot:0,mode:'bike',role:user.role,ws,lastMoveAt:0,lastSeen:Date.now()};
 players.set(id,player);
 ws.on('pong',()=>{player.lastSeen=Date.now();});
 const publicPlayers=()=>[...players.values()].filter(p=>p.id!==id).map(({id,name,x,z,rot,mode})=>({id,name,x,z,rot,mode}));
 ws.send(JSON.stringify({type:'welcome',id,role:user.role,players:publicPlayers()}));
 ws.on('message',raw=>{
  player.lastSeen=Date.now();
  let m;try{m=JSON.parse(raw.toString())}catch{return;}
  if(!m||typeof m!=='object')return;
  if(m.type==='join'){player.name=user.name;return;}
  if(m.type==='move'){
   const now=Date.now();if(now-player.lastMoveAt<45)return;
   const x=Number(m.x),z=Number(m.z),rot=Number(m.rot);
   if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(rot))return;
   if(Math.abs(x)>1000||Math.abs(z)>10000||Math.abs(rot)>Math.PI*100)return;
   const elapsed=Math.max(.05,(now-player.lastMoveAt)/1000);
   const distance=Math.hypot(x-player.x,z-player.z);
   // Broad anti-teleport sanity limit; the server is still a prototype, not authoritative physics.
   if(player.lastMoveAt&&distance>Math.max(35,elapsed*95))return;
   player.x=x;player.z=z;player.rot=rot;player.mode=m.mode==='foot'?'foot':'bike';player.lastMoveAt=now;player.lastSeen=now;
  }
 });
 ws.on('close',()=>{players.delete(id);broadcast({type:'left',id});});
 ws.on('error',()=>{players.delete(id);});
});
setInterval(()=>broadcast({type:'state',players:[...players.values()].map(({id,name,x,z,rot,mode})=>({id,name,x,z,rot,mode}))}),100);
setInterval(()=>{const now=Date.now();for(const [id,p] of players){if(p.ws.readyState!==WebSocket.OPEN||now-p.lastSeen>WS_TIMEOUT_MS){try{p.ws.terminate()}catch{}players.delete(id);broadcast({type:'left',id});continue;}try{p.ws.ping();}catch{try{p.ws.terminate()}catch{}players.delete(id);broadcast({type:'left',id});}}},WS_HEARTBEAT_MS);
server.listen(PORT,()=>console.log('MOTO REAL LIFE server listening on '+PORT));
