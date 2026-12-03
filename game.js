import * as THREE from 'three';

const mount=document.querySelector('#game'), scene=new THREE.Scene();
scene.background=new THREE.Color(0x160d33);scene.fog=new THREE.FogExp2(0x24143f,.00215);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x89a7ff,0x3a1749,1.55));
const sun=new THREE.DirectionalLight(0xff82bd,2.55);sun.position.set(-90,140,70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-125;sun.shadow.camera.right=125;sun.shadow.camera.top=125;sun.shadow.camera.bottom=-125;sun.shadow.bias=-.0003;scene.add(sun);
const fill=new THREE.DirectionalLight(0x38d9ff,1.35);fill.position.set(80,45,-80);scene.add(fill);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
function canvasTex(draw,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const asphalt=canvasTex((c,w,h)=>{c.fillStyle='#495054';c.fillRect(0,0,w,h);for(let i=0;i<2000;i++){let x=Math.random()*w,y=Math.random()*h;c.fillStyle=Math.random()>.5?'#646b6d':'#31383b';c.globalAlpha=Math.random()*.18;c.fillRect(x,y,rand(.3,1.6),rand(.3,1.6))}c.globalAlpha=1;for(let i=0;i<16;i++){c.strokeStyle='#8a9698';c.globalAlpha=.12;c.lineWidth=1;c.beginPath();c.moveTo(rand(0,w),rand(0,h));c.lineTo(rand(0,w),rand(0,h));c.stroke()}c.globalAlpha=1});
const concrete=canvasTex((c,w,h)=>{c.fillStyle='#777b78';c.fillRect(0,0,w,h);for(let i=0;i<1200;i++){c.fillStyle=Math.random()>.5?'#999b95':'#505958';c.globalAlpha=Math.random()*.22;c.fillRect(Math.random()*w,Math.random()*h,rand(1,4),rand(1,3))}c.globalAlpha=1});
function makeFacade(base,lit){return canvasTex((c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let x=10;x<w;x+=34){for(let y=10;y<h;y+=34){c.fillStyle='#131e25';c.fillRect(x,y,23,26);c.fillStyle=pick(['#f8d58a','#c1eff1','#354b59','#e6b877',lit]);c.globalAlpha=Math.random()*.83+.12;c.fillRect(x+3,y+3,17,17);c.globalAlpha=1;c.fillStyle='#354047';c.fillRect(x+2,y+22,19,2)}}for(let y=0;y<h;y+=34){c.fillStyle='#ffffff12';c.fillRect(0,y,w,2)}})}
const facadeMats=['#54616a','#736d69','#485861','#77736b','#53645e'].map((v,i)=>new THREE.MeshStandardMaterial({map:makeFacade(v,['#ffd596','#a4e7ed','#ffcc7c'][i%3]),roughness:.8}));
const groundMat=new THREE.MeshStandardMaterial({color:0x84908c,map:concrete,roughness:.95});
const roadMat=new THREE.MeshStandardMaterial({color:0x71818d,map:asphalt,roughness:.18,metalness:.38});roadMat.emissive.set(0x0d1027);roadMat.emissiveIntensity=.32;
const lineMat=new THREE.MeshStandardMaterial({color:0xe6d6a5,roughness:.7});
const world=new THREE.Group();scene.add(world);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(520,520),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;world.add(ground);
// City blocks: broad wet boulevards, marked crossings, sidewalks, varied towers.
for(let lane=-5;lane<=5;lane++){
 let p=lane*48;
 const roadX=new THREE.Mesh(new THREE.PlaneGeometry(15,520),roadMat);roadX.rotation.x=-Math.PI/2;roadX.position.set(p,0,0);roadX.receiveShadow=true;world.add(roadX);
 const roadZ=new THREE.Mesh(new THREE.PlaneGeometry(520,15),roadMat);roadZ.rotation.x=-Math.PI/2;roadZ.position.set(0,.002,p);roadZ.receiveShadow=true;world.add(roadZ);
 for(let off of [-8.2,8.2]){const curbA=new THREE.Mesh(new THREE.BoxGeometry(.34,.24,520),new THREE.MeshStandardMaterial({color:0xb8b8ac,roughness:.85}));curbA.position.set(p+off,.12,0);world.add(curbA);const curbB=new THREE.Mesh(new THREE.BoxGeometry(520,.24,.34),new THREE.MeshStandardMaterial({color:0xb8b8ac,roughness:.85}));curbB.position.set(0,.12,p+off);world.add(curbB)}
}
// painted broken lane dividers
for(let lane=-5;lane<=5;lane++){let p=lane*48;for(let z=-250;z<250;z+=10){if(Math.abs((z/48)-Math.round(z/48))<.14)continue;let dash=new THREE.Mesh(new THREE.PlaneGeometry(.12,4),lineMat);dash.rotation.x=-Math.PI/2;dash.position.set(p,.018,z);world.add(dash);let dash2=new THREE.Mesh(new THREE.PlaneGeometry(4,.12),lineMat);dash2.rotation.x=-Math.PI/2;dash2.position.set(z,.02,p);world.add(dash2)}}
// buildings sit in each block, leaving walkable sidewalks and readable streets
const buildingColors=[0x3e75a0,0xc36f91,0x5f8b8a,0xd69b77,0x6c62a4,0x55aab1];
for(let ix=-5;ix<5;ix++)for(let iz=-5;iz<5;iz++){
 const cx=ix*48+24,cz=iz*48+24;
 for(let q=0;q<4;q++){
  const x=cx+(q%2?1:-1)*rand(8,15),z=cz+(q<2?-1:1)*rand(8,15),w=rand(10,17),d=rand(10,17),floors=rand(2,9)|0,h=floors*3.4;
  const geo=new THREE.BoxGeometry(w,h,d);const b=new THREE.Mesh(geo,pick(facadeMats));b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;world.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.4,.35,d+.4),new THREE.MeshStandardMaterial({color:pick(buildingColors),roughness:.9}));roof.position.set(x,h+.16,z);roof.castShadow=true;world.add(roof);
  // glowing rooftop sign panels and service details
  if(Math.random()<.31){const col=pick([0x4ee4db,0xd4ff79,0xff856f]);const sign=new THREE.Mesh(new THREE.BoxGeometry(w*.55,.42,.12),new THREE.MeshBasicMaterial({color:col}));sign.position.set(x,h*.66,z-d/2-.08);world.add(sign);}
  if(Math.random()<.36){const awning=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.5,1.2),new THREE.MeshStandardMaterial({color:pick([0xb98062,0x5ba9a5,0xc0ad76]),roughness:.6}));awning.position.set(x,.8,z-d/2-.55);world.add(awning)}
 }
 // street trees & amber lamps on block corners
 for(let side of [-1,1])for(let q=0;q<2;q++){
  let tx=cx+side*18,tz=cz+(q?17:-17);makeTree(tx,tz);
 }
}
function makeTree(x,z){const g=new THREE.Group();g.position.set(x,0,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.34,4.6,8),new THREE.MeshStandardMaterial({color:0x80614a,roughness:.85}));trunk.position.y=2.3;trunk.rotation.z=rand(-.05,.05);g.add(trunk);for(let i=0;i<9;i++){const frond=new THREE.Mesh(new THREE.CapsuleGeometry(.09,2.1,4,7),new THREE.MeshStandardMaterial({color:pick([0x227d68,0x39917a,0x4da38b]),roughness:.72,side:THREE.DoubleSide}));const a=i/9*Math.PI*2;frond.position.set(Math.cos(a)*.55,4.55,Math.sin(a)*.55);frond.rotation.z=Math.PI/2.7;frond.rotation.y=-a;frond.castShadow=true;g.add(frond)}world.add(g)}
// skyline around the playable district
for(let i=0;i<40;i++){let a=rand(0,Math.PI*2),r=rand(245,285),h=rand(28,85);const m=new THREE.Mesh(new THREE.BoxGeometry(rand(12,24),h,rand(12,24)),pick(facadeMats));m.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);world.add(m)}

