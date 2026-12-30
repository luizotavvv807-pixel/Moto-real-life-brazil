import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const canvas=document.querySelector('#game');
const isMobile=/Android|iPhone|iPad/i.test(navigator.userAgent);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.25:1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9bc2d5); scene.fog=new THREE.Fog(0x9bc2d5,650,5200);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,9000);
const hemi=new THREE.HemisphereLight(0xcce8ff,0x536044,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0b5,2.2);sun.position.set(-90,140,70);sun.castShadow=!isMobile;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);
const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const asphalt=mat(0x30343a),lineMat=mat(0xf4e7bd),grass=mat(0x4e7541),sidewalk=mat(0x9b9b91),concrete=mat(0xaaa99f),glass=new THREE.MeshStandardMaterial({color:0x385b70,roughness:.25,metalness:.25}),dark=mat(0x11151b,.55,.2),red=mat(0xc62922,.35,.3),rubber=mat(0x101114),chrome=mat(0x9daab1,.25,.8);
function box(parent,x,y,z,sx,sy,sz,m){let o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=!isMobile;o.receiveShadow=!isMobile;parent.add(o);return o}
function cylinder(parent,x,y,z,r1,r2,h,m,rotZ=0){let o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);o.position.set(x,y,z);o.rotation.z=rotZ;o.castShadow=true;parent.add(o);return o}
const ground=box(scene,0,-.35,0,15000,.5,15000,grass);
const buildingColliders=[];
const road=box(scene,0,-.08,0,15,.12,14100,asphalt);
for(let z=-6900;z<6900;z+=24)box(scene,0,.0,z,.18,.025,8,lineMat);
// Perimeter roads make the playable 5 km world navigable beyond the central town.
for(const x of [-3360,3360]){box(scene,x,-.08,0,12,.12,14100,asphalt);for(let z=-6900;z<6900;z+=48)box(scene,x,.0,z,.18,.025,8,lineMat);}
for(const z of [-3360,3360]){box(scene,0,-.08,z,14100,.12,12,asphalt);for(let x=-6900;x<6900;x+=48)box(scene,x,.0,z,.18,.025,8,lineMat);}
for(const x of [-3380,3380])for(const z of [-3380,3380]){const sign=box(scene,x,.9,z,1.2,1.8,.12,mat(0x236b91));sign.rotation.y=Math.PI/4;}
// Expanded fictional Brazilian town: cross streets and neighborhood blocks.
for(const x of [-260,-190,-120,-50,50,120,190,260]){box(scene,x,-.07,0,10,.13,900,asphalt);for(let z=-420;z<430;z+=18)box(scene,x,-.005,z,.16,.02,7,lineMat)}
for(const z of [-300,-210,-120,0,120,240,330]){box(scene,0,-.07,z,620,.13,9,asphalt);for(let x=-300;x<310;x+=18)box(scene,x,-.005,z,.16,.02,6,lineMat)}
for(let side of [-1,1]){box(scene,side*8,-.01,0,1,.18,4700,sidewalk);box(scene,side*9,.05,0,.18,.12,4700,concrete)}

// Faixas de pedestres e linhas de retenção nas principais esquinas do centro.
for(const z of [-210,-120,0,120,240]){
 for(let i=0;i<9;i++){const x=-5.2+i*1.3;box(scene,x,.012,z-5,.72,.025,3.4,lineMat);}
 box(scene,0,.014,z-8.2,11,.025,.22,lineMat);
}
for(const z of [-270,-90,90,270])for(const side of [-1,1]){
 const cx=side*15;box(scene,cx,.22,z,3.4,.42,2.1,mat(0x777d70));
 for(const offset of [-.9,0,.9]){const shrub=new THREE.Mesh(new THREE.SphereGeometry(.48,7,6),mat(0x397248));shrub.position.set(cx+offset,.72,z);scene.add(shrub);}
}
// Urban detail pass: traffic signals, bus shelters, benches, bins and storefronts.
function trafficSignal(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);cylinder(g,0,2.1,0,.09,.09,4.2,dark);
 box(g,0,3.55,0,.48,1.18,.34,mat(0x252a2d));
 for(let i=0;i<3;i++){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.135,8,6),new THREE.MeshStandardMaterial({color:[0xe53b35,0xd8ad32,0x36a45d][i],emissive:[0x50100d,0x49330a,0x0c401b][i]}));lamp.position.set(0,3.9-i*.35,.19);g.add(lamp);}
 g.position.set(x,0,z);g.rotation.y=rot;
}
for(const z of [-210,-120,0,120,240])for(const side of [-1,1])trafficSignal(side*7.3,z-7,side<0?Math.PI:0);
function busShelter(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);
 for(const sx of [-2.4,2.4])cylinder(g,sx,1.45,0,.07,.07,2.9,dark);
 box(g,0,2.95,0,5.2,.14,1.8,mat(0x315d83));
 box(g,0,1.45,-.82,4.8,2.55,.08,glass);
 box(g,0,.72,.05,3.8,.18,.65,mat(0x555b60));
 box(g,0,2.25,.96,2.7,.62,.1,mat(0x236b91));
 g.position.set(x,0,z);g.rotation.y=rot;
}
busShelter(13.2,-165);busShelter(-13.2,195,Math.PI);
function streetBench(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);box(g,0,.62,0,2.1,.16,.55,mat(0x765235));
 for(const sx of [-.8,.8]){box(g,sx,.34,0,.12,.58,.12,dark);box(g,sx,1.05,-.2,.12,.75,.12,dark);}
 g.position.set(x,0,z);g.rotation.y=rot;
}
function streetBin(x,z){const g=new THREE.Group();scene.add(g);box(g,0,.55,0,.65,1.1,.65,mat(0x3e6b58));box(g,0,1.13,0,.72,.12,.72,dark);g.position.set(x,0,z);}
for(const z of [-250,-180,-60,60,180,300])for(const side of [-1,1]){
 streetBench(side*11.2,z,side<0?Math.PI/2:-Math.PI/2);
 streetBin(side*10.1,z+8);
}
// Shopfronts with glass doors, colored fascia and illuminated-looking signs.
for(let z=-170;z<=270;z+=55)for(const side of [-1,1]){
 const x=side*(24+((Math.abs(z/55)%2)*7));
 const facade=new THREE.Group();scene.add(facade);
 box(facade,0,2.15,0,7.8,3.7,.22,mat(0x26343d));
 box(facade,0,2.1,.14,5.6,2.55,.12,glass);
 box(facade,-2.75,1.2,.25,.1,2.2,.08,chrome);
 box(facade,0,4.05,.2,8.2,.58,.32,mat([0x236b91,0x9a493b,0x47734e,0x80653b][Math.abs(z/55)%4]));
 box(facade,0,.35,.25,8.3,.35,1.1,mat(0x777b7e));
 facade.position.set(x,0,z);facade.rotation.y=side<0?Math.PI:0;
}
// Electrical poles and overhead cables along selected residential streets.
for(const z of [-340,-220,-100,20,140,260,380]){
 for(const side of [-1,1]){
  const x=side*32;cylinder(scene,x,4.2,z,.12,.12,8.4,mat(0x765235));
  box(scene,x,7.9,z,2.4,.12,.12,dark);
 }
}
for(const z of [-340,-220,-100,20,140,260,380])for(let side of [-1,1]){
 const wire= new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,64,5),mat(0x292d30));
 wire.position.set(side*32,7.75,z+60);wire.rotation.x=Math.PI/2;scene.add(wire);
}
// CC0 PBR asset pipeline: real buildings, foliage, pedestrians and street props.
const environmentLoader=new GLTFLoader();
const environmentPrototypes={};
const environmentInstances=[];
function applyEnvironmentModel(instance,source){
 if(instance.userData.environmentModelApplied)return;
 instance.children.forEach((child,index)=>{if(instance.userData.environmentBaseChildCount===undefined||index<instance.userData.environmentBaseChildCount)child.visible=false});
 const visual=source.clone(true);
 const raw=new THREE.Box3().setFromObject(visual);
 const size=raw.getSize(new THREE.Vector3());
 const targetHeight=instance.userData.environmentHeight||10;
 visual.scale.setScalar(targetHeight/Math.max(size.y,.001));
 visual.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(visual);
 const center=bounds.getCenter(new THREE.Vector3());
 visual.position.set(-center.x,-bounds.min.y,-center.z);
 visual.rotation.y=instance.userData.environmentRotation||0;
 visual.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});
 instance.add(visual);
 instance.userData.environmentModelApplied=true;
}
function registerEnvironmentModel(instance,type,height,rotation=0){
 instance.userData.environmentModelType=type;
 instance.userData.environmentHeight=height;
 instance.userData.environmentRotation=rotation;
 environmentInstances.push(instance);
 if(environmentPrototypes[type])applyEnvironmentModel(instance,environmentPrototypes[type]);
}
for(const type of ['realistic-city-building','realistic-house','red-brick-house','realistic-green-tree','coconut-palm-tree','realistic-human','double-arm-street-lamp','blue-hatchback-car','silver-sedan-car','blue-pickup-truck','jdm-tuner-sports-car','1960s-fastback-coupe']){
 environmentLoader.load(new URL('./models/'+type+'.glb',import.meta.url).href,gltf=>{
  environmentPrototypes[type]=gltf.scene;
  for(const instance of environmentInstances)if(instance.userData.environmentModelType===type)applyEnvironmentModel(instance,gltf.scene);
 },undefined,error=>console.warn('Modelo PBR não carregou:',type,error));
}
const windTrees=[];
let windWaveFrame=0;
// Curbs, realistic street lamps and detailed tree models along the main road.
for(let z=-6900;z<6900;z+=64){
 for(let side of [-1,1]){
  box(scene,side*12,.12,z,.18,5,.18,dark);
  const lamp=new THREE.Group();lamp.position.set(side*20,0,z);
  scene.add(lamp);registerEnvironmentModel(lamp,'double-arm-street-lamp',8.5,side<0?Math.PI:0);
  const tree=new THREE.Group();tree.position.set(side*30,0,z);
  scene.add(tree);registerEnvironmentModel(tree,'realistic-green-tree',11);
  windTrees.push({object:tree,phase:z*.07+side,amp:.018});
 }
}
// City blocks around spawn, then rural stretch and roadside buildings
function building(x,z,w,d,h,color){
 const g=new THREE.Group();scene.add(g);box(g,0,h/2,0,w,h,d,mat(color));
 box(g,0,h+.12,0,w+.25,.25,d+.25,mat(0x55575a));
 for(let yy=2;yy<h-1;yy+=3)for(let xx=-w/2+1;xx<w/2-1;xx+=2.8)box(g,xx,yy,d/2+.015,1.15,1.35,.05,glass);
 // Varandas, guarda-corpos, aparelhos de ar-condicionado e caixas d'água.
 const front=d/2+.42;
 if(h>=9&&w>=12)for(let xx=-w/2+3;xx<w/2-2;xx+=Math.max(5,w/3)){
  const y=3.1+(Math.abs(Math.round(xx*10))%2)*2.8;if(y>h-1)continue;
  box(g,xx,y,front,.95,.12,.85,mat(0x777b7e));box(g,xx,y+.42,front+.38,.95,.08,.08,chrome);
  for(const dx of [-.43,.43])box(g,xx+dx,y+.22,front+.38,.07,.42,.07,chrome);
  box(g,xx,y+.22,front+.38,.07,.42,.07,chrome);
 }
 if(w>=15&&h>=7)for(const xx of [-w*.32,w*.32]){box(g,xx,1.25,front+.12,1.05,.9,.55,mat(0xd6d8d5));box(g,xx,1.25,front+.41,.72,.35,.04,mat(0x8b969c));}
 if(h>=12){const tank=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,1.5,10),mat(0x647984));tank.position.set(w*.28,h+.95,-d*.2);g.add(tank);box(g,w*.28,h+1.75,-d*.2,1.9,.12,1.9,chrome);}
 box(g,0,2.65,front+.2,Math.min(w*.72,7),.16,.9,mat(0x9a7651));
 g.position.set(x,0,z);
 buildingColliders.push({x,z,w:w+1,d:d+1});
 // Integra os modelos PBR reais em um conjunto limitado de prédios centrais.
 const type=h<9?'realistic-house':(Math.random()<.35?'red-brick-house':'realistic-city-building');
 registerEnvironmentModel(g,type,Math.max(h,7),Math.random()<.5?0:Math.PI);
 return g;
}
for(let z=-180;z<100;z+=34)for(let s of [-1,1]){
 let x=s*(24+Math.random()*16),h=10+Math.random()*28;
 building(x,z,10+Math.random()*7,12+Math.random()*5,h,[0xb7b2a5,0xc4b9a6,0x888f95,0xd0c9b9][Math.floor(Math.random()*4)]);
}
for(let z=-380;z<410;z+=55)for(let s of [-1,1]){
 const x=s*(35+Math.random()*28);
 building(x,z,10+Math.random()*7,13+Math.random()*7,4+Math.random()*8,[0xc2b28f,0xaaa18b,0x9baf91][Math.floor(Math.random()*3)]);
}

// DISTRITO DA COMUNIDADE — bairro fictício denso, com vielas transitáveis por moto.
{
 const cx=1510,cz=-520,cols=7,rows=8,block=42,street=9;
 const roadMat=mat(0x484746),wallMats=[mat(0xc7a98a),mat(0xb9b7aa),mat(0xd0c0a8),mat(0x9faaa5),mat(0xc2a0a0),mat(0xaaaeb8)];
 const roofMats=[mat(0x45494d),mat(0x6d6257),mat(0x777b7d)];
 const trimMats=[mat(0x5d493d),mat(0x2f5363),mat(0x8a583e)];
 // Acesso principal e malha contínua de vielas com largura para motocicletas.
 box(scene,cx-185,-.075,cz,12,.14,rows*block+street,asphalt);
 box(scene,cx-105,-.075,cz,street,.14,rows*block+street,roadMat);
 box(scene,cx-15,-.075,cz,street,.14,rows*block+street,roadMat);
 box(scene,cx+75,-.075,cz,street,.14,rows*block+street,roadMat);
 box(scene,cx+165,-.075,cz,street,.14,rows*block+street,roadMat);
 for(let row=0;row<=rows;row++){
  const z=cz-(rows*block)/2+row*block;
  box(scene,cx,-.075,z,cols*block+street,.14,street,roadMat);
 }
 // Rua de ligação até a avenida do anel viário.
 box(scene,1325,-.075,cz,370,.14,10,asphalt);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=cx-(cols*block)/2+col*block+block/2;
  const z=cz-(rows*block)/2+row*block+block/2;
  const w=25+((row*3+col*5)%5)*2.1;
  const d=24+((row*7+col*2)%4)*2.2;
  const h=7+((row*11+col*13)%8)*1.15;
  const g=new THREE.Group();scene.add(g);
  const wall=wallMats[(row*cols+col)%wallMats.length];
  box(g,0,h/2,0,w,h,d,wall);
  // Lajes, platibandas, telhas e anexos de cobertura em níveis variados.
  box(g,0,h+.12,0,w+.65,.32,d+.65,roofMats[(row+col)%roofMats.length]);
  if((row+col)%3!==0)box(g,-w*.18,h+.55,-d*.12,w*.42,.7,d*.38,wallMats[(row+col+2)%wallMats.length]);
  // Fachada com portas, janelas, grades e pequenas marquises.
  const front=d/2+.04;
  box(g,0,1.25,front+.035,1.25,2.45,.12,dark);
  for(let wx=-w*.34;wx<=w*.35;wx+=w*.68){
   const wy=3.3+(Math.floor(Math.abs(wx))%2)*1.2;
   box(g,wx,wy,front+.045,1.55,1.25,.12,glass);
   box(g,wx,wy,front+.12,1.72,.09,.1,trimMats[(row+col)%3]);
   for(let k=-1;k<=1;k++)box(g,wx+k*.48,wy,front+.16,.045,1.3,.06,chrome);
   box(g,wx,wy-.72,front+.18,1.8,.08,.08,chrome);
  }
  box(g,0,2.65,front+.45,Math.min(w*.8,8),.16,.95,trimMats[(row+col)%3]);
  // Escadas externas, varandas e caixas de ar-condicionado.
  if((row+col)%2===0){
   for(let step=0;step<5;step++)box(g,w*.28,step*.34+.18,front+.85+step*.34,1.25,.32,.68,concrete);
   box(g,-w*.24,4.4,front+.48,2.2,.12,.85,chrome);
   for(let side of [-1,1])box(g,-w*.24+side*1.02,4.8,front+.84,.08,.8,.08,chrome);
  }
  box(g,w*.28,2.8,front+.12,1.0,.82,.62,mat(0xbfc6c5));
  // Reservatório superior, antenas, varais e caixas técnicas.
  if(h>10){
   const tank=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,1.35,16),mat(0x647d8c));
   tank.position.set(w*.27,h+.95,-d*.18);g.add(tank);
   cylinder(g,-w*.28,h+.85,-d*.2,.055,.055,1.7,dark);
   box(g,-w*.15,h+.18,-d*.48,2.5,.12,.12,chrome);
  }
  g.position.set(x,0,z);
  buildingColliders.push({x,z,w:w+1.2,d:d+1.2});
 }
 // Escadarias públicas largas, muros de contenção e patamares entre níveis.
 for(let i=0;i<5;i++){
  const x=cx+185+i*3,z=cz-110+i*48;
  for(let n=0;n<12;n++)box(scene,x+n*.72,.12+n*.19,z,2.4,.24+n*.38,5.5,concrete);
  box(scene,x+4.5,2.45,z,1.1,4.9,1.1,mat(0x777b78));
 }
 // Postes, fiação aérea, varais e iluminação de vielas.
 for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col+=2){
  const x=cx-(cols*block)/2+col*block;
  const z=cz-(rows*block)/2+row*block;
  cylinder(scene,x+5,3.8,z+5,.09,.11,7.6,mat(0x674b36));
  box(scene,x+5,7.55,z+5,1.8,.1,.1,dark);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshStandardMaterial({color:0xffd99a,emissive:0x7c4b18}));
  lamp.position.set(x+5,7.25,z+5);scene.add(lamp);
 }
 for(let row=0;row<=rows;row++){
  const z=cz-(rows*block)/2+row*block;
  const cable=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,cols*block,6),dark);
  cable.position.set(cx,7.35,z+5);cable.rotation.z=Math.PI/2;scene.add(cable);
 }
 // Placa de identificação e pequenos espaços comunitários.
 const sign=box(scene,cx-185,3.1,cz-rows*block/2-12,8,.9,.18,mat(0x245b50));
 sign.rotation.y=Math.PI/2;
 box(scene,cx+190,.08,cz+rows*block/2+12,18,.16,6,mat(0x7c766b));
 for(let i=0;i<8;i++){
  const bench=box(scene,cx+183+(i%2)*3,.55,cz-100+Math.floor(i/2)*8,2.2,.16,.55,mat(0x765235));
  bench.rotation.y=(i%2)*Math.PI/2;
 }

