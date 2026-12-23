// The Sentinel and a laptop from the lab's own 3D crew kit (crew-ep7.js, lab tour video). Used for tools/machine-renders/scene.html.
function kit(THREE){
  const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.3},o));
  const glowM=(c,i=2.5)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i});
  function box(w,h,d,m,x,y,z,p){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
  function cyl(r,h,m,x,y,z,p,rx=0,rz=0,seg=24){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
  function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
  return {std,glowM,box,cyl,canvasTex};
}
export function buildSentinel(THREE){
  const {std,glowM,box}=kit(THREE);const G=new THREE.Group();
  const S=5.3,H=0.92,r=0.9;
  const sh=new THREE.Shape();sh.moveTo(-S/2+r,-S/2);sh.lineTo(S/2-r,-S/2);sh.quadraticCurveTo(S/2,-S/2,S/2,-S/2+r);sh.lineTo(S/2,S/2-r);sh.quadraticCurveTo(S/2,S/2,S/2-r,S/2);
  sh.lineTo(-S/2+r,S/2);sh.quadraticCurveTo(-S/2,S/2,-S/2,S/2-r);sh.lineTo(-S/2,-S/2+r);sh.quadraticCurveTo(-S/2,-S/2,-S/2+r,-S/2);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:H,bevelEnabled:true,bevelSize:0.06,bevelThickness:0.06,bevelSegments:4,curveSegments:16});geo.rotateX(-Math.PI/2);
  const body=new THREE.Mesh(geo,std(0xc9cdd2,{metalness:.95,roughness:.22}));body.position.y=0.06;body.castShadow=body.receiveShadow=true;G.add(body);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(S*0.45,S*0.45,0.08,48),std(0x0d0d0e));foot.position.y=0.04;G.add(foot);
  box(0.07,0.07,0.03,glowM(0xffffff,1.4),S/2-0.9,0.5,S/2+0.06,G);
  box(0.9,0.06,0.03,std(0x1a1b1d),-1.4,0.55,S/2+0.06,G); // optical slot
  G.userData={name:'Sentinel',role:'Mac mini \u00B7 our lab monitor',width:S,height:H};return G;
}
// 13-inch-class laptop, same scale (1 unit ~ 3.7 cm). The screen shows a generic review view, not a real screenshot.
export function buildLaptop(THREE){
  const {std,glowM,box,canvasTex}=kit(THREE);const G=new THREE.Group();
  const W=8.2,D=5.7,metal=std(0xb4b8be,{metalness:.95,roughness:.28}),black=std(0x0b0c0d,{roughness:.6}),key=std(0x17181a,{roughness:.75,metalness:.1});
  const slab=(w,d,h,r)=>{const s=new THREE.Shape(),x=w/2,y=d/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
    const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:12});const m=new THREE.Mesh(g,metal);m.castShadow=m.receiveShadow=true;return m;};
  const base=slab(W,D,.3,.3);base.rotation.x=-Math.PI/2;base.position.y=.06;G.add(base);
  box(6.9,.02,2.75,black,0,.4,-.75,G);
  for(let r=0;r<6;r++)for(let c=0;c<14;c++){if(r===5&&c>3&&c<9)continue;box(.42,.05,r?.38:.24,key,-3.17+c*.488,.43,-1.93+r*.46,G);}
  box(2.35,.05,.38,key,.0,.43,.37,G);
  box(3.1,.012,1.85,std(0xa6abb1,{metalness:.9,roughness:.36}),0,.4,1.75,G);
  const lid=new THREE.Group();lid.position.set(0,.36,-D/2+.08);lid.rotation.x=-.3;G.add(lid);
  const back=slab(W,D,.12,.3);back.position.set(0,D/2,-.12);lid.add(back);
  box(W-.12,D-.12,.02,black,0,D/2,.04,lid);
  const t=canvasTex(1600,1040,(g,w,h)=>{g.fillStyle='#061a19';g.fillRect(0,0,w,h);g.fillStyle='#0c332f';g.fillRect(50,50,1010,620);g.fillStyle='#0a2624';g.fillRect(1100,50,450,940);
    const gr=g.createRadialGradient(560,360,20,560,360,520);gr.addColorStop(0,'#1b8f80');gr.addColorStop(1,'#0c332f');g.fillStyle=gr;g.fillRect(50,50,1010,620);
    g.fillStyle='#e6fff9';g.beginPath();g.moveTo(500,270);g.lineTo(660,360);g.lineTo(500,450);g.fill();
    g.fillStyle='#174541';g.fillRect(50,700,1010,14);g.fillStyle='#ffb23e';g.fillRect(50,700,610,14);g.beginPath();g.arc(660,707,20,0,7);g.fill();
    for(let i=0;i<3;i++)for(let x=50;x<1060;){const k=60+((x*7+i*131)%150);g.fillStyle=['#2ff0d0','#1b8f80','#ffb23e'][i];g.globalAlpha=.75;g.fillRect(x,760+i*78,Math.min(k,1060-x),56);x+=k+10;}g.globalAlpha=1;
    [.95,.8,.52,.3,.62].forEach((v,i)=>{g.fillStyle='#174541';g.fillRect(1140,110+i*92,370,34);g.fillStyle='#2ff0d0';g.fillRect(1140,110+i*92,370*v,34);});
    for(let i=0;i<4;i++){g.strokeStyle='#2ff0d0';g.lineWidth=9;g.beginPath();g.moveTo(1144,640+i*84);g.lineTo(1160,658+i*84);g.lineTo(1190,622+i*84);g.stroke();g.fillStyle='#5f8b85';g.fillRect(1220,630+i*84,290-i*36,20);}});
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(W-.42,(W-.42)*.65),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));scr.position.set(0,D/2+.04,.056);lid.add(scr);
  return G;
}