const mats={rubber:new THREE.MeshStandardMaterial({color:0x111019,roughness:.94}),chrome:new THREE.MeshStandardMaterial({color:0xf2a7d3,metalness:.78,roughness:.18}),glass:new THREE.MeshPhysicalMaterial({color:0x172d52,metalness:.5,roughness:.08,transparent:true,opacity:.82,clearcoat:1}),lamp:new THREE.MeshBasicMaterial({color:0xffe2a1}),red:new THREE.MeshBasicMaterial({color:0xff2f72}),skin:new THREE.MeshStandardMaterial({color:0xc38d69,roughness:.85})};
function box(parent,w,h,d,mat,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=cast;parent.add(m);return m}
function makeCar(color=0x9de5dc,withLights=true){const root=new THREE.Group(),paint=new THREE.MeshPhysicalMaterial({color,metalness:.72,roughness:.23,clearcoat:1,clearcoatRoughness:.14});
 box(root,2.1,.55,4.35,paint,0,.68,0);box(root,1.72,.14,2.18,paint,0,1.005,-.18);
 // Low coupe greenhouse: separate glazed panels, narrow pillars, and a floating roof.
 for(let s of [-1,1]){const sideGlass=box(root,.045,.4,1.48,mats.glass,s*.79,1.29,-.17,false);sideGlass.castShadow=false;box(root,.105,.52,.11,paint,s*.79,1.28,.68);box(root,.105,.52,.11,paint,s*.79,1.28,-1.02)}
 const wind=box(root,1.43,.42,.045,mats.glass,0,1.3,.68,false);wind.rotation.x=-.19;wind.castShadow=false;const backGlass=box(root,1.4,.4,.045,mats.glass,0,1.3,-1.02,false);backGlass.rotation.x=.2;backGlass.castShadow=false;
 box(root,1.7,.13,1.48,paint,0,1.57,-.18);box(root,1.7,.08,1.15,paint,0,1.04,-.2);
 box(root,1.92,.17,.22,mats.chrome,0,.55,2.13);box(root,1.9,.17,.22,mats.chrome,0,.55,-2.13);
 for(let x of [-.67,.67]){box(root,.36,.15,.13,mats.lamp,x,.8,2.16);box(root,.31,.12,.13,mats.red,x,.8,-2.16)}
 // front grille and mirrors
 box(root,.74,.24,.05,new THREE.MeshStandardMaterial({color:0x182126,metalness:.5}),0,.63,2.23);
 for(let s of [-1,1]){box(root,.12,.13,.28,paint,s*1.08,1.08,.46);}
 const wheels=[];for(let x of [-1.04,1.04])for(let z of [-1.36,1.36]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.29,18),mats.rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.43,z);tire.castShadow=true;root.add(tire);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.31,12),mats.chrome);hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);root.add(hub);wheels.push(tire)}
 // warm headlamps bloom via actual light pools
 if(withLights)for(let s of [-1,1]){const light=new THREE.SpotLight(0xffe7b5,8,30,.32,.6,1.5);light.position.set(s*.65,.75,2.1);light.target.position.set(s*.65,.1,9);root.add(light,light.target)}
 root.userData.wheels=wheels;return root}