// FAVELA_DETAIL_PASS_20261230 — acabamento de fachadas e vielas
{
 // Texturas procedurais de reboco envelhecido: variação de pintura, manchas e relevo sutil.
 function plasterTexture(base,seed){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
  let n=seed>>>0;const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  for(let k=0;k<14500;k++){
   const x=rand()*512,y=rand()*512,a=.025+rand()*.11;
   ctx.fillStyle=rand()>.5?'rgba(25,22,18,'+a+')':'rgba(255,248,230,'+a+')';
   ctx.fillRect(x,y,1+rand()*7,1+rand()*4);
  }
  for(let k=0;k<18;k++){
   const x=rand()*512,y=rand()*512,w=8+rand()*55,h=18+rand()*100;
   const grad=ctx.createLinearGradient(x,y,x+w,y+h);
   grad.addColorStop(0,'rgba(45,40,34,0)');grad.addColorStop(.5,'rgba(45,40,34,.10)');grad.addColorStop(1,'rgba(45,40,34,0)');
   ctx.fillStyle=grad;ctx.fillRect(x,y,w,h);
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1.7,1.7);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return tex;
 }
 const plasterBases=['#c7a98a','#b9b7aa','#d0c0a8','#9faaa5','#c2a0a0','#aaaeb8'];
 wallMats.forEach((m,i)=>{m.map=plasterTexture(plasterBases[i],91+i*137);m.bumpMap=m.map;m.bumpScale=.055;m.color.set(0xffffff);m.needsUpdate=true;});
 roofMats.forEach((m,i)=>{m.roughness=.96;m.bumpMap=plasterTexture(['#45494d','#6d6257','#777b7d'][i],711+i*43);m.bumpScale=.035;m.needsUpdate=true;});
 // Fachadas com venezianas, caixas de medidor, condensadoras e toldos variados.
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=cx-(cols*block)/2+col*block+block/2;
  const z=cz-(rows*block)/2+row*block+block/2;
  const w=25+((row*3+col*5)%5)*2.1,d=24+((row*7+col*2)%4)*2.2,h=7+((row*11+col*13)%8)*1.15;
  const g=new THREE.Group();scene.add(g);
  const front=d/2+.27;
  for(const wx of [-w*.34,w*.34]){
   const wy=3.3+(Math.floor(Math.abs(wx))%2)*1.2;
   box(g,wx,wy,front+.09,1.72,1.42,.08,mat(0x35434a,.42,.12));
   for(let sl=-3;sl<=3;sl++)box(g,wx,wy+sl*.17,front+.15,1.52,.045,.08,mat(0x9a9d98));
   box(g,wx,wy-1.0,front+.18,2.05,.09,.12,chrome);
   box(g,wx,1.8,front+.16,.72,.9,.48,mat(0xb7b9b5));
   box(g,wx,1.8,front+.42,.5,.48,.035,mat(0x66737a));
  }
  // Toldos de lona e placas pequenas, sem texto falso de marcas.
  if((row+col)%3!==0){
   const awning=box(g,0,3.35,front+.8,4.8,.16,1.45,mat([0x9d493e,0x3c6470,0xb49a62][(row+col)%3]));
   awning.rotation.x=-.12;
   box(g,0,2.55,front+1.47,4.8,.12,.12,dark);
  }
  // Varal com roupas simples e cores variadas.
  if((row*2+col)%4===0){
   cylinder(g,-w*.38,5.7,-d*.48,.035,.035,w*.76,chrome,Math.PI/2);
   for(let q=0;q<4;q++){
    const cloth=box(g,-w*.28+q*2.1,4.95,-d*.48,1.05,1.35,.07,mat([0xd8d1bf,0x315d83,0x9b493e,0x586d52][(row+q)%4]));
    cloth.rotation.z=(q%2?-.035:.035);
   }
  }
  // Antenas e antenas parabólicas nas coberturas.
  if((row+col)%3===1){
   cylinder(g,w*.3,h+.8,-d*.25,.045,.045,1.6,dark);
   const dish=new THREE.Mesh(new THREE.SphereGeometry(.72,12,8,0,Math.PI*2,0,Math.PI/2),chrome);
   dish.position.set(-w*.28,h+.48,-d*.28);dish.rotation.x=-.55;g.add(dish);
  }
  g.position.set(x,0,z);
 }
 // Vielas com sarjetas, tampas de drenagem, remendos de asfalto e luminárias.
 for(let row=0;row<=rows;row++){
  const z=cz-(rows*block)/2+row*block;
  for(const side of [-1,1]){
   box(scene,cx+side*(cols*block/2-2),.018,z,2.2,.035,street*.62,mat(0x77756f));
   box(scene,cx+side*(cols*block/2-3.15),.027,z,1.0,.025,1.8,mat(0x454746));
  }
 }
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=cx-(cols*block)/2+col*block+block/2;
  const z=cz-(rows*block)/2+row*block+block/2;
  if((row+col)%2===0){
   const patch=box(scene,x-12,.012,z+13,3.2,.025,2.1,mat(0x393b3c));
   patch.rotation.y=((row*7+col)%3)*.18;
  }
  if((row*3+col)%5===0){
   const bin=new THREE.Group();scene.add(bin);
   box(bin,0,.48,0,.72,.96,.72,mat(0x3d514b));box(bin,0,.98,0,.82,.12,.82,dark);
   bin.position.set(x+13,.02,z-12);
  }
 }
 // Fiação irregular atravessando as ruas e pequenos refletores quentes.
 for(let row=0;row<=rows;row+=2){
  const z=cz-(rows*block)/2+row*block;
  const cable=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,cols*block+8,5),dark);
  cable.position.set(cx,8.15,z+2);cable.rotation.z=Math.PI/2;scene.add(cable);
 }
}
 // Placas comerciais legíveis e luzes locais para dar identidade noturna às vielas.
 const shopNames=['MERCADO','LANCHONETE','BARBEARIA','PADARIA','OFICINA','MERCEARIA','BOTECO','BAZAR'];
 const shopColors=['#244e65','#8a3f32','#3c654d','#8b6b35'];
 for(let k=0;k<shopNames.length;k++){
  const row=(k*3)%rows,col=(k*2+1)%cols;
  const x=cx-(cols*block)/2+col*block+block/2;
  const z=cz-(rows*block)/2+row*block+block/2;
  const w=25+((row*3+col*5)%5)*2.1,d=24+((row*7+col*2)%4)*2.2,h=7+((row*11+col*13)%8)*1.15;
  const board=box(scene,x,Math.min(h-1,4.8),z+d/2+.48,5.8,.92,.16,mat(0x20282c,.72,.08));
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=shopColors[k%shopColors.length];ctx.fillRect(0,0,512,128);
  ctx.fillStyle='#f3e9d4';ctx.font='bold 58px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(shopNames[k],256,65);
  const signTex=new THREE.CanvasTexture(canvas);signTex.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(5.45,.66),new THREE.MeshBasicMaterial({map:signTex}));
  face.position.set(x,board.position.y,z+d/2+.575);scene.add(face);
 }
 for(let row=0;row<rows;row+=2)for(let col=0;col<cols;col+=2){
  const x=cx-(cols*block)/2+col*block+block/2;
  const z=cz-(rows*block)/2+row*block+block/2;
  const lamp=new THREE.PointLight(0xffc98a,1.15,24,2);
  lamp.position.set(x,5.8,z);scene.add(lamp);
 }

}

// Hills in distance
for(let i=0;i<38;i++){let a=i/38*Math.PI*2;let r=330+Math.random()*90;let hill=new THREE.Mesh(new THREE.ConeGeometry(35+Math.random()*35,50+Math.random()*55,7),mat(0x55764d));hill.position.set(Math.cos(a)*r,12,Math.sin(a)*r);hill.scale.z=1.4;scene.add(hill)}
// Pontos de interesse leves: oficina, posto, mercado e praça.
function landmark(x,z,color){const g=new THREE.Group();scene.add(g);box(g,0,1.4,0,13,2.8,9,mat(color));box(g,0,3,0,13,.35,9,mat(0x343b42));box(g,0,2,4.65,4,1.2,.08,glass);g.position.set(x,0,z);buildingColliders.push({x,z,w:14,d:10});return g}
landmark(-75,165,0x68777b);landmark(85,175,0xc6a54b);landmark(235,-180,0x8d9c84);landmark(-250,300,0x77916d);
// Imóveis compráveis: arquitetura low-poly, poucos materiais e colisão simples.
function propertyBuilding(x,z,kind){
 const g=new THREE.Group();scene.add(g);const huge=kind==='mega';
 const w=huge?58:kind==='premium'?23:17,d=huge?48:kind==='premium'?19:14,h=huge?17:kind==='premium'?8:6;
 const stone=mat(huge?0xe8e0ce:kind==='premium'?0xd5c9b2:0xc7bca8),roof=mat(huge?0x303744:0x555b62),trim=mat(0xf4ead7),gold=mat(0xb99a58,.35,.55);
 if(huge){
  // Imperial Palace: monumental neoclassical residence with symmetrical wings.
  box(g,0,.22,0,82,.35,72,mat(0x8c8b82));box(g,0,h/2,0,34,h,27,stone);box(g,0,h+.3,0,36,.6,29,roof);
  for(const side of [-1,1]){
   box(g,side*22,6,0,19,12,30,stone);box(g,side*22,12.25,0,20,.5,31,roof);
   for(let yy=3;yy<11;yy+=3.5)for(let xx of [-6,-2,2,6])box(g,side*22+xx,yy,15.2,1.8,2.1,.08,glass);
   for(const ex of [-1,1]){const tx=side*22+ex*7.5;box(g,tx,15,ex*8,5,6,5,stone);box(g,tx,18.1,ex*8,5.2,.35,5.2,trim);const cap=new THREE.Mesh(new THREE.ConeGeometry(3.6,4.5,4),roof);cap.position.set(tx,20.4,ex*8);cap.rotation.y=Math.PI/4;g.add(cap);}
  }
  box(g,0,13.4,-1,23,8,19,stone);box(g,0,17.55,-1,24,.5,20,roof);
  for(let xx=-9;xx<=9;xx+=3){box(g,xx,14.3,9.65,1.8,2.8,.08,glass);box(g,xx,10.8,13.75,.22,5.8,.22,trim);}
  for(let xx of [-10,-5,0,5,10]){cylinder(g,xx,6.1,14.1,.48,.62,11.8,trim);cylinder(g,xx,12.15,14.1,.8,.8,.45,gold);cylinder(g,xx,.35,14.1,.9,.9,.7,trim);}
  box(g,0,12.5,14.2,25,.65,2.2,trim);box(g,0,13.1,14.2,26,.22,2.4,gold);
  box(g,0,.35,21,26,.7,10,trim);box(g,0,.75,24,21,.25,7,mat(0xb7b2a8));
  const ped=new THREE.Mesh(new THREE.ConeGeometry(14,6,3),trim);ped.rotation.y=Math.PI;ped.scale.set(1,.8,.35);ped.position.set(0,19.4,14);g.add(ped);
  cylinder(g,0,18.7,-2,4.7,4.7,3.2,trim);const dome=new THREE.Mesh(new THREE.SphereGeometry(5,12,8,0,Math.PI*2,0,Math.PI/2),gold);dome.position.set(0,20.2,-2);g.add(dome);cylinder(g,0,26,-2,.18,.18,3,gold);
  for(const side of [-1,1]){const fx=side*31;box(g,fx,.18,-7,12,.25,9,mat(0x368fae,.2,.25));cylinder(g,fx,.65,-7,2.4,2.8,.7,trim);cylinder(g,fx,1.5,-7,.45,.6,1.8,trim);const water=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,4,8),new THREE.MeshBasicMaterial({color:0x77d9f2}));water.position.set(fx,3.2,-7);g.add(water);for(let i=0;i<7;i++){const shrub=new THREE.Mesh(new THREE.SphereGeometry(1.25,7,6),mat(0x347044));shrub.position.set(side*(35+i%2*3),.9,-25+i*7);g.add(shrub);}}
  box(g,0,.12,-31,34,.18,5,mat(0x368fae,.2,.2));
  for(const side of [-1,1]){box(g,side*38,2.2,29,1.1,4.4,1.1,trim);const fin=new THREE.Mesh(new THREE.ConeGeometry(.9,1.8,4),gold);fin.position.set(side*38,5.2,29);g.add(fin);box(g,side*24,1.7,34,27,3.4,.65,stone);}
  box(g,0,1.65,34,19,3.3,.35,dark);box(g,0,.08,43,25,.16,20,mat(0x777a78));
 }else{
  box(g,0,h/2,0,w,h,d,stone);box(g,0,h+.25,0,w+1,.5,d+1,roof);
  if(kind==='premium'){for(const side of [-1,1]){box(g,side*w*.34,h*.36,d*.12,w*.28,h*.72,d*.72,stone);box(g,side*w*.34,h*.74,d*.12,w*.3,.35,d*.75,roof);}box(g,0,h*.64,d*.52,w*.26,h*.72,.8,trim);for(let side of [-1,1])for(let i=0;i<3;i++)cylinder(g,side*w*.19,h*.38,d*.54,.23,.23,h*.72,trim);}
  for(let yy=1.8;yy<h-1;yy+=2.5)for(let xx=-w/2+2;xx<w/2-1;xx+=3.6)box(g,xx,yy,d/2+.025,1.45,1.35,.07,glass);
  box(g,0,1.2,d/2+.08,2,2.4,.15,dark);box(g,w*.63,1.7,-d*.22,w*.38,3.4,d*.66,stone);box(g,w*.63,3.45,-d*.22,w*.4,.35,d*.7,roof);box(g,w*.63,1.4,-d*.22,w*.29,2.6,.12,dark);box(g,0,.035,d+9,w+15,.07,18,mat(0x777b78));
  for(let side of [-1,1])for(let i=0;i<5;i++){const shrub=new THREE.Mesh(new THREE.SphereGeometry(1.15,7,6),mat(0x3e7548));shrub.position.set(side*(w*.55+2),.9,-d*.35+i*4);g.add(shrub);}
 }
 g.position.set(x,0,z);buildingColliders.push({x,z,w:huge?92:w+18,d:huge?86:d+20});return g;
}
propertyBuilding(155,-245,'starter');propertyBuilding(-410,420,'premium');propertyBuilding(560,-270,'mega');
// New coastal and hillside residences available as purchasable properties.
propertyBuilding(-690,-520,'starter');propertyBuilding(-690,-365,'starter');
propertyBuilding(-675,40,'premium');propertyBuilding(-665,285,'premium');
propertyBuilding(500,-590,'mega');propertyBuilding(610,-590,'premium');

