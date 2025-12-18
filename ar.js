import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.158/build/three.module.js';
import { ARButton } from 'https://cdn.jsdelivr.net/npm/three@0.158/examples/jsm/webxr/ARButton.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.158/examples/jsm/loaders/GLTFLoader.js';

let scene, camera, renderer, reticle, logo;

init(); animate();

function init(){
 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(70,window.innerWidth/window.innerHeight,0.01,20);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setSize(window.innerWidth,window.innerHeight);
 renderer.xr.enabled=true;
 document.body.appendChild(renderer.domElement);
 document.body.appendChild(ARButton.createButton(renderer,{requiredFeatures:['hit-test']}));

 const light=new THREE.HemisphereLight(0xffffff,0xbbbbff,1);
 scene.add(light);

 const loader=new GLTFLoader();
 loader.load('logo.glb',(g)=>{
   logo=g.scene;
   logo.scale.set(0.4,0.4,0.4);
 });

 const geo=new THREE.RingGeometry(0.12,0.15,32).rotateX(-Math.PI/2);
 const mat=new THREE.MeshBasicMaterial({color:0xffffff});
 reticle=new THREE.Mesh(geo,mat);
 reticle.visible=false;
 scene.add(reticle);

 const controller=renderer.xr.getController(0);
 controller.addEventListener('select',()=>{
   if(reticle.visible && logo){
     const placed=logo.clone();
     placed.position.setFromMatrixPosition(reticle.matrix);
     scene.add(placed);
   }
 });
 scene.add(controller);
}

function animate(){renderer.setAnimationLoop(render);}

function render(_,frame){
 if(frame){
   const ref=renderer.xr.getReferenceSpace();
   const session=renderer.xr.getSession();
   if(!session.hitTestSourceRequested){
     session.requestReferenceSpace('viewer').then(space=>{
       session.requestHitTestSource({space}).then(source=>{
         session.hitTestSource=source;
       });
     });
     session.hitTestSourceRequested=true;
   }
   if(session.hitTestSource){
     const hits=frame.getHitTestResults(session.hitTestSource);
     if(hits.length){
       const pose=hits[0].getPose(ref);
       reticle.visible=true;
       reticle.matrix.fromArray(pose.transform.matrix);
     } else reticle.visible=false;
   }
 }
 renderer.render(scene,camera);
}

window.openWA=()=>window.open('https://wa.me/6281251309167','_blank');