const car=makeCar(0xff55a5);car.position.set(1,0,3);scene.add(car);
function makePerson(shirt=0x526d7a){const g=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color:shirt,roughness:.83}),pants=new THREE.MeshStandardMaterial({color:0x30363c,roughness:.9});
 const torso=box(g,.48,.68,.28,cloth,0,1.22,0);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),mats.skin);head.position.set(0,1.72,0);g.add(head);
 const limbs=[];for(let s of [-1,1]){const arm=new THREE.Group();arm.position.set(s*.31,1.43,0);box(arm,.15,.53,.17,cloth,0,-.25,0);g.add(arm);limbs.push(arm);const leg=new THREE.Group();leg.position.set(s*.14,.91,0);box(leg,.18,.62,.2,pants,0,-.28,0);g.add(leg);limbs.push(leg)}
 g.userData.limbs=limbs;g.userData.torso=torso;return g}
const player=makePerson(0xd0a250);player.position.set(3,0,2.5);scene.add(player);
let driving=false,started=false,delivered=0,vel=0,steer=0,angle=0,footVel=new THREE.Vector3(),ragdollTimer=0,toastTimer=0,gameWon=false;
const keys={};window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='e'&&started)toggleVehicle();if(k===' '&&started&&!driving)firePulse()});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const a=b.dataset.action;if(a==='e')toggleVehicle();else keys[a]=true}));document.querySelectorAll('[data-action]').forEach(b=>['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{if(b.dataset.action!=='e')keys[b.dataset.action]=false})));
function notify(txt){const el=document.querySelector('#toast');el.textContent=txt;el.classList.add('show');toastTimer=2.2}
function toggleVehicle(){if(!driving&&player.position.distanceTo(car.position)<4){driving=true;player.visible=false;vel=0;notify('VORTEX GT · SISTEMA PRONTO')}else if(driving&&Math.abs(vel)<3){driving=false;player.visible=true;player.position.copy(car.position).add(new THREE.Vector3(2,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),angle));player.rotation.y=angle;notify('A PÉ · EXPLORE A CIDADE')}}
// Five glowing route beacons, placed on walkable corners and road islands.
const drops=[],dropSpots=[[-47,-20],[72,27],[-96,117],[120,-87],[-22,174]];
for(let [x,z] of dropSpots){const g=new THREE.Group();g.position.set(x,.1,z);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.45,.12,10,36),new THREE.MeshBasicMaterial({color:0xff57bd}));ring.rotation.x=Math.PI/2;g.add(ring);const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.55,1),new THREE.MeshStandardMaterial({color:0x8ef3ff,emissive:0xff3cad,emissiveIntensity:2.4,roughness:.18,metalness:.45}));orb.position.y=1.65;g.add(orb);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.55,3.8,12,1,true),new THREE.MeshBasicMaterial({color:0xff58bd,transparent:true,opacity:.13,side:THREE.DoubleSide}));beam.position.y=2;g.add(beam);world.add(g);drops.push({g,orb,x,z,got:false})}
// Civilians stroll the pavements; nearby impacts tumble into a brief physical-looking ragdoll.
const npcs=[];for(let i=0;i<22;i++){let p=makePerson(pick([0x6a99a0,0xb36e5c,0x596f50,0x856879,0xc0ad76]));let x=rand(-210,210),z=rand(-210,210);if(Math.abs(x%48)<10)x+=Math.sign(x||1)*12;if(Math.abs(z%48)<10)z+=Math.sign(z||1)*12;p.position.set(x,0,z);scene.add(p);npcs.push({mesh:p,phase:rand(0,7),dir:rand(-Math.PI,Math.PI),rag:0,kick:new THREE.Vector3()})}
const traffic=[];for(let i=0;i<14;i++){let axis=Math.random()<.5?'x':'z',lane=(rand(-4.4,4.4)|0)*48,dir=Math.random()<.5?1:-1;let v=makeCar(pick([0xc37d64,0x6885a2,0xd7c77f,0x75847a,0x756987]),false);v.scale.setScalar(.78);if(axis==='x'){v.position.set(rand(-230,230),0,lane+(dir>0?2:-2));v.rotation.y=dir>0?Math.PI/2:-Math.PI/2}else{v.position.set(lane+(dir>0?-2:2),0,rand(-230,230));v.rotation.y=dir>0?0:Math.PI}scene.add(v);traffic.push({mesh:v,axis,lane,dir,speed:rand(5,10)})}