for(let z=450;z<640;z+=38){box(scene,0,-.07,z,13,.12,8,asphalt);for(let side of [-1,1]){const tree=new THREE.Mesh(new THREE.ConeGeometry(3.2,8,6),mat(0x356342));tree.position.set(side*(35+(z%60)),4,z);scene.add(tree)}}
// MAP EXPANSION: lightweight low-poly districts, river crossing, village and farms.
// A second ring road links the outer neighborhoods without filling the scene with heavy assets.
box(scene,0,-.075,470,760,.13,11,asphalt);
for(let x=-370;x<390;x+=18)box(scene,x,.005,470,.16,.02,6,lineMat);
box(scene,360,-.075,210,10,.13,520,asphalt);
for(let z=-45;z<470;z+=18)box(scene,360,.005,z,6,.02,.16,lineMat);
// Small outer neighborhoods with varied low-rise buildings and courtyards.
for(let district=0;district<4;district++){
 const cx=[-470,470,-500,500][district], cz=[-170,-150,560,590][district];
 for(let i=0;i<8;i++){
  const x=cx+(i%4)*24+(Math.random()*5-2.5), z=cz+Math.floor(i/4)*25+(Math.random()*5-2.5);
  const w=12+Math.random()*5,d=12+Math.random()*5,h=5+Math.random()*11;
  building(x,z,w,d,h,[0xc8b99f,0xb9c4c5,0xd2c7b5,0x9eaaa0,0xb9a7a0][i%5]);
  // Simple awning and front door add readable silhouettes at low polygon cost.
  const awning=box(scene,x,h*.48,z+d/2+.16,w*.72,.35,.45,mat([0x9d3c32,0x376c8b,0x8b7445][i%3]));
  box(scene,x,1.05,z+d/2+.19,1.2,2.1,.12,dark);
 }
}
// Industrial yard and market sheds on the east edge.
function shed(x,z,w,d,color){const g=new THREE.Group();scene.add(g);box(g,0,2.2,0,w,4.4,d,mat(color));const roof= new THREE.Mesh(new THREE.ConeGeometry(w*.72,2.2,4),mat(0x555b60));roof.rotation.y=Math.PI/4;roof.scale.set(1,.65,d/w);roof.position.y=5.3;g.add(roof);box(g,0,1.4,d/2+.06,w*.42,2.8,.12,glass);g.position.set(x,0,z);buildingColliders.push({x,z,w:w+1,d:d+1});}
shed(545,330,28,22,0x8e9b9c);shed(600,365,24,20,0xb9a77e);shed(-590,360,25,22,0x9b9b8f);
// River, banks and a compact bridge. The bridge is a visual crossing, not a physics simulation.
const water=new THREE.Mesh(new THREE.PlaneGeometry(82,520),new THREE.MeshStandardMaterial({color:0x367f9a,roughness:.28,metalness:.12}));water.rotation.x=-Math.PI/2;water.position.set(700,.02,230);scene.add(water);
for(const side of [-1,1]){box(scene,700+side*44,.06,230,5,.25,530,mat(0x8d9871));}
box(scene,700,1.05,470,92,.55,18,asphalt);for(let x=656;x<750;x+=8)box(scene,x,1.4,460,.22,.7,.22,chrome);
// Farmland south of town: fields, fences, windmill and a small farmstead.
const cropGeometry=new THREE.BoxGeometry(.16,.55,.16),cropMaterial=mat(0x526f35);
const cropInstances=new THREE.InstancedMesh(cropGeometry,cropMaterial,5*5*9);cropInstances.frustumCulled=true;
const cropDummy=new THREE.Object3D();let cropIndex=0;
for(let field=0;field<5;field++){
 const fx=-430+field*190, fz=760;
 box(scene,fx,-.06,fz,125,.08,105,mat(field%2?0x8c9b48:0x9b8a42));
 for(let row=0;row<5;row++)for(let col=0;col<9;col++){
  cropDummy.position.set(fx-42+col*10,.25,fz-32+row*15);cropDummy.rotation.set(0,0,(col%2)*.08);cropDummy.updateMatrix();cropInstances.setMatrixAt(cropIndex++,cropDummy.matrix);
 }
 for(let side of [-1,1])box(scene,fx+side*64,.55,fz,.18,1.1,105,mat(0x755638));
}
scene.add(cropInstances);
shed(-520,650,20,16,0xc3ad83);
// Distant low-poly hills create a more varied skyline while staying cheap to render.
for(let i=0;i<22;i++){const x=-900+i*85;const hill=new THREE.Mesh(new THREE.ConeGeometry(42+(i%4)*10,45+(i%5)*12,6),mat(i%2?0x58794e:0x668455));hill.position.set(x,18,920+(i%3)*25);scene.add(hill)}
// Street signs and district markers help navigation without expensive text geometry.
function roadSign(x,z,label,color=0x236c54){const g=new THREE.Group();scene.add(g);cylinder(g,0,1.5,0,.09,.09,3,dark);box(g,0,2.6,0,4.8,1.05,.16,mat(color));g.position.set(x,0,z);return g}
roadSign(15,-24,'CENTRO');roadSign(380,450,'BAIRRO NOVO',0x315d83);roadSign(-30,510,'INTERIOR',0x8b7040);

// Litoral: faixa de areia, mar, espuma, coqueiros, quiosques e acesso viário.
const seaMat=new THREE.MeshStandardMaterial({color:0x167fa4,roughness:.24,metalness:.08});
const sandMat=mat(0xd9c18a),foamMat=new THREE.MeshStandardMaterial({color:0xe8f1e9,roughness:.55});
const seaGeometry=new THREE.PlaneGeometry(430,1120,48,112);const seaBase=seaGeometry.attributes.position.array.slice();
const sea=new THREE.Mesh(seaGeometry,seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(-1050,.015,40);scene.add(sea);
const beach=new THREE.Mesh(new THREE.PlaneGeometry(105,1080),sandMat);beach.rotation.x=-Math.PI/2;beach.position.set(-785,.012,40);scene.add(beach);
const shoreFoam=new THREE.Mesh(new THREE.PlaneGeometry(7,1080),foamMat);shoreFoam.rotation.x=-Math.PI/2;shoreFoam.position.set(-838,.025,40);scene.add(shoreFoam);
// Avenida de acesso à orla e calçadão.
box(scene,-625,-.07,-40,12,.13,760,asphalt);box(scene,-615,-.005,-40,2,.08,760,sidewalk);box(scene,-842,.035,40,5,.12,1080,mat(0xb7ad96));
function palmTree(x,z,scale=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);registerEnvironmentModel(g,'coconut-palm-tree',10*scale);windTrees.push({object:g,phase:x*.03+z*.05,amp:.018/Math.max(.7,scale)});}
for(let z=-470;z<=550;z+=38){palmTree(-805,z,.8+(Math.abs(z)%3)*.08);if(z%76===0)palmTree(-760,z+14,.7)}
// Quiosques de praia com cobertura, balcão e mesas.
function beachKiosk(x,z,color){const g=new THREE.Group();scene.add(g);box(g,0,1.45,0,8,2.9,6,mat(0xe8d9b9));box(g,0,3.15,0,9,.35,7,mat(color));box(g,0,1.2,3.08,5.5,1.1,.16,mat(0x765235));for(const sx of [-3.4,3.4])for(const sz of [-2.3,2.3])cylinder(g,sx,1.5,sz,.11,.11,3,mat(0x765235));g.position.set(x,0,z);buildingColliders.push({x,z,w:9,d:7});}
beachKiosk(-748,-220,0xb33d32);beachKiosk(-735,170,0x2d7892);beachKiosk(-750,420,0xc49a3e);
function beachUmbrella(x,z,color){const g=new THREE.Group();scene.add(g);cylinder(g,0,.9,0,.045,.045,1.8,mat(0x765235));const cap=new THREE.Mesh(new THREE.ConeGeometry(2.2,.65,10),mat(color));cap.position.y=1.9;g.add(cap);g.position.set(x,0,z)}
for(const [x,z,c] of [[-790,-360,0xd84d42],[-770,-330,0x2b75a1],[-785,-40,0xd4b43d],[-770,250,0x397d57],[-790,350,0xd84d42],[-770,500,0x2b75a1]])beachUmbrella(x,z,c);
roadSign(-625,-410,'PRAIA',0x247b9b);

// Novos bairros residenciais e comerciais na ligação entre o centro e a orla.
for(let block=0;block<3;block++){
 const z=-350+block*250;
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  const x=-560+col*42+(row?18:0),zz=z+row*42;
  const w=15+(col%2)*3,d=14+(row%2)*3,h=5+(col%3)*2;
  const colors=[0xe0d4bf,0xc8d0ce,0xd8c2a9,0xb7c8b1,0xd4d0c7];
  const home=building(x,zz,w,d,h,colors[(block+col+row)%colors.length]);
  // Telhado inclinado simples, varanda e porta para diferenciar as casas.
  const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,2.6,4),mat([0x8b4538,0x555b62,0x9a774e][(col+row)%3]));roof.rotation.y=Math.PI/4;roof.scale.set(1,.75,d/w);roof.position.set(x,h+1.1,zz);scene.add(roof);
  box(scene,x,1.15,zz+d/2+.09,1.35,2.3,.14,dark);
  box(scene,x-w*.28,2.0,zz+d/2+.12,2.6,.12,.65,mat(0x9b7650));
 }
}
// Pequeno distrito comercial: lojas, farmácia, restaurante e edifício de apartamentos.
function storefront(x,z,w,d,h,wall,sign){const g=building(x,z,w,d,h,wall);box(scene,x,h*.72,z+d/2+.09,w*.72,.85,.16,mat(sign));box(scene,x,1.65,z+d/2+.12,w*.48,2.6,.12,glass);return g;}
storefront(-420,-485,25,18,8,0xd4d0c7,0x347c9b);storefront(-360,-485,25,18,8,0xe3d7c5,0x32844c);storefront(-300,-485,25,18,8,0xc9c5bc,0xb23b35);
building(-445,545,32,24,22,0xbfc9ce);building(-385,545,28,24,17,0xd0c7b8);

// Roadside vehicles
function car(x,z,color){
 const g=new THREE.Group();scene.add(g);g.userData.wheels=[];box(g,0,.8,0,2.1,.8,4,mat(color,.4,.25));box(g,0,1.45,-.25,1.7,.65,2.0,glass);
 box(g,0,.62,2.02,2.05,.22,.16,chrome);box(g,0,.62,-2.02,2.05,.22,.16,dark);
 for(let wx of [-1,1])for(let wz of [-1.25,1.25]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),rubber);w.rotation.z=Math.PI/2;w.position.set(wx,.42,wz);g.add(w);g.userData.wheels.push(w);}
 for(let side of [-1,1]){const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.08),new THREE.MeshStandardMaterial({color:0xffefc2,emissive:0x55431d}));head.position.set(side*.63,.95,2.03);g.add(head);const tail=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.08),new THREE.MeshStandardMaterial({color:0xb51f24,emissive:0x421014}));tail.position.set(side*.65,.92,-2.03);g.add(tail);}
 g.position.set(x,0,z);
 const trafficAssets=['blue-hatchback-car','silver-sedan-car','blue-pickup-truck','jdm-tuner-sports-car','1960s-fastback-coupe'];
 g.userData.environmentBaseChildCount=g.children.length;
 registerEnvironmentModel(g,trafficAssets[Math.abs(Math.round(z/58))%trafficAssets.length],1.65,Math.random()<.5?0:Math.PI);
 return g;
}
const traffic=[];for(let i=0;i<13;i++)traffic.push({obj:car((i%2?1:-1)*(3.8),-360+i*58,[0xd5d8dc,0x225e9a,0x9c2b22,0xe1c64e][i%4]),speed:5+(i%4)*2,dir:i%2?1:-1});
// Viatura policial leve: carro low-poly com identificação e giroflex animado.
function makePoliceCar(){
 const g=car(0,-180,0xf0f1ed);
 g.userData.isPolice=true;
 const stripe=box(g,0,1.05,.1,2.12,.22,2.9,mat(0x173c68));stripe.position.y=1.03;
 box(g,0,1.84,-.25,1.55,.12,1.15,mat(0x173c68));
 const bar=box(g,0,1.88,-.2,.9,.16,.32,dark);
 const redLamp= new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.3),new THREE.MeshStandardMaterial({color:0xff2020,emissive:0x9b0808}));
 const blueLamp= new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.3),new THREE.MeshStandardMaterial({color:0x168cff,emissive:0x063c9b}));
 redLamp.position.set(-.23,1.99,-.2);blueLamp.position.set(.23,1.99,-.2);g.add(redLamp,blueLamp);
 g.userData.siren=[redLamp,blueLamp];g.userData.basePosition=g.position.clone();
 return g;
}
const policeCar=makePoliceCar();policeCar.visible=save.policeEnabled;
// Ponto visual de fiscalização na avenida central, fora da faixa de circulação.
const blitzScene=new THREE.Group();scene.add(blitzScene);blitzScene.position.set(0,0,-90);
const coneMat=mat(0xf07824),coneBand=mat(0xf3eee2);
for(const x of [-5.4,-3.8,3.8,5.4]){
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.42,1.05,7),coneMat);cone.position.set(x,.53,0);blitzScene.add(cone);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.29,.34,.14,7),coneBand);band.position.set(x,.53,0);blitzScene.add(band);
}
const blitzLine=box(blitzScene,0,.025,5,8,.04,.22,lineMat);
// Pedestres decorativos: poucos modelos low-poly, com ciclo de caminhada leve para Android.
// CONTEÚDO 3D ADICIONAL: posto, oficina, comércio, mobiliário urbano e interior explorável.
function makePump(x,z){const g=new THREE.Group();scene.add(g);box(g,0,.85,0,.72,1.7,.58,mat(0xe6e9ec));box(g,0,1.42,.31,.48,.34,.035,mat(0x142b3a));box(g,0,.25,0,.9,.18,.72,mat(0x303943));const hose=new THREE.CatmullRomCurve3([new THREE.Vector3(.32,1.2,.05),new THREE.Vector3(.62,1.0,.12),new THREE.Vector3(.56,.45,.2),new THREE.Vector3(.38,.36,.2)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(hose,10,.035,6,false),dark));g.position.set(x,0,z);return g}
function makeStreetFurniture(){
 // Gas station canopy, pillars and four detailed fuel pumps.
 const station=new THREE.Group();scene.add(station);station.position.set(85,0,175);box(station,0,4.2,0,25,.55,16,mat(0xd7e0e4));box(station,0,4.52,0,25,.16,16,mat(0xc52b31));for(const x of [-10,10])for(const z of [-6,6])box(station,x,2.1,z,.38,4.2,.38,chrome);for(const x of [-7,-2,3,8])makePump(85+x,175+1);
 // Workshop frontage, roll-up door, service pit and tire stacks.
 const shop=new THREE.Group();scene.add(shop);shop.position.set(-75,0,165);box(shop,0,2.2,0,17,4.4,12,mat(0x7c858b));box(shop,0,1.7,6.08,8,3.3,.12,mat(0x252b31));for(let x of [-5,5])box(shop,x,3.7,6.15,2.4,.5,.2,mat(0xc52b31));for(let i=0;i<3;i++){const tire=new THREE.Mesh(new THREE.TorusGeometry(.55,.17,8,14),rubber);tire.rotation.y=Math.PI/2;tire.position.set(7,.58+i*.18,-3);shop.add(tire)}
 // Mini-market and glass storefront.
 const market=new THREE.Group();scene.add(market);market.position.set(235,0,-180);box(market,0,2.1,0,15,4.2,11,mat(0xd0c6ae));box(market,0,1.55,5.58,7,2.7,.08,glass);box(market,0,3.75,5.7,12,.55,.2,mat(0x2c6c91));for(let x of [-4,0,4])box(market,x,1.2,5.67,.12,2.2,.1,chrome);
 // Bus shelters, benches, bins, traffic signs and small garden beds.
 for(let z=-300;z<420;z+=105){const shelter=new THREE.Group();scene.add(shelter);shelter.position.set(14,0,z);box(shelter,0,1.7,0,4,.16,1.7,dark);box(shelter,-1.8,1.1,0,.12,2.2,.12,chrome);box(shelter,1.8,1.1,0,.12,2.2,.12,chrome);box(shelter,0,2.35,0,4,.16,1.8,mat(0x477b9a));box(shelter,0,.65,-.55,2.5,.12,.12,mat(0x8b7558));}
 for(let z=-250;z<400;z+=55){for(let side of [-1,1]){const bin=box(scene,side*13,.48,z,.55,.95,.55,mat(0x315c49));bin.rotation.y=.12;}}
 for(let z=-340;z<420;z+=70){const sign= new THREE.Group();scene.add(sign);sign.position.set(11,.0,z);cylinder(sign,0,1.5,0,.055,.055,3,chrome);box(sign,0,2.55,0,1.5,.65,.12,mat(0x236c9a));}
 // Park benches and lamp posts in a small square.
 const park=new THREE.Group();scene.add(park);park.position.set(-250,0,300);for(let i=0;i<4;i++){const x=(i%2)*7-3.5,z=Math.floor(i/2)*7-3.5;box(park,x,.65,z,2.8,.16,.7,mat(0x795b3e));box(park,x,.95,z-.28,2.8,.65,.14,mat(0x795b3e));for(let dx of [-1,1])box(park,x+dx,.32,z,.12,.65,.12,chrome)}
}
makeStreetFurniture();
// Walk-in starter garage interior. Press F near the front door to enter or leave.
const houseInterior=new THREE.Group();scene.add(houseInterior);houseInterior.position.set(900,0,900);const floorMat=mat(0xb9b5aa),wallMat=mat(0xe1d8c7),wood=mat(0x79583c),fabric=mat(0x3e6078);
box(houseInterior,0,-.08,0,18,.16,16,floorMat);box(houseInterior,0,2.2,-8,18,4.4,.25,wallMat);box(houseInterior,-9,2.2,0,.25,4.4,16,wallMat);box(houseInterior,9,2.2,0,.25,4.4,16,wallMat);box(houseInterior,-5,2.2,8,.25,4.4,16,wallMat);box(houseInterior,5,2.2,8,.25,4.4,16,wallMat);
// Living room: sofa, coffee table, television and wall art.
box(houseInterior,-4,.55,-3,4.2,.8,1.5,fabric);box(houseInterior,-4,1.05,-3.55,4.2,.35,.3,fabric);box(houseInterior,-4,.45,0,2.5,.22,1.25,wood);box(houseInterior,-4,1.55,-7.72,3.2,1.8,.12,dark);box(houseInterior,-4,1.55,-7.62,2.9,1.5,.05,mat(0x28485b));
// Kitchen and bedroom furniture.
box(houseInterior,4,.85,-4,5,.16,1.2,mat(0x8b8b83));box(houseInterior,4,1.3,-4,5,.75,.12,mat(0xddd8c8));box(houseInterior,5,.5,3,3.8,.7,2.6,wood);box(houseInterior,5,.95,3,3.7,.25,2.5,fabric);box(houseInterior,5,1.25,2.1,3.7,.35,.3,mat(0xd8d2c4));
// Ceiling lamps and a visible exit marker.
for(let x of [-5,5]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshStandardMaterial({color:0xffe6a8,emissive:0x66502a}));lamp.position.set(x,3.9,0);houseInterior.add(lamp)}
const interiorDoor=box(scene,173.4,1.15,-245, .18,2.3,2.4,mat(0x775438));

