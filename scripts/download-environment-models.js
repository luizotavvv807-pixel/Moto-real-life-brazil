'use strict';
// Retry-safe import: workflow rebases before pushing downloaded binaries.\n// Extended asset pack: realistic buildings, trees, humans and street lamps.
const fs=require('fs');
const path=require('path');
const ASSETS=[
 {name:'realistic-city-building',url:'https://mint.gg/free-3d-models/download/realistic-city-building.glb',max:5_000_000},
 {name:'realistic-house',url:'https://mint.gg/free-3d-models/download/realistic-house.glb',max:5_000_000},
 {name:'red-brick-house',url:'https://mint.gg/free-3d-models/download/red-brick-house.glb',max:5_000_000},
 {name:'realistic-green-tree',url:'https://mint.gg/free-3d-models/download/realistic-green-tree.glb',max:5_000_000},
 {name:'coconut-palm-tree',url:'https://mint.gg/free-3d-models/download/coconut-palm-tree.glb',max:5_000_000},
 {name:'realistic-human',url:'https://mint.gg/free-3d-models/download/realistic-human.glb',max:5_000_000},
 {name:'double-arm-street-lamp',url:'https://mint.gg/free-3d-models/download/double-arm-street-lamp.glb',max:5_000_000}
];
async function main(){
 const dir=path.join(__dirname,'../client/models');
 fs.mkdirSync(dir,{recursive:true});
 for(const asset of ASSETS){
  const response=await fetch(asset.url,{headers:{'User-Agent':'MotoVidaRealBrasil/1.0'}});
  if(!response.ok)throw new Error(asset.name+' download failed: HTTP '+response.status);
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length<1000||data.length>asset.max||data.toString('ascii',0,4)!=='glTF')
   throw new Error(asset.name+' is not a valid GLB ('+data.length+' bytes)');
  fs.writeFileSync(path.join(dir,asset.name+'.glb'),data);
  console.log('Imported',asset.name,(data.length/1024/1024).toFixed(2)+' MB');
 }
 fs.writeFileSync(path.join(dir,'ENVIRONMENT-ASSETS-LICENSE.md'),
  '# Environment GLB assets\n\nThese three GLB models are from Mint and are released under CC0 1.0 Universal.\n\n- realistic-city-building.glb — https://mint.gg/free-3d-models/realistic-city-building\n- realistic-house.glb — https://mint.gg/free-3d-models/realistic-house\n- red-brick-house.glb — https://mint.gg/free-3d-models/red-brick-house\n\nMeshes and embedded textures are included in each GLB.\n');
}
main().catch(error=>{console.error(error);process.exit(1)});