// Soft rain streaks catch the streetlights and make the wet avenue glimmer.
const rainCount=650,rainGeo=new THREE.BufferGeometry(),rainPos=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPos[i*3]=rand(-55,55);rainPos[i*3+1]=rand(0,40);rainPos[i*3+2]=rand(-55,55)}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xf39cd6,size:.085,transparent:true,opacity:.58,depthWrite:false}));scene.add(rain);
const mapCanvas=document.querySelector('#map'),mapCtx=mapCanvas.getContext('2d');
function drawMap(){const c=mapCtx,w=232,h=232;c.clearRect(0,0,w,h);c.fillStyle='#17282c';c.fillRect(0,0,w,h);c.fillStyle='#49575a';for(let i=-5;i<=5;i++){let p=116+i*9.67;c.fillRect(p-1.6,0,3.2,h);c.fillRect(0,p-1.6,w,3.2)}c.strokeStyle='#ffffff24';c.lineWidth=.5;for(let i=0;i<5;i++){let d=drops[i];if(d.got)continue;let x=116+(d.x-(driving?car.position.x:player.position.x))*.72,y=116+(d.z-(driving?car.position.z:player.position.z))*.72;if(x>2&&x<230&&y>2&&y<230){c.fillStyle='#d7ff70';c.beginPath();c.arc(x,y,3.2,0,Math.PI*2);c.fill()}}c.save();c.translate(116,116);c.rotate(-(driving?angle:player.rotation.y));c.fillStyle='#fff';c.beginPath();c.moveTo(0,-8);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.closePath();c.fill();c.restore()}
function firePulse(){if(driving)return;let origin=player.position.clone().add(new THREE.Vector3(0,1.3,0)),dir=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));let target=null,best=18;for(const n of npcs){if(n.rag>0)continue;let delta=n.mesh.position.clone().sub(origin),dist=delta.length();delta.y=0;if(dist<best&&delta.normalize().dot(dir)>.88){target=n;best=dist}}if(target){target.rag=2.3;target.kick.copy(dir).multiplyScalar(5.5);notify('PULSO DE CONTENÇÃO · ALVO ATORDOADO')}else notify('PULSO DE CONTENÇÃO · SEM ALVO')}
renderer.domElement.addEventListener('pointerdown',e=>{if(started&&!driving&&e.button===0)firePulse()});
function begin(){started=true;document.querySelector('#intro').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');notify('CHEGUE ATÉ O VORTEX GT · PRESSIONE E')}
document.querySelector('#start').addEventListener('click',begin);document.querySelector('#again').addEventListener('click',()=>location.reload());
const clock=new THREE.Clock(),cameraTarget=new THREE.Vector3(),desiredCamera=new THREE.Vector3(),forward=new THREE.Vector3();
function update(dt,time){if(!started)return;
 for(const t of traffic){const p=t.mesh.position;if(t.axis==='x'){p.x+=t.dir*t.speed*dt;if(p.x>255)p.x=-255;if(p.x< -255)p.x=255}else{p.z+=t.dir*t.speed*dt;if(p.z>255)p.z=-255;if(p.z< -255)p.z=255}}
 if(driving){const accel=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);const steerInput=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);const nitro=keys.shift?1:0;vel+=accel*(13+nitro*17)*dt;vel*=Math.pow(keys.space ? .90 : .984,dt*60);vel=clamp(vel,-11,keys.shift?38:27);steer=THREE.MathUtils.damp(steer,steerInput,.11,dt);angle+=steer*vel*.027*dt;forward.set(Math.sin(angle),0,Math.cos(angle));const old=car.position.clone();car.position.addScaledVector(forward,vel*dt);car.rotation.y=angle;
   // Stay on the playable map and bounce gently off city props.
   car.position.x=clamp(car.position.x,-240,240);car.position.z=clamp(car.position.z,-240,240);
   for(const t of traffic){if(car.position.distanceTo(t.mesh.position)<2.35){car.position.copy(old);vel*=-.28;notify('COLISÃO · REDUZA A VELOCIDADE');break}}
   // Buildings are aligned inside blocks; reject entering their footprint.
   let blocked=false;for(let ix=-5;ix<5&&!blocked;ix++)for(let iz=-5;iz<5&&!blocked;iz++){const cx=ix*48+24,cz=iz*48+24;if(Math.abs(car.position.x-cx)<7&&Math.abs(car.position.z-cz)<7){blocked=true}}
   if(blocked){car.position.copy(old);vel*=-.22}
   for(const w of car.userData.wheels)w.rotation.x-=vel*dt*1.8;
   player.position.copy(car.position);
   // A high-speed brush with a pedestrian makes a brief, harmless ragdoll tumble.
   for(const n of npcs)if(n.rag<=0&&car.position.distanceTo(n.mesh.position)<1.9&&Math.abs(vel)>8){n.rag=1.6;n.kick.copy(forward).multiplyScalar(Math.min(Math.abs(vel)*.45,12));notify('ATENÇÃO · PEDESTRE ATORDOADO');vel*=.72}
 }else if(ragdollTimer<=0){const moveX=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),moveZ=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if(moveX||moveZ){const v=new THREE.Vector3(moveX,0,moveZ).normalize().multiplyScalar((keys.shift?8:4.7)*dt);player.position.add(v);player.rotation.y=Math.atan2(v.x,v.z)}player.position.x=clamp(player.position.x,-240,240);player.position.z=clamp(player.position.z,-240,240);player.position.y=0;player.userData.limbs[0].rotation.x=Math.sin(time*9)*.35*(moveX||moveZ?1:0);player.userData.limbs[1].rotation.x=-player.userData.limbs[0].rotation.x;player.userData.limbs[2].rotation.x=-player.userData.limbs[0].rotation.x;player.userData.limbs[3].rotation.x=player.userData.limbs[0].rotation.x}
 for(const n of npcs){if(n.rag>0){n.rag-=dt;n.mesh.position.addScaledVector(n.kick,dt);n.kick.multiplyScalar(Math.pow(.08,dt));n.mesh.rotation.z=Math.sin(time*19+n.phase)*Math.min(1.1,n.rag);n.mesh.position.y=Math.max(0,Math.sin((1.6-n.rag)*7)*.18);if(n.rag<=0){n.mesh.rotation.z=0;n.mesh.position.y=0}}else{n.mesh.position.x+=Math.cos(n.dir+Math.sin(time*.4+n.phase)*.4)*dt*.48;n.mesh.position.z+=Math.sin(n.dir+Math.sin(time*.4+n.phase)*.4)*dt*.48;n.mesh.rotation.y=n.dir+Math.PI/2}}
 for(const d of drops){d.g.rotation.y=time*.55;d.orb.position.y=1.65+Math.sin(time*2.2+d.x)*.18;if(!d.got){const pos=driving?car.position:player.position;if(Math.hypot(pos.x-d.x,pos.z-d.z)<3.2){d.got=true;d.g.visible=false;delivered++;document.querySelector('#count').textContent=`${delivered} / 5`;document.querySelector('#progress').style.width=`${delivered*20}%`;notify(`ENTREGA ${String(delivered).padStart(2,'0')} / 05 · +$${(delivered*450).toLocaleString('pt-BR')}`);if(delivered===5){gameWon=true;setTimeout(()=>document.querySelector('#end').style.display='grid',1200)}}}}
 const pos=driving?car.position:player.position;cameraTarget.set(pos.x,driving?1.05:1.25,pos.z);forward.set(Math.sin(angle),0,Math.cos(angle));const viewAngle=driving?angle:player.rotation.y;desiredCamera.set(pos.x-Math.sin(viewAngle)*9,driving?5.4:5.7,pos.z-Math.cos(viewAngle)*9);camera.position.lerp(desiredCamera,1-Math.exp(-dt*3.1));camera.lookAt(cameraTarget);
 // rain tracks around the moving camera so the world remains continuous.
 const rp=rainGeo.attributes.position.array;for(let i=0;i<rainCount;i++){let j=i*3;rp[j+1]-=dt*20;if(rp[j+1]<0){rp[j+1]=35;rp[j]=rand(-48,48);rp[j+2]=rand(-48,48)}rain.position.x=camera.position.x;rain.position.z=camera.position.z}rainGeo.attributes.position.needsUpdate=true;
 const kmh=Math.round(Math.abs(vel)*3.6);document.querySelector('#speed').textContent=String(kmh).padStart(3,'0');document.querySelector('#speedbar').style.width=`${Math.min(100,kmh/1.35)}%`;document.querySelector('#gear').textContent=driving?(vel>1?'D · SPORT':vel< -1?'R · REVERSE':'N · IDLE'):'A PÉ · E PARA ENTRAR';document.querySelector('#crosshair').classList.toggle('hidden',driving);if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.querySelector('#toast').classList.remove('show')}drawMap();
}
function frame(){requestAnimationFrame(frame);const dt=Math.min(.04,clock.getDelta()),t=clock.elapsedTime;update(dt,t);renderer.render(scene,camera)}frame();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