function makePedestrian(seed){
 const g=new THREE.Group(),skin=mat([0x8e5b3f,0xc18a67,0xdeb18a,0x70452f][seed%4]),shirt=mat([0x246b9b,0x8d3434,0x4e7651,0xddd2b8][seed%4]),trousers=mat(seed%2?0x252b35:0x45413b),shoe=mat(0x17191c);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.42,3,7),shirt);torso.position.y=1.13;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.15,8,7),skin);head.position.y=1.62;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.155,8,6,0,Math.PI*2,0,Math.PI*.55),mat(seed%2?0x201a17:0x30251d));hair.position.y=1.68;g.add(hair);
 const limbs=[];for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.22,1.32,0);g.add(arm);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.3,3,6),shirt);a.position.y=-.2;arm.add(a);limbs.push(arm);const leg=new THREE.Group();leg.position.set(side*.09,.82,0);g.add(leg);const l=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.34,3,6),trousers);l.position.y=-.22;leg.add(l);const foot=new THREE.Mesh(new THREE.BoxGeometry(.12,.09,.22),shoe);foot.position.set(0,-.43,-.04);leg.add(foot);limbs.push(leg)}
 g.userData.walkLimbs=limbs;g.userData.phase=seed*.8;g.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});registerEnvironmentModel(g,'realistic-human',1.8,seed%2?Math.PI:0);return g;
}
function makePlayerCharacter(){
 const g=new THREE.Group();
 const skin=mat(0xb98261),hair=mat(0x211b18),jacket=mat(0x245a8d),pants=mat(0x20242a),shoe=mat(0x111419),glove=mat(0x101318),eye=mat(0x171717);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.52,4,8),jacket);torso.position.y=1.25;g.add(torso);
 const neck=cylinder(g,0,1.62,0,.075,.075,.16,skin);
 const head=new THREE.Group();head.position.set(0,1.78,-.015);g.add(head);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10),skin);face.scale.set(.88,1.08,.92);head.add(face);
 const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8,0,Math.PI*2,0,Math.PI*.58),hair);hairCap.position.y=.055;head.add(hairCap);
 for(const side of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.018,6,5),eye);e.position.set(side*.065,.015,-.16);head.add(e)}
 const limbs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.27,1.45,0);g.add(arm);
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.28,3,7),jacket);upper.position.y=-.17;arm.add(upper);
  const elbow=new THREE.Group();elbow.position.set(0,-.32,0);arm.add(elbow);
  const fore=new THREE.Mesh(new THREE.CapsuleGeometry(.062,.25,3,7),jacket);fore.position.y=-.13;elbow.add(fore);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.065,7,6),glove);hand.position.y=-.29;elbow.add(hand);
  limbs.push({kind:'arm',joint:arm,elbow,side});
  const hip=new THREE.Group();hip.position.set(side*.12,.91,0);g.add(hip);
  const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.31,3,7),pants);thigh.position.y=-.18;hip.add(thigh);
  const knee=new THREE.Group();knee.position.y=-.34;hip.add(knee);
  const shin=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.3,3,7),pants);shin.position.y=-.16;knee.add(shin);
  const foot=new THREE.Mesh(new THREE.BoxGeometry(.14,.1,.27),shoe);foot.position.set(0,-.34,-.045);knee.add(foot);
  limbs.push({kind:'leg',joint:hip,knee,side});
 }
 const helmet=new THREE.Group();helmet.position.y=1.78;g.add(helmet);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.205,12,9),mat(0x111b26,.25,.35));shell.scale.set(1,1.08,1.1);helmet.add(shell);
 const visor=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8,0,Math.PI*2,0,Math.PI*.48),new THREE.MeshStandardMaterial({color:0x8fc7df,metalness:.5,roughness:.2,transparent:true,opacity:.72}));visor.position.set(0,0,-.08);visor.scale.set(1,.7,1);helmet.add(visor);helmet.visible=false;
 g.userData={limbs,head,torso,jacket,pants,hair,skin,helmet,phase:0,anim:'idle',jumpY:0};
 g.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});return g;
}
const pedestrians=[];if(!isMobile||true){for(let i=0;i<(isMobile?6:12);i++){const side=i%2?1:-1,z=-150+i*48;const obj=makePedestrian(i);obj.position.set(side*(10.5+(i%3)*.7),0,z);obj.userData.routeSide=side;obj.userData.walkSpeed=.45+(i%3)*.12;scene.add(obj);pedestrians.push(obj)}}
 // Moradores circulando nas ruas internas da comunidade, em rotas separadas do centro.
 for(let i=0;i<(isMobile?4:8);i++){
  const obj=makePedestrian(i+12),lane=[1405,1495,1585,1675][i%4];
  obj.position.set(lane,0,-670+(i%4)*78);
  obj.userData.communityRoute=true;obj.userData.routeDirection=i%2?1:-1;
  obj.userData.walkSpeed=.32+(i%3)*.09;
  obj.rotation.y=obj.userData.routeDirection>0?0:Math.PI;
  scene.add(obj);pedestrians.push(obj);
 }
function makeBike(color=0xc91e2b,style='street'){
 const g=new THREE.Group();
 const wheelMat=rubber;g.userData.wheels=[];
 for(let x of [-.9,.9]){let wh=new THREE.Mesh(new THREE.TorusGeometry(.43,.105,8,18),wheelMat);wh.rotation.y=Math.PI/2;wh.position.set(0,.48,x);g.add(wh);g.userData.wheels.push(wh);let hub=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.16,12),chrome);hub.rotation.z=Math.PI/2;hub.position.copy(wh.position);g.add(hub)}
 const paint=box(g,0,.95,0,.42,.42,1.05,mat(color,.35,.35));paint.name='bikePaint';
 box(g,0,1.27,-.12,.38,.16,.62,dark);
 box(g,0,1.08,.62,.12,.08,.55,chrome);
 box(g,0,1.38,.78,.45,.08,.08,dark);
 // Distinctive low-poly silhouettes for sport, trail and Brazilian commuter bikes.
 if(['h2r','s1000rr','sport'].includes(style)){
  const fair=mat(color,.28,.42);box(g,0,1.13,.28,.86,.62,.72,fair);
  for(const side of [-1,1]){const wing=box(g,side*.43,1.02,.18,.22,.38,.62,fair);wing.rotation.z=side*.18;box(g,side*.3,1.39,.56,.2,.08,.2,chrome)}
  box(g,0,1.53,.58,.42,.12,.24,glass);box(g,0,.83,-.55,.54,.22,.42,dark);
  if(style==='h2r'){for(const side of [-1,1]){const fin=box(g,side*.58,1.02,-.02,.28,.12,.55,mat(0x111b16,.35,.45));fin.rotation.z=side*.12}}
  if(style==='s1000rr'){box(g,-.28,1.12,.58,.16,.3,.12,mat(0x2469bd));box(g,.28,1.12,.58,.16,.3,.12,mat(0xc52b31))}
 } else if(['xre','bros','trail'].includes(style)){
  box(g,0,1.2,.18,.55,.78,.48,mat(color,.45,.2));box(g,0,1.62,.38,.5,.12,.32,glass);
  box(g,0,1.68,-.18,.52,.12,.65,dark);box(g,0,1.38,-.58,.5,.18,.5,dark);
  for(const side of [-1,1])box(g,side*.3,1.0,.05,.12,.45,.18,chrome);
 } else if(['cg','fazer','factor','biz','pop'].includes(style)){
  box(g,0,1.08,.2,.52,.38,.46,mat(color,.5,.18));box(g,0,1.35,.42,.38,.28,.2,mat(color,.5,.18));
  box(g,0,1.23,-.45,.5,.16,.45,dark);box(g,0,1.42,.02,.42,.08,.38,chrome);
  if(style==='biz'||style==='pop')box(g,0,1.12,.58,.48,.5,.24,mat(color,.5,.15));
 }
 // Peças mecânicas modeladas em 3D: quadro, motor, suspensão, freios e escape.
 const metalFrame=mat(0x343b42,.48,.72),engineMat=mat(0x737b80,.42,.72),rubberLine=mat(0x292d31,.8),lampMat=new THREE.MeshStandardMaterial({color:0xfff0c4,emissive:0x66512a,roughness:.25});
 const rod=(a,b,r,material,radial=8)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=new THREE.Vector3().subVectors(B,A);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),radial),material);mesh.position.copy(A).add(B).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());g.add(mesh);return mesh};
 rod([0,.58,-.82],[0,1.12,.62],.075,metalFrame);rod([0,.62,.82],[0,1.12,.62],.065,chrome);
 rod([-.24,.65,-.68],[0,1.12,-.12],.055,metalFrame);rod([.24,.65,-.68],[0,1.12,-.12],.055,metalFrame);
 const engine=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),engineMat);engine.position.set(0,.78,-.08);g.add(engine);
 const engineCover=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.12,12),chrome);engineCover.rotation.z=Math.PI/2;engineCover.position.set(.27,.78,-.08);g.add(engineCover);
 const exhaustCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(.2,.72,-.25),new THREE.Vector3(.34,.65,-.48),new THREE.Vector3(.36,.58,-.72),new THREE.Vector3(.36,.66,-.92)]);
 const exhaust=new THREE.Mesh(new THREE.TubeGeometry(exhaustCurve,12,.055,7,false),chrome);g.add(exhaust);
 const muffler=new THREE.Mesh(new THREE.CylinderGeometry(.085,.11,.5,10),dark);muffler.rotation.x=Math.PI/2;muffler.position.set(.36,.66,-.92);g.add(muffler);
 // Front fork and rear swingarm meet the actual wheel axles.
 for(const side of [-1,1]){rod([side*.13,.5,.9],[side*.2,1.18,.28],.045,chrome);rod([side*.13,.5,-.9],[side*.18,.88,-.28],.04,metalFrame);}
 const discMat=mat(0xb9c0c5,.3,.85);for(const z of [-.9,.9]){const disc=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.025,20),discMat);disc.rotation.z=Math.PI/2;disc.position.set(.12,.48,z);g.add(disc);const hubRing=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,5,16),chrome);hubRing.rotation.y=Math.PI/2;hubRing.position.set(.145,.48,z);g.add(hubRing)}
 // Seat, tail, front headlight, indicators, mirrors and handlebar.
 const seat= new THREE.Mesh(new THREE.BoxGeometry(.38,.13,.62),mat(0x17191c,.72));seat.position.set(0,1.43,-.22);g.add(seat);
 box(g,0,1.36,-.72,.34,.2,.38,mat(color,.4,.25));
 const headlight=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),lampMat);headlight.scale.set(1,.72,.35);headlight.position.set(0,1.34,.72);g.add(headlight);
 for(const side of [-1,1]){rod([side*.12,1.3,.42],[side*.36,1.55,.48],.025,metalFrame);const mirror=new THREE.Mesh(new THREE.SphereGeometry(.095,8,6),dark);mirror.scale.set(1,.35,.7);mirror.position.set(side*.37,1.57,.48);g.add(mirror);const signal=new THREE.Mesh(new THREE.SphereGeometry(.055,7,6),lampMat);signal.position.set(side*.38,1.12,.68);g.add(signal)}
 const handle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.82,8),metalFrame);handle.rotation.z=Math.PI/2;handle.position.set(0,1.34,.48);g.add(handle);
 const tank=new THREE.Mesh(new THREE.SphereGeometry(.34,12,9),mat(color,.32,.32));tank.scale.set(1,.68,1.12);tank.position.set(0,1.37,.02);g.add(tank);
 const fuelCap=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.025,12),chrome);fuelCap.position.set(0,1.61,.02);g.add(fuelCap);
 const frontFender=new THREE.Mesh(new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI*.34),mat(color,.4,.2));frontFender.scale.set(.62,.18,1.1);frontFender.position.set(0,.91,.88);g.add(frontFender);
 const rearShock=rod([.2,.58,-.62],[.2,1.05,-.2],.055,mat(0x9d3434,.4,.35));rearShock.rotation.z=.12;
 for(const side of [-1,1]){const peg=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.34,8),rubberLine);peg.rotation.z=Math.PI/2;peg.position.set(side*.29,.73,-.28);g.add(peg);for(let fin=0;fin<4;fin++)box(g,side*.255,.67+fin*.065,-.08,.035,.025,.31,chrome)}
 const chainCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(.22,.5,-.83),new THREE.Vector3(.22,.43,-.62),new THREE.Vector3(.22,.43,-.18),new THREE.Vector3(.22,.5,-.05)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve,12,.018,5,false),dark));
 // Piloto 3D: tronco, capacete com viseira, braços articulados, luvas, pernas e botas.
 const rider=new THREE.Group();rider.name='rider';g.add(rider);
 const jacket=mat(0x15191f,.78),pants=mat(0x20242a),helmet=mat(0x111b26,.25,.38),visor=new THREE.MeshStandardMaterial({color:0x8fc7df,metalness:.65,roughness:.16,transparent:true,opacity:.78}),gloves=mat(0x090c10,.55),boots=mat(0x111419,.7),accent=mat(0x42baff,.45,.2);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.55,4,9),jacket);torso.position.set(0,1.82,-.18);torso.rotation.x=-.22;rider.add(torso);
 const chest=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.16),dark);chest.position.set(0,1.94,.055);rider.add(chest);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.045,.42,.018),accent);stripe.position.set(0,1.83,.102);rider.add(stripe);
 const neck=cylinder(rider,0,2.16,-.05,.09,.09,.18,mat(0xb47c5d));
 const head=new THREE.Group();head.position.set(0,2.34,-.02);rider.add(head);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.255,14,11),helmet);shell.scale.set(1,1.08,1.12);head.add(shell);
 const visorMesh=new THREE.Mesh(new THREE.SphereGeometry(.205,12,8,0,Math.PI*2,0,Math.PI*.48),visor);visorMesh.scale.set(1,.72,1.15);visorMesh.position.set(0,.015,.105);head.add(visorMesh);
 const helmetStripe=new THREE.Mesh(new THREE.BoxGeometry(.055,.31,.025),accent);helmetStripe.position.set(0,.17,-.08);head.add(helmetStripe);
 const limbs=[];
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.28,2.0,.0);rider.add(shoulder);
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.34,4,7),jacket);upper.position.set(0,-.19,.13);upper.rotation.x=-.75;shoulder.add(upper);
  const elbow=new THREE.Group();elbow.position.set(0,-.35,.26);shoulder.add(elbow);
  const fore=new THREE.Mesh(new THREE.CapsuleGeometry(.072,.32,4,7),jacket);fore.position.set(0,-.13,.13);fore.rotation.x=-.9;elbow.add(fore);
  const glove=new THREE.Mesh(new THREE.SphereGeometry(.09,8,7),gloves);glove.position.set(0,-.25,.27);elbow.add(glove);
  limbs.push({shoulder,elbow,side});
  const hip=new THREE.Group();hip.position.set(side*.17,1.48,-.22);rider.add(hip);
  const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.34,4,7),pants);thigh.position.set(0,-.17,-.03);thigh.rotation.x=-.62;hip.add(thigh);
  const knee=new THREE.Group();knee.position.set(0,-.36,-.22);hip.add(knee);
  const shin=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.32,4,7),pants);shin.position.set(0,-.14,.04);shin.rotation.x=.35;knee.add(shin);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.17,.13,.32),boots);boot.position.set(0,-.32,.16);knee.add(boot);
  limbs.push({hip,knee,side});
 }
 g.userData.rider={group:rider,head,limbs,torso,jacket,pants,helmet,visor,accent};
 g.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});registerEnvironmentModel(g,'realistic-human',1.8);return g;
}
const gltfLoader=new GLTFLoader();
const gltfCache=new Map();
function attachExternalVehicleModel(target,asset,type='moto'){
 if(!asset||!target)return;
 if(!gltfCache.has(asset)){
  gltfCache.set(asset,new Promise((resolve,reject)=>gltfLoader.load(new URL('./models/'+asset+'.glb',import.meta.url).href,g=>resolve(g.scene),undefined,reject)));
 }
 gltfCache.get(asset).then(source=>{
  if(target.parent!==scene)return;
  const keep=target.userData.rider?.group||target.userData.driver;
  target.children.forEach(child=>{if(child!==keep)child.visible=false});
  const visual=source.clone(true);
  const rawBounds=new THREE.Box3().setFromObject(visual);
  const rawSize=rawBounds.getSize(new THREE.Vector3());
  const longest=Math.max(rawSize.x,rawSize.z,.001);
  visual.scale.setScalar((type==='car'?4.1:1.9)/longest);
  visual.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(visual);
  const center=bounds.getCenter(new THREE.Vector3());
  visual.position.set(-center.x,-bounds.min.y,-center.z);
  visual.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});
  target.add(visual);
  target.userData.externalModel=true;
 }).catch(err=>{gltfCache.delete(asset);console.warn('Modelo GLB não carregou; mantendo modelo interno:',asset,err);});
}
let bike=makeBike();scene.add(bike);bike.position.set(0,0,8);bike.userData.name='Street 160';let personalBike=bike;attachExternalVehicleModel(bike,'red-commuter-motorcycle','moto');
const npcMotorcycles=[];let stolenMotorcycle=null;
function createNpcMotorcycles(){const spots=[[18,-24],[-17,-72],[25,-132],[-24,-190]];spots.forEach((p,i)=>{const obj=makeBike([0x236fa8,0xc52b31,0x25282d,0x8b8f93][i],'street');obj.position.set(p[0],0,p[1]);obj.rotation.y=i%2?Math.PI:0;obj.userData.type='moto';obj.userData.name=['CG 160 do morador','Fazer do morador','Moto preta do morador','Moto urbana do morador'][i];obj.userData.npcCruise=true;obj.userData.npcBaseZ=p[1];obj.userData.npcPhase=i*1.7;obj.userData.npcSpeed=.65+i*.12;obj.userData.marketPrice=[10000,12000,9000,8000][i];scene.add(obj);attachExternalVehicleModel(obj,['blue-street-motorbike','red-sport-bike-motorcycle','black-cruiser-motorcycle','naked-street-motorcycle'][i],'moto');npcMotorcycles.push(obj)})}
createNpcMotorcycles();
const playerCharacter=makePlayerCharacter();scene.add(playerCharacter);playerCharacter.visible=false;
let playerMode='bike',transition=null,footSpeed=0,jumpVelocity=0,interactCooldown=0;
let speed=0,steer=0,camMode=0,quality=1,playing=false;
const keys={};const touch={left:false,right:false,gas:false,brake:false,wheelie:false};
const wheelieButton=document.getElementById('wheelieBtn');if(wheelieButton){wheelieButton.addEventListener('pointerdown',e=>{e.preventDefault();touch.wheelie=true});['pointerup','pointercancel','pointerleave'].forEach(e=>wheelieButton.addEventListener(e,()=>touch.wheelie=false));}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(k==='e'&&!e.repeat)toggleVehicleMode();if(k==='f'&&!e.repeat)interactNearby();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;const on=e=>{e.preventDefault();touch[k]=true},off=e=>{e.preventDefault();touch[k]=false};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off))});
document.getElementById('modeBtn').onclick=toggleVehicleMode;document.getElementById('interactBtn').onclick=interactNearby;document.getElementById('jumpBtn').onclick=()=>{if(playerMode==='foot'&&playerCharacter.userData.jumpY<=0){jumpVelocity=5.2;playerCharacter.userData.anim='jump';}};document.getElementById('crouchBtn').onclick=()=>{touch.crouch=!touch.crouch;say(touch.crouch?'Agachado.':'Você levantou.');};const sprintBtn=document.getElementById('sprintBtn');sprintBtn.addEventListener('pointerdown',e=>{e.preventDefault();touch.sprint=true});['pointerup','pointercancel','pointerleave'].forEach(e=>sprintBtn.addEventListener(e,()=>touch.sprint=false));
document.querySelector('#camera').onclick=()=>camMode=(camMode+1)%3;
function setQuality(){quality=(quality+1)%3;renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?[.65,.8,1][quality]:[.8,1,1.25][quality]));document.querySelector('#quality').textContent=['BAIXA','MÉDIA','ALTA'][quality];document.querySelector('#menuQuality').textContent=['BAIXA','MÉDIA','ALTA'][quality];try{localStorage.setItem('mrlQuality',String(quality))}catch{}}
document.querySelector('#quality').onclick=setQuality;document.querySelector('#menuQuality').onclick=setQuality;
function setCamera(){camMode=(camMode+1)%3;document.querySelector('#menuCamera').textContent=['LONGE','PERTO','CINEMÁTICA'][camMode];try{localStorage.setItem('mrlCamera',String(camMode))}catch{}}
try{quality=THREE.MathUtils.clamp(Number(localStorage.getItem('mrlQuality')||1),0,2);camMode=THREE.MathUtils.clamp(Number(localStorage.getItem('mrlCamera')||0),0,2);renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?[.65,.8,1][quality]:[.8,1,1.25][quality]));}catch{}
document.querySelector('#camera').onclick=setCamera;document.querySelector('#menuCamera').onclick=setCamera;
const screens=['authScreen','loadingScreen','mainMenu','garage','settings','pauseMenu','onlineMenu','career','properties'];function showScreen(id){screens.forEach(x=>document.getElementById(x).classList.toggle('hidden',x!==id));}
let audioCtx=null,engineOsc=null,engineGain=null,engineFilter=null;

