// BENJI, The Home AI Lab mascot ("the benchmark bot").
// Base model: RobotExpressive by Tomas Laulhe (Quaternius), CC0 1.0.
// Usage: import {loadBenji} from './rack.js'; const rack=await loadBenji(THREE,GLTFLoader,scene,{height:12});
//   rack.root (Object3D to position/rotate), rack.bones, rack.acts (Idle, Walking, Running, Wave, ThumbsUp, Yes, No, Dance, Jump, Punch, Sitting, Standing, Death)
//   rack.pose(t, {clip:'Wave', clipTime, weights}) ; rack.setStatus(0..1) fills chest bar teal->amber->red ; rack.setMood('Surprised'|'Sad'|'Angry', 0..1)
//   rack.aimArms(worldPoint, weight) points both arms at a world point (grab/point/hold) ; rack.tick(t) blinks antenna
export async function loadBenji(THREE,GLTFLoader,scene,{height=12,url='models/RobotExpressive.glb'}={}){
  const TEAL=0x2FBF8F,AMBER=0xF2A33A,RED=0xE5484D;
  const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.3},o));
  const gltf=await new GLTFLoader().loadAsync(url);const root=gltf.scene;root.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(root);root.scale.setScalar(height/(bb.max.y-bb.min.y));
  const mats={Main:M(0x2b2f36,{metalness:.75,roughness:.32}),Grey:M(0x1f8f6b,{emissive:TEAL,emissiveIntensity:.12,metalness:.5,roughness:.3}),Black:M(0x061210,{emissive:TEAL,emissiveIntensity:2.2,roughness:.1})};
  const bones={};let headMesh,torsoMesh;
  root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;const sw=m=>mats[m.name]||m;o.material=Array.isArray(o.material)?o.material.map(sw):sw(o.material);
    if(o.morphTargetDictionary)headMesh=o;if(/Torso/.test(o.name))torsoMesh=o;}});
  scene.add(root);root.updateMatrixWorld(true);
  const hb=new THREE.Box3().setFromObject(headMesh,true),tb=new THREE.Box3().setFromObject(torsoMesh,true);
  const hc=hb.getCenter(new THREE.Vector3()),hs=hb.getSize(new THREE.Vector3()),tc=tb.getCenter(new THREE.Vector3());
  function attach(bone,wp,obj){const g=new THREE.Group();const ws=bone.getWorldScale(new THREE.Vector3());g.scale.setScalar(1/ws.x);g.position.copy(bone.worldToLocal(wp.clone()));
    g.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert());bone.add(g);g.add(obj);return obj;}
  const ant=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.6,10),M(0x9aa3ad,{metalness:.9,roughness:.2}));stem.position.y=.8;ant.add(stem);
  const ledM=M(TEAL,{emissive:TEAL,emissiveIntensity:3});const led=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),ledM);led.position.y=1.7;ant.add(led);
  attach(bones.Head,new THREE.Vector3(hc.x+hs.x*.25,hb.max.y-.1,hc.z),ant);
  const bar=new THREE.Group();const segs=[TEAL,AMBER,RED].map((c,i)=>{const m=M(c,{emissive:c,emissiveIntensity:2.2});const b=new THREE.Mesh(new THREE.BoxGeometry(.38,.22,.12),m);b.position.x=(i-1)*.5;bar.add(b);return m;});
  attach(bones.Torso_1||bones.Abdomen,new THREE.Vector3(tc.x,tc.y+.3,tb.max.z),bar);
  const mixer=new THREE.AnimationMixer(root);const acts={};for(const c of gltf.animations){const a=mixer.clipAction(c);a.play();a.setEffectiveWeight(0);acts[c.name]=a;}
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_q=new THREE.Quaternion(),_pq=new THREE.Quaternion(),_wq=new THREE.Quaternion();
  function aim(bone,child,dir,w){if(w<=0)return;bone.updateWorldMatrix(true,true);bone.getWorldPosition(_a);child.getWorldPosition(_b);const d=_b.sub(_a).normalize();
    _q.setFromUnitVectors(d,dir);bone.getWorldQuaternion(_wq);const nw=_q.clone().multiply(_wq);bone.parent.getWorldQuaternion(_pq);bone.quaternion.slerp(_pq.invert().multiply(nw),w);bone.updateWorldMatrix(false,true);}
  let status=1/3,blink=true;
  return {root,bones,acts,mixer,headMesh,
    pose(weights){for(const k in acts)acts[k].setEffectiveWeight(0);for(const[k,[w,time]]of Object.entries(weights)){acts[k].setEffectiveWeight(w);acts[k].time=Math.min(time,acts[k].getClip().duration-0.01);}mixer.update(0);root.updateMatrixWorld(true);},
    aimArms(pt,w){for(const[u,l,h]of[[bones.UpperArmL,bones.LowerArmL,bones.Palm2L],[bones.UpperArmR,bones.LowerArmR,bones.Palm2R]]){const sp=new THREE.Vector3();u.getWorldPosition(sp);const d=pt.clone().sub(sp).normalize();aim(u,l,d,w);aim(l,h,d,w);}},
    setStatus(v){status=v;}, setMood(name,v){const k=headMesh.morphTargetDictionary;for(const n in k)headMesh.morphTargetInfluences[k[n]]=0;if(name)headMesh.morphTargetInfluences[k[name]]=v;},
    tick(t){ledM.emissiveIntensity=1.2+2.2*(Math.sin(t*6)>0?1:.2);segs.forEach((m,i)=>m.emissiveIntensity=status>=(i+0.5)/3?2.4:0.15);}};
}
