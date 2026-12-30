'use strict';
const fs=require('fs');
const path=require('path');
const CATALOG_URL='https://mint.gg/free-3d-models/catalog.json';
const SLUGS=[
  "red-commuter-motorcycle",
  "orange-dirt-bike",
  "naked-street-motorcycle",
  "blue-sport-bike-motorcycle",
  "black-cruiser-motorcycle",
  "red-sport-bike-motorcycle",
  "green-motocross-bike",
  "blue-street-motorbike",
  "touring-motorcycle",
  "cafe-racer-motorcycle",
  "modern-commuter-scooter",
  "adventure-touring-motorcycle",
  "sport-motorcycle",
  "cyberpunk-motorcycle",
  "mint-green-retro-scooter",
  "black-moped",
  "scrambler-motorcycle",
  "bobber-motorcycle",
  "vintage-classic-motorcycle",
  "blue-hatchback-car",
  "silver-sedan-car",
  "blue-pickup-truck",
  "jdm-tuner-sports-car",
  "1960s-fastback-coupe"
];
function collectArrays(value,out=[]){
 if(Array.isArray(value)){if(value.some(x=>x&&typeof x==='object'&&typeof x.slug==='string'))out.push(value);for(const x of value)collectArrays(x,out);}
 else if(value&&typeof value==='object')for(const x of Object.values(value))collectArrays(x,out);
 return out;
}
async function main(){
 const response=await fetch(CATALOG_URL,{headers:{'User-Agent':'MotoVidaRealBrasil/1.0','Accept':'application/json'}});
 if(!response.ok)throw new Error('Mint catalog HTTP '+response.status);
 const catalog=await response.json();
 const arrays=collectArrays(catalog);
 const models=arrays.sort((a,b)=>b.length-a.length)[0]||[];
 if(!models.length)throw new Error('Formato do catalog.json não reconhecido: '+Object.keys(catalog||{}).join(','));
 const bySlug=new Map(models.map(m=>[m.slug,m]));
 const dir=path.join(__dirname,'../client/models');fs.mkdirSync(dir,{recursive:true});
 let total=0;
 for(const slug of SLUGS){
  const item=bySlug.get(slug);
  if(!item)throw new Error('Modelo não encontrado no catálogo Mint: '+slug);
  let url=item.downloadUrl||item.download_url||item.glbUrl||item.glb_url;
  if(!url)throw new Error('downloadUrl ausente no catálogo para '+slug);
  if(url.startsWith('/'))url='https://mint.gg'+url;
  const file=path.join(dir,slug+'.glb');
  const r=await fetch(url,{headers:{'User-Agent':'MotoVidaRealBrasil/1.0'}});
  if(!r.ok)throw new Error('Download '+slug+' falhou: HTTP '+r.status+' '+url);
  const data=Buffer.from(await r.arrayBuffer());
  if(data.length<20||data.length>15000000||data.toString('ascii',0,4)!=='glTF')throw new Error('GLB inválido para '+slug+' ('+data.length+' bytes)');
  fs.writeFileSync(file,data);total+=data.length;
  console.log('OK',slug,(data.length/1024/1024).toFixed(2)+' MB');
 }
 console.log('Concluído:',SLUGS.length,'modelos,',(total/1024/1024).toFixed(1)+' MB');
}
main().catch(e=>{console.error(e);process.exit(1)});