// Dynamic world clock and weather. Visual effects are intentionally lightweight for mobile.
let worldTimeMode=0,weatherMode='clear',environmentTick=0;
const skyDay=new THREE.Color(0x9bc2d5),skySunset=new THREE.Color(0xd58a62),skyNight=new THREE.Color(0x081323);
const rainCount=isMobile?180:420,rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*90;rainPositions[i*3+1]=Math.random()*45;rainPositions[i*3+2]=(Math.random()-.5)*90;}
const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rainMaterial=new THREE.PointsMaterial({color:0xb8d9f0,size:isMobile?.075:.11,transparent:true,opacity:.62});
const rainPoints=new THREE.Points(rainGeometry,rainMaterial);rainPoints.visible=false;scene.add(rainPoints);
function cycleWorldTime(){worldTimeMode=(worldTimeMode+1)%3;const names=['DIA','PÔR DO SOL','NOITE'];document.getElementById('timeBtn').textContent=names[worldTimeMode];persist();say('Horário alterado: '+names[worldTimeMode]+'.');}
function toggleWeather(){weatherMode=weatherMode==='clear'?'rain':'clear';rainPoints.visible=weatherMode==='rain';document.getElementById('weatherBtn').textContent=weatherMode==='rain'?'CHUVA ON':'CLIMA';persist();say(weatherMode==='rain'?'Começou a chover.':'A chuva parou.');}
document.getElementById('timeBtn').onclick=cycleWorldTime;document.getElementById('weatherBtn').onclick=toggleWeather;
function updateEnvironment(dt){
 const windTime=performance.now()*.00045;const windStrength=weatherMode==='rain'?1.65:1;
 for(const tree of windTrees){const sway=Math.sin(windTime+tree.phase)*tree.amp*windStrength;tree.object.rotation.z=THREE.MathUtils.damp(tree.object.rotation.z,sway,3.5,dt);tree.object.rotation.x=THREE.MathUtils.damp(tree.object.rotation.x,Math.cos(windTime*.8+tree.phase)*tree.amp*.45*windStrength,3.5,dt);}
 const wave=seaGeometry.attributes.position;for(let i=0;i<wave.count;i++){const x=seaBase[i*3],y=seaBase[i*3+1];wave.array[i*3+2]=Math.sin(x*.035+windTime*2.2)*.42+Math.cos(y*.022-windTime*1.55)*.28+Math.sin((x+y)*.012+windTime)*.18;}wave.needsUpdate=true;
 shoreFoam.position.x=-838+Math.sin(windTime*1.4)*1.25;shoreFoam.position.z=40+Math.sin(windTime*.7)*3;
 if(++windWaveFrame%2===0)seaGeometry.computeVertexNormals();
 const target=worldTimeMode===0?skyDay:worldTimeMode===1?skySunset:skyNight;
 scene.background.lerp(target,Math.min(1,dt*.35));scene.fog.color.lerp(target,Math.min(1,dt*.35));
 const light=worldTimeMode===0?2.2:worldTimeMode===1?1.15:.32;sun.intensity=THREE.MathUtils.damp(sun.intensity,light,1.8,dt);
 hemi.intensity=THREE.MathUtils.damp(hemi.intensity,worldTimeMode===2?.42:worldTimeMode===1?1.2:2,1.8,dt);
 if(weatherMode==='rain'){const a=rainGeometry.attributes.position;const focus=playerMode==='foot'?playerCharacter.position:bike.position;for(let i=0;i<rainCount;i++){let j=i*3;a.array[j]+=Math.sin(i)*dt*.8;a.array[j+1]-=dt*24;if(a.array[j+1]<0){a.array[j+1]=35+Math.random()*10;a.array[j]= (Math.random()-.5)*90;a.array[j+2]=(Math.random()-.5)*90;} }a.needsUpdate=true;rainPoints.position.set(focus.x,0,focus.z);}
}

function startEngineAudio(){try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioCtx.createOscillator();engineOsc.type='sawtooth';engineFilter=audioCtx.createBiquadFilter();engineFilter.type='lowpass';engineFilter.frequency.value=380;engineGain=audioCtx.createGain();engineGain.gain.value=0;engineOsc.connect(engineFilter);engineFilter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start()}if(audioCtx.state==='suspended')audioCtx.resume()}catch{}}
function updateEngineAudio(){if(!audioCtx||!engineOsc)return;const active=playing&&playerMode==='bike';const throttle=keys['w']||keys['arrowup']||touch.gas;const freq=active?48+speed*7.2+(throttle?28:0):38;engineOsc.frequency.setTargetAtTime(freq,audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(active?Math.min(.045,.012+speed*.00055+(throttle?.012:0)):0,audioCtx.currentTime,.12)}
function enterGame(){playing=true;startEngineAudio();showScreen('mainMenu');document.getElementById('mainMenu').classList.add('hidden');document.getElementById('pauseMenu').classList.add('hidden');}
document.getElementById('start').onclick=async()=>{
 const url=document.getElementById('serverUrl').value.trim();
 showScreen('loadingScreen');
 const started=performance.now();
 const fill=document.getElementById('loadingFill'),percent=document.getElementById('loadingPercent'),message=document.getElementById('loadingMessage');
 let progress=8;
 const ticker=setInterval(()=>{progress=Math.min(92,progress+Math.max(1,(92-progress)*.09));if(fill)fill.style.width=progress+'%';if(percent)percent.textContent=Math.floor(progress)+'%';},180);
 const deadline=performance.now()+20000;
 while(!window.__mvrGameReady&&performance.now()<deadline){await new Promise(r=>setTimeout(r,100));}
 await new Promise(r=>setTimeout(r,Math.max(0,1200-(performance.now()-started))));
 clearInterval(ticker);
 if(!window.__mvrGameReady){showScreen('mainMenu');say('O jogo demorou para carregar. Tente novamente ou reduza a qualidade gráfica.');return;}
 if(fill)fill.style.width='100%';if(percent)percent.textContent='100%';if(message)message.textContent='Tudo pronto. Boa pilotagem!';
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 enterGame();
 if(authToken){connect(url,authUser?.name||'Piloto')}else{say('Modo offline iniciado. Crie uma conta depois para salvar na nuvem.')}
};
document.getElementById('openCareer')?.addEventListener('click',()=>{refreshCareer();showScreen('career')});document.getElementById('openProperties').onclick=()=>{renderProperties();showScreen('properties')};document.getElementById('openGarage').onclick=()=>showScreen('garage');document.getElementById('heroGarage')?.addEventListener('click',()=>showScreen('garage'));document.querySelectorAll('[data-menu-bike]').forEach(b=>b.onclick=()=>{showScreen('garage');const target=[...document.querySelectorAll('#vehiclePanel button')].find(x=>x.closest('.vehicleItem')?.textContent.includes(b.dataset.menuBike));if(target)target.click();else say('Abra a garagem para selecionar esta moto.');});document.getElementById('openSettings').onclick=()=>showScreen('settings');document.getElementById('onlineInfo')?.addEventListener('click',()=>showScreen('onlineMenu'));
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>showScreen('mainMenu'));
document.querySelectorAll('[data-bike]').forEach(b=>b.onclick=()=>{const colors={red:0xc91e2b,blue:0x168bd2,black:0x17191d};bike.traverse(o=>{if(o.isMesh&&o.name==='bikePaint')o.material.color.setHex(colors[b.dataset.bike])});});
document.getElementById('pause').onclick=()=>{if(playing){playing=false;showScreen('pauseMenu')}};document.getElementById('resume').onclick=()=>{playing=true;showScreen('mainMenu');document.getElementById('mainMenu').classList.add('hidden')};
document.getElementById('pauseGarage').onclick=()=>showScreen('garage');document.getElementById('mainAgain').onclick=()=>{playing=false;showScreen('mainMenu')};
document.getElementById('connectOnline').onclick=()=>{if(!authToken){showScreen('authScreen');return}const u=document.getElementById('serverUrl2').value.trim();document.getElementById('serverUrl').value=u;enterGame();connect(u,authUser?.name||'Piloto')};
function orientation(){const portrait=innerHeight>innerWidth;document.getElementById('rotate').style.display=portrait?'flex':'none';if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}orientation();addEventListener('resize',orientation);
let ws=null,playerId=null,others={},lastNetSend=0;const status=document.querySelector('#status');
function applyRemoteState(list){const seen=new Set();for(const p of list){if(!p||p.id===playerId||!Number.isFinite(p.x)||!Number.isFinite(p.z))continue;seen.add(p.id);if(!others[p.id]){others[p.id]={bike:makeBike(0x168bd2),avatar:makePlayerCharacter(),target:new THREE.Vector3(p.x,0,p.z),rot:Number(p.rot)||0,name:p.name||'Piloto'};scene.add(others[p.id].bike,others[p.id].avatar)}const o=others[p.id];o.target.set(p.x,0,p.z);o.rot=Number(p.rot)||0;o.mode=p.mode==='foot'?'foot':'bike';o.name=String(p.name||'Piloto').slice(0,18);o.bike.visible=o.mode!=='foot';o.avatar.visible=o.mode==='foot';}for(const id of Object.keys(others)){if(!seen.has(id)){scene.remove(others[id].bike,others[id].avatar);delete others[id];}}}
function connect(url,name){
 if(!url){status.textContent='Modo exploração • Offline';return}
 try{const joinUrl=new URL(url);joinUrl.searchParams.set('token',authToken);ws=new WebSocket(joinUrl.toString());ws.onopen=()=>{status.textContent='Online • Conectado';ws.send(JSON.stringify({type:'join',name}))};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.type==='welcome'){playerId=m.id;if(Array.isArray(m.players))applyRemoteState(m.players);}
 if(m.type==='state'&&Array.isArray(m.players))applyRemoteState(m.players);
 if(m.type==='left'&&others[m.id]){scene.remove(others[m.id].bike,others[m.id].avatar);delete others[m.id]}}
 ws.onclose=()=>status.textContent='Servidor desconectado • Explorando offline';ws.onerror=()=>status.textContent='Falha online • Confira o endereço do servidor';
 }catch{status.textContent='Endereço de servidor inválido'}
}

// Career, economy and arcade activities. Progress is saved locally on this device.
const SAVE_KEY='motoRealLifeBrazilSaveV2';
let save={money:500,dirtyMoney:0,bankHistory:[],rep:0,jobs:0,upgrade:0,heat:0,mission:null,fuel:100,engine:1,vehicle:'Street 160',jacket:0,helmet:0,gearMode:'MANUAL',compactHud:false,policeEnabled:true,properties:[]};
try{save={...save,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}}catch{}\nsave.dirtyMoney=Math.max(0,Number(save.dirtyMoney)||0);if(!Array.isArray(save.bankHistory))save.bankHistory=[];if(save.mission==='moto-roubada')save.mission=null;
// Catálogo com um modelo 3D exclusivo por moto. Não reutilizar o mesmo GLB em motos diferentes.
const vehicleCatalog=[
 {name:'Street 160',type:'moto',color:0xc92c32,max:115,price:0,style:'cg',asset:'red-commuter-motorcycle'},
 {name:'Trilha 250',type:'moto',color:0xe87524,max:130,price:1800,style:'trail',asset:'orange-dirt-bike'},
 {name:'Naked 500',type:'moto',color:0x246b9b,max:155,price:4200,style:'street',asset:'naked-street-motorcycle'},
 {name:'Esportiva Azul 600',type:'moto',color:0x1d3f91,max:190,price:8500,style:'sport',asset:'blue-sport-bike-motorcycle'},
 {name:'Custom Cruiser 800',type:'moto',color:0x25282d,max:165,price:9200,style:'street',asset:'black-cruiser-motorcycle'},
 {name:'Ciclomotor 110',type:'moto',color:0x17191d,max:85,price:1500,style:'pop',asset:'black-moped'},
 {name:'Streetfighter 400',type:'moto',color:0x2876b9,max:175,price:7600,style:'street',asset:'blue-street-motorbike'},
 {name:'Bobber 500',type:'moto',color:0x8c8c83,max:145,price:7800,style:'street',asset:'bobber-motorcycle'},
 {name:'Cafe Racer 400',type:'moto',color:0x8c8c83,max:145,price:6500,style:'street',asset:'cafe-racer-motorcycle'},
 {name:'Hyper Cyber 1000',type:'moto',color:0x65b82e,max:280,price:32000,style:'sport',asset:'cyberpunk-motorcycle'},
 {name:'Motocross 450',type:'moto',color:0x3e8b58,max:150,price:8900,style:'trail',asset:'green-motocross-bike'},
 {name:'Scooter Retrô 125',type:'moto',color:0x5d83c7,max:100,price:3200,style:'biz',asset:'mint-green-retro-scooter'},
 {name:'Scooter Urbana 160',type:'moto',color:0x777f8a,max:115,price:4900,style:'biz',asset:'modern-commuter-scooter'},
 {name:'Scrambler 500',type:'moto',color:0x777b72,max:160,price:9800,style:'trail',asset:'scrambler-motorcycle'},
 {name:'Touring 700',type:'moto',color:0x4b9b9a,max:185,price:14500,style:'trail',asset:'touring-motorcycle'},
 {name:'Big Trail 800',type:'moto',color:0x477d45,max:190,price:16800,style:'xre',asset:'adventure-touring-motorcycle'},
 {name:'Esportiva Vermelha 1000',type:'moto',color:0xc52b31,max:295,price:28500,style:'sport',asset:'red-sport-bike-motorcycle'},
 {name:'Clássica 350',type:'moto',color:0x294b35,max:125,price:7200,style:'street',asset:'vintage-classic-motorcycle'},
 {name:'Hatch esportivo',type:'car',color:0xb72d31,max:170,price:1800,asset:'blue-hatchback-car'},
 {name:'Sedã turbo',type:'car',color:0x2e6b9e,max:195,price:2800,asset:'silver-sedan-car'},
 {name:'Picape 4x4',type:'car',color:0x777b72,max:155,price:3200,asset:'blue-pickup-truck'},
 {name:'Cupê japonês',type:'car',color:0x2864b7,max:230,price:6500,asset:'jdm-tuner-sports-car'},
 {name:'Cupê clássico',type:'car',color:0xc6a13a,max:180,price:2400,asset:'1960s-fastback-coupe'}
];
const uniqueMotoAssets=new Set();
for(let i=vehicleCatalog.length-1;i>=0;i--){
 const v=vehicleCatalog[i];
 if(v.type!=='moto')continue;
 if(!v.asset||uniqueMotoAssets.has(v.asset)){
  console.warn('Moto removida por repetir ou não possuir modelo 3D exclusivo:',v.name);
  vehicleCatalog.splice(i,1);
 }else uniqueMotoAssets.add(v.asset);
}
const owned=new Set(save.owned||['Street 160']);
const propertyCatalog=[
 {id:'starter',name:'Casa Inicial',price:0,description:'Casa simples gratuita para todo piloto que está começando, com quarto, sala e vaga para uma moto.'},
 {id:'premium',name:'Mansão das Colinas',price:650000,description:'Mansão de dois pavimentos na região alta.'},
 {id:'mega',name:'Imperial Palace',price:5000000,description:'Palácio monumental com colunas, torres, cúpula dourada, fontes e jardins imperiais.'},
 {id:'casa-praia-1',name:'Casa de Praia',price:280000,description:'Casa de veraneio perto da areia, com varanda e garagem.'},
 {id:'casa-praia-2',name:'Casa Familiar da Orla',price:420000,description:'Casa familiar de dois andares no bairro litorâneo.'},
 {id:'mansao-mar',name:'Mansão Vista do Mar',price:2400000,description:'Mansão costeira com piscina e jardim.'},
 {id:'mansao-praia',name:'Mansão Pé na Areia',price:3800000,description:'Residência de luxo próxima à praia.'},
 {id:'mansao-colinas-2',name:'Mansão das Palmeiras',price:3100000,description:'Mansão ampla em bairro arborizado.'},
 {id:'casa-moderna',name:'Casa Moderna',price:190000,description:'Casa contemporânea com garagem e varanda.'},
 {id:'sobrado',name:'Sobrado do Centro',price:350000,description:'Sobrado de dois pavimentos perto do comércio.'}
];
const propertyOwned=new Set([...(Array.isArray(save.properties)?save.properties:[]),'starter']);save.properties=[...propertyOwned];
function renderProperties(){const el=document.getElementById('propertyPanel');if(!el)return;el.innerHTML='';for(const p of propertyCatalog){const has=propertyOwned.has(p.id);const row=document.createElement('div');row.className='vehicleItem';const info=document.createElement('span');info.textContent=p.name+' · '+p.description+' · '+(has?'COMPRADA':'R$ '+p.price.toLocaleString('pt-BR'));const btn=document.createElement('button');btn.textContent=has?(p.id==='starter'?'SUA CASA':'ADQUIRIDA'):'COMPRAR';btn.disabled=has;btn.onclick=()=>{if(save.money<p.price){say('Saldo insuficiente. Faltam R$ '+(p.price-save.money).toLocaleString('pt-BR')+'.');return;}save.money-=p.price;propertyOwned.add(p.id);save.properties=[...propertyOwned];persist();renderProperties();say(p.name+' comprada! A propriedade agora é sua.');};row.append(info,btn);el.append(row)}}

