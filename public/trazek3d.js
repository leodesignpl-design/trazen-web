import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const SKIN_TINT={podstawowy:0xffffff,zolty:0xffe45e,niebieski:0x9fd4ff,czerwony:0xff9a9a,'bohater-trazen':0xffb3c1,'nocny-bohater':0x777788};
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
const cache={};
function loadModel(character){
 const key=character==='dziewczyna'?'girl':'boy';
 if(!cache[key])cache[key]=new Promise((resolve,reject)=>loader.load(`/models/trazek-${key}.glb`,g=>resolve(g.scene),undefined,reject));
 return cache[key];
}
function makeBike(){
 const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x222222,roughness:.5});
 for(const x of[-.28,.28]){const w=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,8,28),mat);w.position.set(x,-.42,0);w.name='wheel';g.add(w);}
 const bar=(x1,y1,x2,y2)=>{const len=Math.hypot(x2-x1,y2-y1),m=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,len,6),new THREE.MeshStandardMaterial({color:0x91f423}));m.position.set((x1+x2)/2,(y1+y2)/2,0);m.rotation.z=Math.atan2(y2-y1,x2-x1)-Math.PI/2;g.add(m);};
 bar(-.28,-.42,-.02,-.18);bar(-.02,-.18,.28,-.42);bar(-.28,-.42,.05,-.42);bar(.05,-.42,-.02,-.18);bar(.28,-.42,.22,-.16);
 return g;
}
async function setup(canvas){
 if(canvas.dataset.ready)return;canvas.dataset.ready='1';
 const character=canvas.dataset.character,skin=canvas.dataset.skin,anim=canvas.dataset.anim||'idle',live=canvas.dataset.live==='1';
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:!live});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,live?1.75:1.25));
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(32,1,.1,20);camera.position.set(0,.08,2.35);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x334433,2.4));
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(1.5,2.5,2);scene.add(sun);
 const group=new THREE.Group();scene.add(group);
 let bike=null;
 try{
  const src=await loadModel(character);const model=src.clone(true);
  model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(SKIN_TINT[skin])o.material.color=new THREE.Color(SKIN_TINT[skin]);}});
  const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=1.05/Math.max(size.y,.001);model.scale.setScalar(scale);model.position.set(-center.x*scale,-center.y*scale,-center.z*scale);
  group.add(model);
  if(anim==='rower'){bike=makeBike();scene.add(bike);group.position.y=.22;group.rotation.x=.18;}
 }catch(e){canvas.replaceWith(Object.assign(document.createElement('div'),{textContent:'TRAZEK',className:'trazek-fallback'}));return;}
 let visible=true,raf=0;const t0=performance.now();
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&live&&!raf)raf=requestAnimationFrame(frame);}).observe(canvas);
 let dragging=false,lastX=0,rotY=0;
 canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(dragging){rotY+=(e.clientX-lastX)*.012;lastX=e.clientX;}});
 canvas.addEventListener('pointerup',()=>dragging=false);
 function frame(now){
  raf=0;if(!visible&&live)return;
  const w=canvas.clientWidth||180,h=canvas.clientHeight||200;
  if(canvas.width!==Math.round(w*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const t=(now-t0)/1000;
  if(!dragging&&anim==='idle')rotY=Math.sin(t*.7)*.35;
  group.rotation.y=rotY;
  if(anim==='marsz'){group.position.y=Math.abs(Math.sin(t*5))*.045;group.rotation.z=Math.sin(t*5)*.05;group.rotation.x=.06;}
  else if(anim==='bieg'){group.position.y=Math.abs(Math.sin(t*8.5))*.09;group.rotation.z=Math.sin(t*8.5)*.07;group.rotation.x=.16;}
  else if(anim==='rower'){group.position.y=.22+Math.sin(t*7)*.015;if(bike)bike.children.forEach(c=>{if(c.name==='wheel')c.rotation.z-= .25;});}
  else group.position.y=Math.sin(t*2)*.018;
  renderer.render(scene,camera);
  if(live)raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
}
export function scanTrazek(root=document){root.querySelectorAll('canvas.trazek3d:not([data-ready])').forEach(setup);}
new MutationObserver(()=>scanTrazek()).observe(document.body,{childList:true,subtree:true});
scanTrazek();