function makeCarModel(color){const g=new THREE.Group();box(g,0,.72,0,2.05,.72,4.1,mat(color,.42,.2));box(g,0,1.3,-.25,1.72,.62,2.05,glass);box(g,0,1.03,1.82,1.75,.18,.22,chrome);for(const x of [-1,1])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.2,10),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w)}
 // Motorista visível no interior do carro.
 const driver=new THREE.Group(),skin=mat(0xb98261),cloth=mat(0x202b39),hair=mat(0x211b18);driver.position.set(0,.82,-.38);driver.scale.set(.72,.72,.72);g.add(driver);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.23,.42,3,7),cloth);torso.position.y=.48;driver.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.17,9,8),skin);head.position.set(0,.98,.02);driver.add(head);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.175,9,7,0,Math.PI*2,0,Math.PI*.55),hair);cap.position.set(0,1.04,-.015);driver.add(cap);
 for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.34,3,6),cloth);arm.position.set(side*.27,.48,.25);arm.rotation.x=-.9;arm.rotation.z=side*.28;driver.add(arm)}
 g.userData.driver=driver;g.traverse(o=>{if(o.isMesh){o.castShadow=!isMobile;o.receiveShadow=!isMobile}});return g}
function renderVehicleList(){const el=document.getElementById('vehiclePanel');if(!el)return;el.innerHTML='';vehicleCatalog.forEach(v=>{const has=owned.has(v.name)||v.name==='Street 160';const row=document.createElement('div');row.className='vehicleItem';const label=document.createElement('span');label.textContent=(v.type==='moto'?'🏍 ':'🚗 ')+v.name+' · '+v.max+' km/h'+(v.type==='moto'?' · modelo 3D exclusivo':'')+(has?'':' · R$ '+v.price);const btn=document.createElement('button');btn.textContent=has?'USAR':'COMPRAR';btn.onclick=()=>{if(has){swapVehicle(v.name);return}if(save.money<v.price){say('Saldo insuficiente.');return}save.money-=v.price;owned.add(v.name);persist();swapVehicle(v.name)};row.append(label,btn);el.append(row)})}
function swapVehicle(name){const v=vehicleCatalog.find(x=>x.name===name);if(!v)return;const old=bike.position.clone();scene.remove(bike);bike=v.type==='moto'?makeBike(v.color,v.style||'street'):makeCarModel(v.color);scene.add(bike);bike.position.copy(old);if(!stolenMotorcycle)personalBike=bike;bike.userData.max=v.max/3.6;bike.userData.type=v.type;bike.userData.name=v.name;if(v.asset)attachExternalVehicleModel(bike,v.asset,v.type);save.vehicle=v.name;applyRiderStyle();persist();say(v.name+' selecionado.');renderVehicleList()}
let missionTarget=null,missionTimer=0,checkpointActive=false,eventMarker=null,policeChasing=false,policeCooldown=0;
let gear=1,rpm=1200,clutchHeld=false,raceTarget=null,raceTimer=0;const gearMax=[0,40,75,115,160,225,340];
function updateVehicleUI(){document.getElementById('gear').textContent=save.gearMode==='AUTO'?'A':gear;document.getElementById('rpm').textContent=Math.round(rpm).toLocaleString('pt-BR');document.getElementById('fuel').textContent=Math.floor(save.fuel)}
function shift(delta){if(save.gearMode==='AUTO')return;gear=THREE.MathUtils.clamp(gear+delta,1,6);updateVehicleUI()}
document.getElementById('gearUp').onclick=()=>shift(1);document.getElementById('gearDown').onclick=()=>shift(-1);const clutchButton=document.getElementById('clutch');clutchButton.onpointerdown=()=>{clutchHeld=true};['pointerup','pointercancel','pointerleave'].forEach(e=>clutchButton.addEventListener(e,()=>clutchHeld=false));
document.getElementById('transmissionBtn').onclick=()=>{save.gearMode=save.gearMode==='MANUAL'?'AUTO':'MANUAL';document.getElementById('transmissionBtn').textContent=save.gearMode;persist();updateVehicleUI()};
function setPoliceEnabled(enabled){
 save.policeEnabled=!!enabled;
 policeCar.visible=save.policeEnabled;
 if(!save.policeEnabled){checkpointActive=false;policeChasing=false;policeCar.position.copy(policeCar.userData.basePosition);blitzScene.visible=false;document.getElementById('checkpointBtn').textContent='BLITZ';}else{blitzScene.visible=true;}
 const b=document.getElementById('policeToggle');if(b)b.textContent=save.policeEnabled?'ATIVADO':'DESATIVADO';
 persist();say(save.policeEnabled?'Viaturas, blitz e perseguições ativadas.':'Sistema policial desativado.');
}
document.getElementById('policeToggle').onclick=()=>setPoliceEnabled(!save.policeEnabled);
document.getElementById('editHud').onclick=()=>{save.compactHud=!save.compactHud;document.getElementById('hud').classList.toggle('compact',save.compactHud);document.getElementById('editHud').textContent=save.compactHud?'HUD NORMAL':'HUD COMPACTO';persist()};
document.getElementById('hudCompactBtn').onclick=()=>document.getElementById('editHud').click();
document.getElementById('serviceBtn').onclick=()=>{if(save.money<80){say('Saldo insuficiente.');return}save.money-=80;save.fuel=100;speed=0;persist();say('Revisão feita e tanque abastecido.');updateVehicleUI()};
document.getElementById('fuelBtn').onclick=()=>{if(save.money<35){say('Saldo insuficiente.');return}save.money-=35;save.fuel=Math.min(100,save.fuel+35);persist();updateVehicleUI();say('Abastecimento concluído.')};
document.getElementById('engineBtn').onclick=()=>{if(save.engine>=2){say('Motor já está no nível máximo desta versão.');return}if(save.money<450){say('Saldo insuficiente.');return}save.money-=450;save.engine=2;save.upgrade=1;persist();say('Motor melhorado!')};
let outfitIndex=Number(save.jacket||0);function applyRiderStyle(){const r=bike.userData.rider;if(!r)return;const jacketColors=[0x15191f,0x245a8d,0x6b2525,0x285b45],helmetColors=[0x111b26,0xe4e7eb,0xc42b31,0x17191d];r.jacket.color.setHex(jacketColors[outfitIndex%jacketColors.length]);r.helmet.color.setHex(helmetColors[(save.helmet||0)%helmetColors.length]);if(playerCharacter?.userData?.jacket)playerCharacter.userData.jacket.color.setHex(jacketColors[outfitIndex%jacketColors.length]);}document.getElementById('jacketBtn').onclick=()=>{outfitIndex=(outfitIndex+1)%4;save.jacket=outfitIndex;applyRiderStyle();persist();say('Jaqueta do personagem alterada.')};
document.getElementById('helmetBtn').onclick=()=>{save.helmet=((save.helmet||0)+1)%4;applyRiderStyle();persist();say('Capacete do personagem alterado.')};
document.getElementById('faceBtn').onclick=()=>{const skins=[0xb98261,0x8e5b3f,0xdeb18a,0x70452f];const i=save.skin=((save.skin||0)+1)%4;playerCharacter.userData.skin.color.setHex(skins[i]);persist();say('Tom de pele alterado.');};document.getElementById('hairBtn').onclick=()=>{const colors=[0x211b18,0x49301f,0x171717,0x765338];const i=save.hair=((save.hair||0)+1)%4;playerCharacter.userData.hair.color.setHex(colors[i]);persist();say('Cabelo alterado.');};
document.getElementById('raceBtn').onclick=()=>{if(raceTarget){say('Corrida já iniciada.');return}const racePoints=[[0,-260],[360,470],[-625,-410],[-430,760],[545,330],[470,-150]];const rp=racePoints[Math.floor(Math.random()*racePoints.length)];raceTarget=new THREE.Vector3(rp[0],0,rp[1]);raceTimer=120;const m=new THREE.Mesh(new THREE.TorusGeometry(7,.5,6,16),new THREE.MeshBasicMaterial({color:0xffd43b}));m.rotation.x=Math.PI/2;m.position.copy(raceTarget);scene.add(m);raceTarget.marker=m;say('CORRIDA: alcance o arco dourado em 120 segundos. Recompensa R$ 250.')};

const toast=document.getElementById('missionToast');
function bankFormat(v){return 'R$ '+Math.max(0,Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function addBankHistory(label,amount,type){save.bankHistory.unshift({label,amount,type,date:new Date().toLocaleString('pt-BR')});save.bankHistory=save.bankHistory.slice(0,20)}
function refreshBank(){
 const clean=document.getElementById('cleanBalance'),dirty=document.getElementById('dirtyBalance'),total=document.getElementById('totalBalance'),history=document.getElementById('bankHistory');
 if(clean)clean.textContent=bankFormat(save.money);if(dirty)dirty.textContent=bankFormat(save.dirtyMoney);if(total)total.textContent=bankFormat(save.money+save.dirtyMoney);
 if(history){history.innerHTML='';if(!save.bankHistory.length){history.innerHTML='<p class="tiny">Nenhuma movimentação ainda.</p>'}else for(const item of save.bankHistory){const row=document.createElement('div');row.className='bankHistoryItem';const left=document.createElement('span');left.innerHTML='<b>'+String(item.label).replace(/[<>]/g,'')+'</b><small>'+String(item.date||'')+'</small>';const right=document.createElement('b');right.className=item.type==='out'?'negative':'positive';right.textContent=(item.type==='out'?'-':'+')+bankFormat(item.amount);row.append(left,right);history.append(row)}}
}
function openBank(){refreshBank();document.getElementById('bankScreen').classList.remove('hidden')}
function closeBank(){document.getElementById('bankScreen').classList.add('hidden')}
document.getElementById('phoneBtn').onclick=openBank;document.getElementById('closeBank').onclick=closeBank;document.getElementById('closeBankBottom').onclick=closeBank;
document.getElementById('regularizeMoney').onclick=()=>{if(save.dirtyMoney<=0){document.getElementById('bankNotice').textContent='Você não tem dinheiro sujo para regularizar.';return}const amount=save.dirtyMoney;save.dirtyMoney=0;save.money+=amount;addBankHistory('Regularização fictícia',amount,'in');persist();document.getElementById('bankNotice').textContent='Dinheiro regularizado e transferido para o saldo limpo.';refreshBank()};

function persist(){
 save.owned=[...owned];save.properties=[...propertyOwned];
 if(personalBike?.position)save.position={x:personalBike.position.x,z:personalBike.position.z,rotation:personalBike.rotation.y};
 save.worldTime=worldTimeMode;save.weather=weatherMode;
 save.version=3;save.updatedAt=Date.now();
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(err){console.warn('Não foi possível salvar o progresso local:',err);}
 refreshCareer();
 if(typeof queueCloudSave==='function')queueCloudSave();
}
addEventListener('pagehide',()=>{try{persist()}catch{}});
function refreshCareer(){const cm=document.getElementById('careerMoney');if(cm)cm.textContent='Consulte no celular';document.getElementById('careerRep').textContent=save.rep;document.getElementById('careerJobs').textContent=save.jobs;document.getElementById('careerBike').textContent=save.upgrade?'Preparada +'+save.upgrade:'Padrão';if(typeof refreshBank==='function')refreshBank()}
function say(t){toast.textContent=t;toast.style.display='block'}
function startDelivery(){if(missionTarget){say('Você já tem uma entrega ativa. Siga até o marcador azul.');return}const points=[[-95,-170],[105,-230],[180,145],[-210,260],[40,315],[-748,170],[545,330],[-430,760],[470,590],[-690,-365],[-760,-330],[600,365]];const pt=points[Math.floor(Math.random()*points.length)];missionTarget=new THREE.Vector3(pt[0],0,pt[1]);missionTimer=180;const marker=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,.25,20),new THREE.MeshBasicMaterial({color:0x28c9ff}));marker.position.set(pt[0],.25,pt[1]);scene.add(marker);missionTarget.marker=marker;say('ENTREGA ACEITA: alcance o círculo azul em até 3 minutos. Recompensa: R$ 180.')}
document.getElementById('jobBtn').onclick=startDelivery;document.getElementById('careerJob').onclick=startDelivery;
document.getElementById('buyUpgrade').onclick=()=>{if(save.upgrade){say('Sua melhoria já foi comprada.');return}if(save.money<350){say('Saldo insuficiente: faltam R$ 350.');return}save.money-=350;save.upgrade=1;save.rep+=2;persist();say('Melhoria instalada! Aceleração aumentada.')};
// Fictional, button-triggered arcade events; no real-world methods or instructions.
document.getElementById('stealBtn').onclick=()=>{
 if(stolenMotorcycle){say('Você já está com uma moto do evento. Leve-a ao desmanche marcado no mapa.');return}
 if(playerMode!=='foot'){say('Desça da sua moto primeiro e aproxime-se do motociclista a pé.');return}
 let nearest=null,dist=13;
 for(const candidate of npcMotorcycles){if(candidate.userData.stolen||!candidate.visible)continue;const d=playerCharacter.position.distanceTo(candidate.position);if(d<dist){dist=d;nearest=candidate}}
 if(!nearest){say('Chegue perto de um NPC que esteja andando de moto.');return}
 nearest.userData.npcCruise=false;nearest.userData.stolen=true;
 if(nearest.userData.rider?.group)nearest.userData.rider.group.visible=false;
 const rider=makePedestrian(20+npcMotorcycles.indexOf(nearest));rider.position.set(nearest.position.x+2,0,nearest.position.z+1.5);scene.add(rider);pedestrians.push(rider);
 stolenMotorcycle=nearest;personalBike.visible=false;bike=nearest;playerCharacter.position.set(nearest.position.x+2.1,0,nearest.position.z+1.5);playerCharacter.rotation.y=nearest.rotation.y;
 save.mission='moto-roubada';save.heat=Math.min(5,save.heat+1);
 if(!eventMarker){eventMarker=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,.35,20),new THREE.MeshBasicMaterial({color:0xffa52e}));eventMarker.position.set(30,.3,40);scene.add(eventMarker)}
 say('O NPC desceu da moto! Suba nela e leve-a até o marcador do DESMANCHE.');
 updateModeUI();persist();
};
document.getElementById('chopBtn').onclick=()=>{
 if(!stolenMotorcycle||save.mission!=='moto-roubada'){say('Primeiro pegue uma moto de um NPC para iniciar esse evento.');return}
 const p=stolenMotorcycle.position;
 if(Math.hypot(p.x-30,p.z-40)>13){say('Leve a moto roubada até o marcador do desmanche no mapa.');return}
 const marketPrice=Number(stolenMotorcycle.userData.marketPrice)||10000;const reward=Math.round(marketPrice*0.7);
 scene.remove(stolenMotorcycle);const idx=npcMotorcycles.indexOf(stolenMotorcycle);if(idx>=0)npcMotorcycles.splice(idx,1);
 stolenMotorcycle=null;bike=personalBike;personalBike.visible=true;personalBike.userData.rider.group.visible=true;
 bike.position.set(p.x+4,0,p.z+3);bike.rotation.y=0;scene.add(bike);
 playerMode='foot';playerCharacter.visible=true;playerCharacter.position.set(bike.position.x+1.5,0,bike.position.z);playerCharacter.userData.anim='idle';
 if(eventMarker){scene.remove(eventMarker);eventMarker=null}
 save.dirtyMoney+=reward;addBankHistory('Moto fictícia desmanchada',reward,'dirty');save.rep+=1;save.jobs+=1;save.heat=Math.max(0,save.heat-1);save.mission=null;persist();updateModeUI();
 say('Moto desmanchada no jogo! +'+bankFormat(reward)+' de dinheiro sujo.');
};
document.getElementById('checkpointBtn').onclick=()=>{
 if(!save.policeEnabled){say('Ative o sistema de viaturas nas configurações para usar a blitz.');return;}
 checkpointActive=!checkpointActive;
 document.getElementById('checkpointBtn').textContent=checkpointActive?'BLITZ ON':'BLITZ';
 say(checkpointActive?'BLITZ ATIVA: aproxime-se do ponto de fiscalização e pare.':'Blitz desativada.');
};
document.getElementById('mapBtn').onclick=()=>{const m=document.getElementById('miniMap');if(m){m.classList.toggle('mapVisible');drawMiniMap();say(m.classList.contains('mapVisible')?'Minimapa aberto.':'Minimapa fechado.');}};

// Compact minimap for navigation. It draws only nearby road geometry and the player's location.
function drawMiniMap(){
 const canvas=document.getElementById('miniMap');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=.105;ctx.clearRect(0,0,w,h);
 ctx.fillStyle='rgba(4,13,22,.9)';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#718493';ctx.lineWidth=3;
 for(const x of [-1120,-260,-190,-120,-50,0,50,120,190,260,1120]){const px=cx+(x-(playerMode==='foot'?playerCharacter.position.x:bike.position.x))*scale;ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,h);ctx.stroke();}
 for(const z of [-1120,-300,-210,-120,0,120,240,330,1120]){const pz=cy+(z-(playerMode==='foot'?playerCharacter.position.z:bike.position.z))*scale;ctx.beginPath();ctx.moveTo(0,pz);ctx.lineTo(w,pz);ctx.stroke();}
 // Malha própria do distrito da comunidade: becos e ruas aparecem quando o jogador se aproxima.
 const favelaX=1510,favelaZ=-520,playerPos=playerMode==='foot'?playerCharacter.position:bike.position;
 ctx.strokeStyle='rgba(222,190,145,.78)';ctx.lineWidth=1.7;
 for(let col=0;col<=7;col++){const x=favelaX-147+col*42;const px=cx+(x-playerPos.x)*scale;ctx.beginPath();ctx.moveTo(px,cy+(-688-playerPos.z)*scale);ctx.lineTo(px,cy+(-352-playerPos.z)*scale);ctx.stroke();}
 for(let row=0;row<=8;row++){const z=favelaZ-168+row*42;const pz=cy+(z-playerPos.z)*scale;ctx.beginPath();ctx.moveTo(cx+(1363-playerPos.x)*scale,pz);ctx.lineTo(cx+(1657-playerPos.x)*scale,pz);ctx.stroke();}
 const fx=cx+(favelaX-playerPos.x)*scale,fz=cy+(favelaZ-playerPos.z)*scale;
 if(fx>-8&&fx<w+8&&fz>-8&&fz<h+8){ctx.fillStyle='#ffc66d';ctx.font='bold 10px sans-serif';ctx.fillText('COMUNIDADE',fx-31,fz-8);}
 ctx.fillStyle='#28c9ff';ctx.beginPath();ctx.arc(cx,cy,5,0,Math.PI*2);ctx.fill();
 const navTarget=missionTarget||raceTarget||(eventMarker?eventMarker.position:null);if(navTarget){const p=playerMode==='foot'?playerCharacter.position:bike.position;const tx=navTarget.x??navTarget.position?.x,tz=navTarget.z??navTarget.position?.z;ctx.fillStyle=missionTarget?'#31d6ff':raceTarget?'#ffd43b':'#ff9f43';ctx.beginPath();ctx.arc(cx+(tx-p.x)*scale,cy+(tz-p.z)*scale,5,0,Math.PI*2);ctx.fill();}
 ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.strokeRect(1,1,w-2,h-2);
}

function toggleVehicleMode(){
 if(transition)return;
 if(playerMode==='bike'){
  if(speed>1.2){say('Pare a moto antes de descer.');return;}
  playerMode='foot';speed=0;bike.userData.rider.group.visible=false;playerCharacter.visible=true;
  const side=new THREE.Vector3(1.35,0,.2).applyAxisAngle(new THREE.Vector3(0,1,0),bike.rotation.y);
  playerCharacter.position.set(bike.position.x+side.x,0,bike.position.z+side.z);playerCharacter.rotation.y=bike.rotation.y;
  playerCharacter.userData.anim='mount';transition={kind:'dismount',time:0,duration:.65};say('Você desceu da moto. WASD ou os controles direcionais para caminhar.');
 }else{
  const d=playerCharacter.position.distanceTo(bike.position);
  if(d>4.2){say('Chegue mais perto da sua moto para subir.');return;}
  playerMode='mounting';playerCharacter.userData.anim='mount';transition={kind:'mount',time:0,duration:.85};say('Subindo na moto...');
 }
 updateModeUI();
}
let insideStarterHouse=false;
function interactNearby(){
 if(playerMode!=='foot'){say('Desça da moto para interagir com pessoas.');return;}
 if(interactCooldown>0)return;
 if(insideStarterHouse){playerCharacter.position.set(174,0,-245);insideStarterHouse=false;say('Você saiu da Casa Inicial.');interactCooldown=1;return;}
 if(Math.hypot(playerCharacter.position.x-174,playerCharacter.position.z+245)<5){playerCharacter.position.set(900,0,900);insideStarterHouse=true;playerCharacter.rotation.y=Math.PI;say('Você entrou na Casa Inicial. Explore a sala, cozinha e quarto. Pressione F perto da saída para sair.');interactCooldown=1;return;}
 let nearest=null,dist=3.2;for(const p of pedestrians){const d=playerCharacter.position.distanceTo(p.position);if(d<dist){dist=d;nearest=p;}}
 if(nearest){nearest.userData.talkTime=3.2;nearest.userData.phase=0;nearest.userData.greeted=(nearest.userData.greeted||0)+1;nearest.rotation.y=Math.atan2(playerCharacter.position.x-nearest.position.x,nearest.position.z-playerCharacter.position.z);say(nearest.userData.greeted%3===0?'Morador: Bom passeio!':'Você cumprimentou um morador.');}
 else say('Não há ninguém perto para conversar.');interactCooldown=1.2;
}
function updateModeUI(){const foot=playerMode==='foot';const b=document.getElementById('modeBtn');if(b)b.textContent=foot?'SUBIR NA MOTO':'DESCER';document.getElementById('hint').textContent=foot?'WASD • SHIFT: CORRER • ESPAÇO: PULAR • E: SUBIR':'WASD / SETAS • X: GRAU • E: DESCER';document.getElementById('gearBox').style.display=foot?'none':'block';document.getElementById('shiftControls').style.display=foot?'none':'flex';document.getElementById('gas').textContent=foot?'FRENTE':'ACELERAR';document.getElementById('brake').textContent=foot?'TRÁS':'FREIO';}

// Account session: the server authenticates users; the browser never decides admin privileges.
let authToken=localStorage.getItem('mrlAuthToken')||'';let authUser=null;
let cloudSaveReady=false,cloudSaveTimer=null,cloudSaveBusy=false;
async function cloudRequest(method,body){
 const headers={'Content-Type':'application/json'};if(authToken)headers.Authorization='Bearer '+authToken;
 const response=await fetch(apiBase()+'/api/save',{method,headers,...(body?{body:JSON.stringify(body)}:{})});
 const data=await response.json().catch(()=>({error:'Resposta inválida do servidor.'}));
 if(!response.ok)throw new Error(data.error||'Falha ao sincronizar progresso.');
 return data;
}
function queueCloudSave(){
 if(!authToken||!cloudSaveReady)return;
 clearTimeout(cloudSaveTimer);
 cloudSaveTimer=setTimeout(async()=>{
  if(cloudSaveBusy)return;
  cloudSaveBusy=true;
  try{save.updatedAt=Date.now();await cloudRequest('POST',{save});}
  catch(err){console.warn('Sincronização em nuvem indisponível:',err.message);}
  finally{cloudSaveBusy=false;}
 },1200);
}
async function loadCloudSave(){
 if(!authToken)return;
 cloudSaveReady=false;
 let pushLocal=false;
 try{
  const data=await cloudRequest('GET');
  if(data.save&&typeof data.save==='object'&&Number(data.save.updatedAt||0)>Number(save.updatedAt||0)){
   Object.assign(save,data.save);
   owned.clear();for(const name of (Array.isArray(save.owned)?save.owned:[]))owned.add(name);
   propertyOwned.clear();for(const id of (Array.isArray(save.properties)?save.properties:[]))propertyOwned.add(id);
   if(save.position&&Number.isFinite(save.position.x)&&Number.isFinite(save.position.z)){
    bike.position.set(THREE.MathUtils.clamp(save.position.x,-2450,2450),0,THREE.MathUtils.clamp(save.position.z,-2450,2450));
    if(Number.isFinite(save.position.rotation))bike.rotation.y=save.position.rotation;
   }
   const vehicle=vehicleCatalog.find(v=>v.name===save.vehicle)||vehicleCatalog.find(v=>v.name==='Street 160');
   if(vehicle)swapVehicle(vehicle.name);
   outfitIndex=Number(save.jacket||0);applyRiderStyle();
   localStorage.setItem(SAVE_KEY,JSON.stringify(save));
   renderVehicleList();renderProperties();refreshCareer();
   say('Progresso da sua conta carregado.');
  }else if(!data.save){
   save.updatedAt=Date.now();await cloudRequest('POST',{save});
  }else pushLocal=true;
 }catch(err){console.warn('Não foi possível carregar o progresso na nuvem:',err.message);}
 cloudSaveReady=true;
 if(pushLocal)queueCloudSave();
}

function apiBase(){return window.location.origin}
function setAuthMessage(t){document.getElementById('authStatus').textContent=t}
document.getElementById('offlinePlayBtn')?.addEventListener('click',()=>{authToken='';authUser=null;localStorage.removeItem('mrlAuthToken');cloudSaveReady=false;if(ws){ws.close();ws=null;}document.getElementById('signedInAs').textContent='MODO OFFLINE • PROGRESSO SALVO NESTE CELULAR';showScreen('mainMenu');});
function applySignedIn(user){authUser=user;document.getElementById('signedInAs').textContent='Conectado: '+user.name+' · '+user.email+' · '+(user.role==='admin'?'ADMINISTRADOR':'JOGADOR');document.getElementById('authScreen').classList.add('hidden');showScreen('mainMenu')}
async function authRequest(path,body){const headers={'Content-Type':'application/json'};if(authToken)headers.Authorization='Bearer '+authToken;const r=await fetch(apiBase()+path,{method:'POST',headers,body:JSON.stringify(body)});const data=await r.json().catch(()=>({error:'Resposta inválida do servidor.'}));if(!r.ok)throw new Error(data.error||'Falha de autenticação.');return data}
async function loginOrRegister(mode){const email=document.getElementById('authEmail').value.trim();const password=document.getElementById('authPassword').value;const name=document.getElementById('authName').value.trim();if(mode==='register'&&name.length<3){setAuthMessage('Escolha um nick com pelo menos 3 caracteres.');return}if(!email||!password){setAuthMessage('Preencha e-mail e senha.');return}setAuthMessage('Conectando ao servidor...');try{const data=await authRequest(mode==='register'?'/api/register':'/api/login',{email,password,name});authToken=data.token;authUser=data.user;localStorage.setItem('mrlAuthToken',authToken);const base=apiBase();if(base){const wsUrl=base.replace(/^https:/,'wss:').replace(/^http:/,'ws:');document.getElementById('serverUrl').value=wsUrl;document.getElementById('serverUrl2').value=wsUrl;}setAuthMessage('Conta conectada.');await loadCloudSave();applySignedIn(authUser)}catch(e){setAuthMessage(e.message)}}
window.addEventListener('mvr-authenticated',async event=>{
 const detail=event.detail||{};if(!detail.token||!detail.user)return;
 authToken=detail.token;authUser=detail.user;
 try{await loadCloudSave();}catch(error){console.warn('Falha ao carregar save após login:',error);}
 applySignedIn(authUser);
});
document.getElementById('logoutBtn')?.addEventListener('click',()=>{cloudSaveReady=false;clearTimeout(cloudSaveTimer);authToken='';authUser=null;localStorage.removeItem('mrlAuthToken');if(ws){ws.close();ws=null}showScreen('authScreen');setAuthMessage('Você saiu da conta.')});
(async()=>{
 showScreen('authScreen');
 if(!authToken)return;
 try{
  const response=await fetch(apiBase()+'/api/me',{headers:{Authorization:'Bearer '+authToken}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.user)throw new Error(data.error||'Sessão inválida.');
  authUser=data.user;
  await loadCloudSave();
  applySignedIn(authUser);
 }catch(error){
  authToken='';authUser=null;localStorage.removeItem('mrlAuthToken');
  showScreen('authScreen');setAuthMessage('Entre novamente para continuar.');
 }
})();
refreshCareer();renderVehicleList();renderProperties();
const initialVehicle=vehicleCatalog.find(v=>v.name===(save.vehicle||'Street 160'))||vehicleCatalog.find(v=>v.name==='Street 160');
if(initialVehicle){
 save.vehicle=initialVehicle.name;
 if(save.position&&Number.isFinite(save.position.x)&&Number.isFinite(save.position.z)){
  bike.position.set(THREE.MathUtils.clamp(save.position.x,-2450,2450),0,THREE.MathUtils.clamp(save.position.z,-2450,2450));
  if(Number.isFinite(save.position.rotation))bike.rotation.y=save.position.rotation;
 }
 swapVehicle(initialVehicle.name);
}
if(Number.isInteger(save.worldTime))worldTimeMode=THREE.MathUtils.clamp(save.worldTime,0,2);
if(save.weather==='rain'){weatherMode='rain';rainPoints.visible=true;document.getElementById('weatherBtn').textContent='CHUVA ON';}
document.getElementById('timeBtn').textContent=['DIA','PÔR DO SOL','NOITE'][worldTimeMode];
applyRiderStyle();{const skins=[0xb98261,0x8e5b3f,0xdeb18a,0x70452f],hairColors=[0x211b18,0x49301f,0x171717,0x765338];playerCharacter.userData.skin.color.setHex(skins[(save.skin||0)%4]);playerCharacter.userData.hair.color.setHex(hairColors[(save.hair||0)%4]);}document.getElementById('transmissionBtn').textContent=save.gearMode;document.getElementById('hud').classList.toggle('compact',!!save.compactHud);if(typeof policeCar!=='undefined'){policeCar.visible=save.policeEnabled!==false;blitzScene.visible=save.policeEnabled!==false;const pt=document.getElementById('policeToggle');if(pt)pt.textContent=save.policeEnabled===false?'DESATIVADO':'ATIVADO';}document.getElementById('editHud').textContent=save.compactHud?'HUD NORMAL':'EDITAR HUD';updateVehicleUI();updateModeUI();if(save.vehicle&&save.vehicle!=='Street 160'&&owned.has(save.vehicle))swapVehicle(save.vehicle);
let autosaveElapsed=0,gpsTick=0;
function updateGpsDisplay(){
 const el=document.getElementById('gpsNav');if(!el)return;
 const target=missionTarget||raceTarget||(eventMarker?eventMarker.position:null);
 if(!target){el.textContent='GPS • Sem destino ativo';el.classList.remove('gpsActive');return;}
 const p=playerMode==='foot'?playerCharacter.position:bike.position;
 const tx=target.x??target.position?.x,tz=target.z??target.position?.z;
 const dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz);
 const bearing=(Math.atan2(dx,-dz)*180/Math.PI+360)%360;
 const names=['N','NE','L','SE','S','SO','O','NO'];
 const direction=names[Math.round(bearing/45)%8];
 const type=missionTarget?'ENTREGA':raceTarget?'CORRIDA':'EVENTO';
 el.textContent='GPS • '+type+' • '+Math.round(dist)+' m • '+direction;
 el.classList.add('gpsActive');
}
function update(dt,now){
 updateEngineAudio();
 updateEnvironment(dt);
 if(!playing)return;
 npcMotorcycles.forEach((npc,i)=>{if(npc.userData.npcCruise&&!npc.userData.stolen){npc.userData.npcPhase+=dt*npc.userData.npcSpeed;npc.position.z=npc.userData.npcBaseZ+Math.sin(npc.userData.npcPhase)*7;npc.rotation.y=Math.sin(npc.userData.npcPhase*.5)*.08+(i%2?Math.PI:0);}});
 autosaveElapsed+=dt;
 if(autosaveElapsed>=5){autosaveElapsed=0;persist();}
 if(gpsTick++%12===0)updateGpsDisplay();
 interactCooldown=Math.max(0,interactCooldown-dt);
 const gas=keys['w']||keys['arrowup']||touch.gas,brake=keys['s']||keys['arrowdown']||touch.brake;
 const left=keys['a']||keys['arrowleft']||touch.left,right=keys['d']||keys['arrowright']||touch.right;
 if(transition){transition.time+=dt;if(transition.kind==='mount'){
   const t=Math.min(1,transition.time/transition.duration);const seat=bike.position.clone().add(new THREE.Vector3(0,0,0));playerCharacter.position.lerp(seat,t);playerCharacter.rotation.y=bike.rotation.y;
  }
  if(transition.time>=transition.duration){if(transition.kind==='mount'){playerMode='bike';playerCharacter.visible=false;bike.userData.rider.group.visible=true;}else{playerCharacter.userData.anim='idle';}transition=null;updateModeUI();}
 }
 if(playerMode==='foot'||playerMode==='mounting'){
  const chState=playerCharacter.userData;chState.fallTime=Math.max(0,(chState.fallTime||0)-dt);const fallen=chState.fallTime>0;const moving=!fallen&&(gas||brake||left||right);const sprint=keys['shift']||touch.sprint;const crouch=keys['c']||touch.crouch;
  const inputZ=(gas?1:0)-(brake?1:0),inputX=(right?1:0)-(left?1:0);
  const len=Math.hypot(inputX,inputZ)||1,dx=inputX/len,dz=-inputZ/len;
  const targetSpeed=moving?(sprint?7.2:4.1):0;footSpeed=THREE.MathUtils.damp(footSpeed,targetSpeed,8,dt);
  if(playerMode==='foot'&&!transition&&!fallen){if(moving){playerCharacter.rotation.y=Math.atan2(-dx,-dz);playerCharacter.position.x+=dx*footSpeed*dt;playerCharacter.position.z+=dz*footSpeed*dt;}}
  if(keys[' ']&&playerCharacter.userData.jumpY<=0&&playerMode==='foot'){jumpVelocity=5.2;playerCharacter.userData.anim='jump';keys[' ']=false;}
  if(playerMode==='foot'){
   playerCharacter.userData.jumpY=Math.max(0,playerCharacter.userData.jumpY+jumpVelocity*dt);if(playerCharacter.userData.jumpY>0)jumpVelocity-=13*dt;else jumpVelocity=0;
   playerCharacter.position.y=fallen?-.42:playerCharacter.userData.jumpY;if(fallen){playerCharacter.rotation.z=THREE.MathUtils.damp(playerCharacter.rotation.z,1.25,.18,dt);}else playerCharacter.rotation.z=THREE.MathUtils.damp(playerCharacter.rotation.z,0,.2,dt);
   if(insideStarterHouse){playerCharacter.position.x=THREE.MathUtils.clamp(playerCharacter.position.x,891,909);playerCharacter.position.z=THREE.MathUtils.clamp(playerCharacter.position.z,892,908);}else{for(const c of buildingColliders){if(Math.abs(playerCharacter.position.x-c.x)<c.w/2+.45&&Math.abs(playerCharacter.position.z-c.z)<c.d/2+.45){playerCharacter.position.x-=dx*footSpeed*dt*1.4;playerCharacter.position.z-=dz*footSpeed*dt*1.4;}}}for(const ped of pedestrians){const d=playerCharacter.position.distanceTo(ped.position);if(d<.62){const away=playerCharacter.position.clone().sub(ped.position).normalize();playerCharacter.position.addScaledVector(away,(.62-d)*.5);}}if(!fallen){for(const t of traffic){if(Math.abs(playerCharacter.position.x-t.obj.position.x)<1.25&&Math.abs(playerCharacter.position.z-t.obj.position.z)<1.9){playerCharacter.userData.fallTime=1.35;footSpeed=0;jumpVelocity=0;playerCharacter.userData.jumpY=0;say('Você caiu após uma colisão. Aguarde para levantar.');break;}}}
   const ch=playerCharacter.userData;ch.phase+=dt*(sprint?12:8);ch.anim=fallen?'fall':ch.jumpY>0?'jump':crouch?'crouch':moving?(sprint?'run':'walk'):'idle';
   const swing=fallen?0:(moving?Math.sin(ch.phase)*(sprint?.82:.52):0);
   playerCharacter.scale.y=THREE.MathUtils.damp(playerCharacter.scale.y,crouch?.82:1,10,dt);
   ch.torso.position.y=1.25+(moving?Math.abs(Math.sin(ch.phase*2))*(sprint?.045:.022):Math.sin(now/650)*.012)+(ch.jumpY>0?.025:0);
   ch.head.rotation.x=THREE.MathUtils.damp(ch.head.rotation.x,fallen?.25:(ch.jumpY>0?-.08:0),5,dt);
   for(const part of ch.limbs){if(part.kind==='leg'){part.joint.rotation.x=crouch?-.72:swing*(part.side===1?1:-1);part.knee.rotation.x=crouch?1.05:Math.max(0,-swing)*.72;}else{part.joint.rotation.x=crouch?-.42:(moving?-swing*(part.side===1?1:-1)*.68:Math.sin(now/720+part.side)*.035);part.joint.rotation.z=part.side*(moving?.055:0);part.elbow.rotation.x=crouch?-.35:(moving?-.16:Math.sin(now/900+part.side)*.025);}}
   ch.head.rotation.y=THREE.MathUtils.damp(ch.head.rotation.y,0,5,dt);
  }
  speed=0;steer=0;updateVehicleUI();
 }else{
  if(save.gearMode==='AUTO'){if(gas&&speed*3.6>gearMax[gear]-5)gear=Math.min(6,gear+1);if(speed*3.6<gearMax[Math.max(gear-1,1)]-12&&gear>1)gear--;}
  const gearLimit=gearMax[gear];const enginePower=(save.engine>=2?23:18)*(clutchHeld?.15:1);speed=THREE.MathUtils.clamp(speed+(gas&&save.fuel>0?enginePower+save.upgrade*3:0)-(brake?34:0)-(!gas?4:0),0,Math.min(bike.userData.max||48,gearLimit/3.6));if(gas&&speed>0&&save.fuel>0)save.fuel=Math.max(0,save.fuel-dt*.035);rpm=clutchHeld?4500:Math.min(9500,1100+speed*105/Math.max(1,gear)+(gas?900:0));if(keys['q']){shift(-1);keys['q']=false}updateVehicleUI();
  steer=THREE.MathUtils.damp(steer,(left?1:0)-(right?1:0),5,dt);
  const suspensionTarget=(brake?-.045:(gas?.025:0))+Math.sin(now/115)*.008;
  bike.position.y=THREE.MathUtils.damp(bike.position.y,suspensionTarget,brake?13:8,dt);
  const rider=bike.userData.rider;if(rider){const lean=-steer*.32;rider.group.rotation.z=THREE.MathUtils.damp(rider.group.rotation.z,lean,.12,dt);rider.head.rotation.z=THREE.MathUtils.damp(rider.head.rotation.z,-lean*.25,.1,dt);for(const part of rider.limbs){if(part.shoulder){part.shoulder.rotation.x=-.08+Math.sin(now/260)*.018;part.shoulder.rotation.z=part.side*-.04-steer*.08;part.elbow.rotation.x=.05+Math.sin(now/300)*.02}else if(part.hip){part.hip.rotation.x=Math.sin(now/260)*.025;part.knee.rotation.x=Math.sin(now/260)*.035}}}
  bike.rotation.y+=steer*dt*(.4+speed*.018);bike.rotation.z=THREE.MathUtils.damp(bike.rotation.z,-steer*.25,.1,dt);
  const wheelieActive=(keys['x']||touch.wheelie)&&speed>4&&bike.userData.type!=='car';bike.rotation.x=THREE.MathUtils.damp(bike.rotation.x,wheelieActive?.24:0,5,dt);if(bike.userData.wheels)for(const wheel of bike.userData.wheels)wheel.rotation.x+=speed*dt/.43;bike.position.x-=Math.sin(bike.rotation.y)*speed*dt;bike.position.z-=Math.cos(bike.rotation.y)*speed*dt;
  bike.position.x=THREE.MathUtils.clamp(bike.position.x,-2450,2450);bike.position.z=THREE.MathUtils.clamp(bike.position.z,-2450,2450);
  for(const c of buildingColliders){if(Math.abs(bike.position.x-c.x)<c.w/2+1.2&&Math.abs(bike.position.z-c.z)<c.d/2+1.5){bike.position.x-=Math.sin(bike.rotation.y)*speed*dt*1.8;bike.position.z-=Math.cos(bike.rotation.y)*speed*dt*1.8;speed*=.35;}}
  for(const t of traffic){if(Math.abs(bike.position.x-t.obj.position.x)<(bike.userData.type==='car'?2.4:1.8)&&Math.abs(bike.position.z-t.obj.position.z)<2.8){speed*=.25;save.heat=Math.min(5,save.heat+1);say('Colisão! Você perdeu velocidade.');}}
 }
 if(missionTarget){missionTimer-=dt;missionTarget.marker.rotation.y+=dt;if((playerMode==='foot'?playerCharacter.position:bike.position).distanceTo(missionTarget)<9){scene.remove(missionTarget.marker);missionTarget=null;save.money+=180;save.rep+=1;save.jobs+=1;persist();say('ENTREGA CONCLUÍDA! +R$ 180');}else if(missionTimer<=0){scene.remove(missionTarget.marker);missionTarget=null;say('Entrega expirou. Tente outra missão.');}}
 if(raceTarget){raceTimer-=dt;raceTarget.marker.rotation.z+=dt*1.5;if((playerMode==='foot'?playerCharacter.position:bike.position).distanceTo(raceTarget)<10){scene.remove(raceTarget.marker);raceTarget=null;save.money+=250;save.rep+=2;save.jobs++;persist();say('CORRIDA CONCLUÍDA! +R$ 250')}else if(raceTimer<=0){scene.remove(raceTarget.marker);raceTarget=null;say('Tempo da corrida encerrado.')}}
 if(save.fuel<=0&&gas){speed=Math.max(0,speed-10*dt);say('Sem combustível! Procure um posto.')}
 if(save.policeEnabled){
  const focusPos=playerMode==='foot'?playerCharacter.position:bike.position;
  policeCooldown=Math.max(0,policeCooldown-dt);
  const policeDistance=policeCar.position.distanceTo(focusPos);
  const nearPolice=policeDistance<105;
  const inCommunity=Math.abs(focusPos.x-1510)<190&&Math.abs(focusPos.z+520)<190;
  if(!policeChasing&&(nearPolice||inCommunity)&&speed>18&&policeCooldown<=0){
   if(inCommunity&&!nearPolice)policeCar.position.set(1325,0,-520);
   policeChasing=true;policeCooldown=14;save.heat=Math.min(5,save.heat+1);
   say(inCommunity?'VIATURA: chamado recebido na comunidade. Perseguição fictícia iniciada.':'VIATURA: excesso de velocidade! A polícia iniciou uma perseguição fictícia.');
  }
  if(checkpointActive&&Math.abs(focusPos.z+90)<16&&Math.abs(focusPos.x)<8&&speed>14&&!policeChasing){
   policeChasing=true;policeCooldown=14;save.heat=Math.min(5,save.heat+1);say('BLITZ: você passou em alta velocidade. Viatura iniciou a perseguição!');
  }
  if(policeChasing){
   const behind=new THREE.Vector3(focusPos.x-Math.sin(focusPos===bike.position?bike.rotation.y:playerCharacter.rotation.y)*10,0,focusPos.z-Math.cos(focusPos===bike.position?bike.rotation.y:playerCharacter.rotation.y)*10);
   policeCar.position.lerp(behind,Math.min(1,dt*.8));
   const dx=focusPos.x-policeCar.position.x,dz=focusPos.z-policeCar.position.z;
   policeCar.rotation.y=Math.atan2(dx,dz);
   policeCar.userData.siren.forEach((lamp,i)=>{lamp.visible=Math.floor(now/180)%2===i});
   if(policeDistance<5){policeChasing=false;policeCar.position.copy(policeCar.userData.basePosition);say('A viatura alcançou você. Perseguição encerrada.');}
   else if(save.heat===0&&policeCooldown<=0){policeChasing=false;policeCar.position.copy(policeCar.userData.basePosition);say('Você despistou a viatura.');}
  }else{
   policeCar.position.lerp(policeCar.userData.basePosition,Math.min(1,dt*.45));
   policeCar.userData.siren.forEach(l=>l.visible=false);
  }
 }
 if(checkpointActive&&Math.abs((playerMode==='foot'?playerCharacter.position.z:bike.position.z)+90)<5&&Math.abs(playerMode==='foot'?playerCharacter.position.x:bike.position.x)<5&&speed<2.8){
  checkpointActive=false;document.getElementById('checkpointBtn').textContent='BLITZ';save.rep+=1;persist();say('Fiscalização concluída. Você parou na blitz.');
 }
 if(save.heat>0&&Math.random()<dt*.025){save.heat--;persist();}
 pedestrians.forEach(p=>{const u=p.userData;u.talkTime=Math.max(0,(u.talkTime||0)-dt);if(u.talkTime>0){u.phase+=dt*2;p.rotation.y=THREE.MathUtils.damp(p.rotation.y,Math.atan2((playerMode==='foot'?playerCharacter.position.x:bike.position.x)-p.position.x,(playerMode==='foot'?playerCharacter.position.z:bike.position.z)-p.position.z),3,dt);u.walkLimbs.forEach((limb,i)=>{limb.rotation.x=i%2===0?-.12:0});if(u.walkLimbs[0])u.walkLimbs[0].rotation.z=Math.sin(now/90)*.55;}else{if(u.walkLimbs[0])u.walkLimbs[0].rotation.z=0;u.phase+=dt*u.walkSpeed*5;p.position.z+=dt*u.walkSpeed*(u.communityRoute?(u.routeDirection||1):1);if(u.communityRoute){if(u.routeDirection>0&&p.position.z>-340)p.position.z=-700;if(u.routeDirection<0&&p.position.z<-700)p.position.z=-340;}else if(p.position.z>410)p.position.z=-390;const swing=Math.sin(u.phase)*.52;u.walkLimbs.forEach((limb,i)=>{const arm=i<2;limb.rotation.x=(arm?-1:1)*(i%2===0?1:-1)*swing*(arm?.72:1);if(arm)limb.rotation.z=(i===0?1:-1)*.035;});p.position.y=.035+Math.abs(Math.sin(u.phase*2))*.035;}});
 Object.values(others).forEach(o=>{if(o.target){o.bike.position.lerp(o.target,.22);o.avatar.position.lerp(o.target,.22);o.bike.rotation.y=THREE.MathUtils.damp(o.bike.rotation.y,o.rot,.2,dt);o.avatar.rotation.y=THREE.MathUtils.damp(o.avatar.rotation.y,o.rot,.2,dt);}const r=o.bike?.userData.rider;if(r){r.group.rotation.z=THREE.MathUtils.damp(r.group.rotation.z,0,.1,dt);for(const part of r.limbs){if(part.shoulder)part.shoulder.rotation.x=-.08+Math.sin(now/270)*.015;if(part.hip)part.hip.rotation.x=Math.sin(now/270)*.02}}if(o.avatar?.visible){const u=o.avatar.userData;u.phase+=dt*7;for(const part of u.limbs){if(part.kind==='leg')part.joint.rotation.x=Math.sin(u.phase)*(part.side===1?1:-1)*.35;}}});
 traffic.forEach(t=>{t.obj.position.z+=t.speed*dt*t.dir;if(t.obj.position.z>430)t.obj.position.z=-430;if(t.obj.position.z< -430)t.obj.position.z=430;for(const wheel of t.obj.userData.wheels||[])wheel.rotation.x+=t.speed*dt/.38;t.obj.rotation.y=t.dir>0?Math.PI:0;});
 const focus=playerMode==='foot'?playerCharacter:bike;const follow=playerMode==='foot'?new THREE.Vector3(0,3.6,6.5):[new THREE.Vector3(0,5,10),new THREE.Vector3(0,2.2,4.5),new THREE.Vector3(0,3.5,7)][camMode];
 const offset=follow.clone().applyAxisAngle(new THREE.Vector3(0,1,0),focus.rotation.y);
 const target=focus.position.clone().add(offset);camera.position.lerp(target,.12);camera.lookAt(focus.position.x,focus.position.y+(playerMode==='foot'?1.15:1.2),focus.position.z-(playerMode==='foot'?0:1));
 document.querySelector('#speed').innerHTML=playerMode==='foot'?'A PÉ <small>'+Math.round(footSpeed*3.6)+' KM/H</small>':Math.round(speed*3.6)+' <small>KM/H</small>';
 if(document.getElementById('miniMap')){environmentTick++;if(environmentTick%6===0)drawMiniMap();}
 if(ws&&ws.readyState===1&&now-lastNetSend>100){lastNetSend=now;ws.send(JSON.stringify({type:'move',x:focus.position.x,z:focus.position.z,rot:focus.rotation.y,mode:playerMode==='foot'?'foot':'bike'}));}
}
let prev=performance.now();let firstFrameReady=false;function loop(now){requestAnimationFrame(loop);let dt=Math.min((now-prev)/1000,.04);prev=now;update(dt,now);renderer.render(scene,camera);if(!firstFrameReady){firstFrameReady=true;window.__mvrGameReady=true;}}requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
