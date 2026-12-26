import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world');
const shell = $('game-shell');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x82908a);
scene.fog = new THREE.FogExp2(0x77857f, 0.012);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.08, 180);
camera.position.set(0, 1.72, 8);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const hemi = new THREE.HemisphereLight(0xd6dfd1, 0x252b25, 1.48);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0xffe7c1, 2.5);
moon.position.set(-16, 26, 6);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -35; moon.shadow.camera.right = 35; moon.shadow.camera.top = 35; moon.shadow.camera.bottom = -35;
scene.add(moon);
const amber = new THREE.PointLight(0xff7838, 32, 20, 2);
amber.position.set(-7, 4.5, -12); scene.add(amber);
const cool = new THREE.PointLight(0x8fa9aa, 16, 24, 2);
cool.position.set(13, 4, 8); scene.add(cool);

const mat = (color, roughness = .85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const groundMat = mat(0x42463b);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.y = -.12; ground.receiveShadow = true; scene.add(ground);
const groundGrid = new THREE.GridHelper(100, 50, 0x78806d, 0x69715f);
groundGrid.position.y = -.1; groundGrid.material.transparent = true; groundGrid.material.opacity = .11; scene.add(groundGrid);
// Broken perimeter lights and low, readable battlefield cover.
const colliders = [];
function box(x, y, z, sx, sy, sz, color, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(color, options.roughness ?? .86, options.metalness ?? 0));
  mesh.position.set(x, y, z); mesh.castShadow = options.shadow !== false; mesh.receiveShadow = true; scene.add(mesh);
  if (options.block) colliders.push({ x, z, rx: sx / 2 + .32, rz: sz / 2 + .32 });
  return mesh;
}
function cylinder(x, y, z, r, h, color, radial = 8) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r * .83, r, h, radial), mat(color));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
const dirtColors = [0x514c3e,0x4b4b40,0x555044,0x3d453e,0x5a5242];
for (let i=0;i<95;i++) {
  const x=(Math.random()-.5)*95, z=(Math.random()-.5)*95;
  if(Math.hypot(x,z)<12) continue;
  const rock=cylinder(x,-.01+Math.random()*.07,z,.2+Math.random()*.75,.12+Math.random()*.34,dirtColors[i%dirtColors.length],5+Math.floor(Math.random()*3));
  rock.rotation.z=(Math.random()-.5)*.3;
  rock.scale.x=1+Math.random()*1.8; rock.scale.z=.65+Math.random();
}
// Distant dark ridge silhouettes.
for (let i=0;i<18;i++) {
  const angle=(i/18)*Math.PI*2, radius=43+Math.random()*7;
  const mound=new THREE.Mesh(new THREE.DodecahedronGeometry(5+Math.random()*6,1),mat(0x303a34));
  mound.position.set(Math.sin(angle)*radius,1.4,Math.cos(angle)*radius); mound.scale.y=.42+Math.random()*.35; mound.castShadow=true; scene.add(mound);
}
// Shipping containers around the perimeter, marked with sparse hazard stripes.
for (const c of [[-23,0,-20],[22,0,-24],[-26,0,14],[26,0,16]]) {
  const m=box(c[0],1.6,c[2],10,3.2,4,0x414b42,{block:true});
  const stripe=box(c[0],2.3,c[2]+2.02,8,.12,.04,0x9b794a,{shadow:false}); stripe.material.emissive=new THREE.Color(0x34200f);
  for(let rib=-4;rib<=4;rib++) box(c[0]+rib,1.6,c[2]+2.05,.07,2.8,.05,0x586054,{shadow:false});
}
// Sandbag lines and scattered steel drums.
for(const [x,z,rot] of [[-8,-8,.18],[8,-10,-.2],[-12,8,-.35],[11,7,.2],[0,-19,0]]){
  const row=box(x,.48,z,5.2,.9,1.05,0x70684f,{block:true}); row.rotation.y=rot;
  for(let j=-2;j<=2;j++){
    const bag=new THREE.Mesh(new THREE.BoxGeometry(1.05,.42,.9),mat(j%2?0x82775a:0x6c7055)); bag.position.set(x+j*.96,.94,z); bag.rotation.y=rot; bag.castShadow=true; scene.add(bag);
  }
}
for(const [x,z] of [[-4,12],[17,-3],[-18,-2],[5,-22],[18,20]]){
  const drum=cylinder(x,.62,z,.46,1.25,0x50574d,12); drum.material.metalness=.55; colliders.push({x,z,rx:.8,rz:.8});
  const rim=cylinder(x,1.26,z,.47,.08,0x858676,12); rim.material.metalness=.6;
}
// Warm pool of light at the distant checkpoint.
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.08,.14,3.6,7),mat(0x4f5046)); beacon.position.set(-7,1.8,-12); scene.add(beacon);
const beaconBulb=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:0xffaa57})); beaconBulb.position.set(-7,3.55,-12); scene.add(beaconBulb);

camera.rotation.order='YXZ';
const yawPitch={yaw:0,pitch:-.035};
const weapon=new THREE.Group(); camera.add(weapon); scene.add(camera);
const weaponBody=new THREE.Mesh(new THREE.BoxGeometry(.29,.23,.72),mat(0x343a34,.45,.52));
weaponBody.position.set(.36,-.34,-.65); weapon.add(weaponBody);
const receiver=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.33),mat(0x59604f,.4,.55)); receiver.position.set(.36,-.255,-.6); weapon.add(receiver);
const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.49,10),mat(0x202522,.35,.72)); barrel.rotation.x=Math.PI/2; barrel.position.set(.36,-.27,-1.03); weapon.add(barrel);
const handguard=new THREE.Mesh(new THREE.BoxGeometry(.23,.15,.38),mat(0x4a5145,.6,.25)); handguard.position.set(.36,-.29,-.88); weapon.add(handguard);
const sight=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,.09),mat(0x1d231f,.4,.4)); sight.position.set(.36,-.1,-.56); weapon.add(sight);
const stock=new THREE.Mesh(new THREE.BoxGeometry(.18,.2,.32),mat(0x31372f,.8)); stock.position.set(.36,-.31,-.28); weapon.add(stock);
const magazine=new THREE.Mesh(new THREE.BoxGeometry(.14,.27,.18),mat(0x222824,.4,.55)); magazine.position.set(.36,-.48,-.64); magazine.rotation.x=-.18; weapon.add(magazine);
const flashLight=new THREE.PointLight(0xffac4a,0,5,2); flashLight.position.set(.36,-.27,-1.35); weapon.add(flashLight);
const flashMesh=new THREE.Mesh(new THREE.ConeGeometry(.11,.35,8),new THREE.MeshBasicMaterial({color:0xffbe62,transparent:true,opacity:0})); flashMesh.rotation.x=-Math.PI/2; flashMesh.position.set(.36,-.27,-1.32); weapon.add(flashMesh);
weapon.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});

const enemies=[]; const effects=[];
const enemyMaterials={cloth:mat(0x41463d),vest:mat(0x5b604b),helmet:mat(0x252d27),skin:mat(0x9a8a72),gun:mat(0x242925,.45,.45),boots:mat(0x272922)};
const enemyGeo={body:new THREE.BoxGeometry(.72,.82,.38),vest:new THREE.BoxGeometry(.77,.54,.42),head:new THREE.SphereGeometry(.22,12,10),helm:new THREE.SphereGeometry(.25,12,8),arm:new THREE.CapsuleGeometry(.105,.48,4,7),leg:new THREE.CapsuleGeometry(.12,.52,4,7),gun:new THREE.BoxGeometry(.11,.12,.7)};
function makeEnemy(x,z){
  const g=new THREE.Group(); g.position.set(x,0,z);
  const model=new THREE.Group(); g.add(model);
  function part(geo,material,pos,scale){const m=new THREE.Mesh(geo,material);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;model.add(m);return m}
  part(enemyGeo.body,enemyMaterials.cloth,[0,1.14,0]); part(enemyGeo.vest,enemyMaterials.vest,[0,1.2,-.015]);
  const head=part(enemyGeo.head,enemyMaterials.skin,[0,1.76,0]); part(enemyGeo.helm,enemyMaterials.helmet,[0,1.88,0],[1.08,.7,1.08]);
  const limbs=[];
  for(const side of [-1,1]){const a=part(enemyGeo.arm,enemyMaterials.cloth,[side*.48,1.2,-.03]);a.rotation.z=side*-.12;limbs.push(a);const l=part(enemyGeo.leg,enemyMaterials.cloth,[side*.2,.53,0]);limbs.push(l);part(new THREE.BoxGeometry(.25,.13,.38),enemyMaterials.boots,[side*.2,.13,-.07]);}
  part(enemyGeo.gun,enemyMaterials.gun,[.36,1.05,-.43]);
  const belt=part(new THREE.BoxGeometry(.77,.12,.43),mat(0x282c26),[0,.87,0]);
  const hp=Math.max(2,2+Math.floor(wave*.4));
  g.userData={model,head,limbs,hp,maxHp:hp,phase:Math.random()*6,attack:1.1+Math.random()*1.8,speed:.85+Math.random()*.28,stagger:0};
  scene.add(g);enemies.push(g);return g;
}
function spawnWave(){
  const count=Math.min(3+Math.floor(wave*1.2),13);
  for(let i=0;i<count;i++){
    const a=(i/count)*Math.PI*2+Math.random()*.55;
    const r=19+Math.random()*5;
    makeEnemy(Math.sin(a)*r,Math.cos(a)*r);
  }
  $('wave-label').textContent=`WAVE ${String(wave).padStart(2,'0')}`;
  $('objective-title').textContent=`WAVE ${String(wave).padStart(2,'0')}`;
  $('objective-copy').textContent=`${count} hostile signatures closing in.`;
  toast(`WAVE ${String(wave).padStart(2,'0')} — HOSTILES INBOUND`);
}

const state={started:false,paused:false,ended:false,health:100,ammo:30,reserve:120,kills:0,time:0,fireCooldown:0,reloading:false,reloadTime:0,waveCooldown:0,damageTaken:0,legs:2,arms:2,moveX:0,moveZ:0,mouseLocked:false,muted:false,walkPhase:0};
let wave=1, previous=performance.now(), fireHeld=false, toastTimer=0, audioCtx;
const raycaster=new THREE.Raycaster();
function sound(freq=180,duration=.07,type='square',volume=.035){if(state.muted)return;try{audioCtx??=new AudioContext();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audioCtx.currentTime);gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration)}catch(e){}}
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function updateHUD(){
  $('health-number').textContent=Math.ceil(state.health);
  $('health-bar').style.width=`${Math.max(0,state.health)}%`;
  $('health-bar').style.background=state.health<36?'#e45c3b':'#d7ef6d';
  $('ammo-count').textContent=String(state.ammo).padStart(2,'0');$('reserve-count').textContent=state.reserve;
  $('kill-count').textContent=String(state.kills).padStart(2,'0');
  $('timer').textContent=`${String(Math.floor(state.time/60)).padStart(2,'0')}:${String(Math.floor(state.time%60)).padStart(2,'0')}`;
  $('leg-state').innerHTML=`LEGS <b>${'●'.repeat(state.legs)}${'○'.repeat(2-state.legs)}</b>`;
  $('arm-state').innerHTML=`ARMS <b>${'●'.repeat(state.arms)}${'○'.repeat(2-state.arms)}</b>`;
  $('leg-state').classList.toggle('injured',state.legs<2);$('arm-state').classList.toggle('injured',state.arms<2);
  $('limb-status').textContent=state.legs===2&&state.arms===2?'ALL SYSTEMS NOMINAL':state.legs===0?'MOBILITY CRITICAL':state.arms===0?'WEAPON CONTROL LOST':'WOUNDED — KEEP MOVING';
  $('limb-status').style.color=state.legs===2&&state.arms===2?'#d7ef6d':'#e45c3b';
}
function showHit(){const el=$('hit-marker');el.classList.remove('show');void el.offsetWidth;el.classList.add('show');}
function muzzle(){flashLight.intensity=9;flashMesh.material.opacity=1;setTimeout(()=>{flashLight.intensity=0;flashMesh.material.opacity=0},65)}
function fire(){
  if(!state.started||state.paused||state.ended||state.reloading||state.fireCooldown>0)return;
  if(state.ammo<=0){sound(90,.1,'sawtooth',.02);toast('MAGAZINE EMPTY — PRESS R');state.fireCooldown=.22;return}
  state.ammo--;state.fireCooldown=state.arms===0?.34:state.arms===1?.22:.145;
  weapon.position.z=.12;weapon.rotation.x=-.07;muzzle();sound(90+Math.random()*24,.07,'sawtooth',.022);
  const spread=(state.arms===0?.09:state.arms===1?.045:.018)+(state.legs<2?.018:0)+(state.moveX||state.moveZ?.012:0);
  raycaster.setFromCamera(new THREE.Vector2((Math.random()-.5)*spread,(Math.random()-.5)*spread),camera);
  let nearest=null,nearestDist=Infinity;
  for(const e of enemies){if(e.userData.hp<=0)continue;const parts=[];e.userData.model.traverse(o=>{if(o.isMesh)parts.push(o)});const hits=raycaster.intersectObjects(parts,false);if(hits.length&&hits[0].distance<nearestDist){nearest=e;nearestDist=hits[0].distance}}
  if(nearest){nearest.userData.hp-=1;nearest.userData.stagger=.17;showHit();sound(520,.035,'triangle',.018);if(nearest.userData.hp<=0)downEnemy(nearest)}
  updateHUD();
}
function downEnemy(e){
  if(e.userData.dead)return;e.userData.dead=true;state.kills++;const p=e.position.clone();
  // Non-graphic impact burst: sparks and dust communicate hits without gore.
  for(let i=0;i<9;i++){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.045+Math.random()*.05,5,4),new THREE.MeshBasicMaterial({color:i%3?0xc88748:0x775c42,transparent:true}));mesh.position.set(p.x+(Math.random()-.5)*.5,1+Math.random()*1.3,p.z);scene.add(mesh);effects.push({mesh,life:.55+Math.random()*.35,v:new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2)})}
  scene.remove(e);const idx=enemies.indexOf(e);if(idx>=0)enemies.splice(idx,1);sound(70,.16,'triangle',.025);updateHUD();
  if(enemies.length===0){state.waveCooldown=3.3;$('objective-copy').textContent='Perimeter clear. Prepare for the next push.';toast('SECTOR CLEAR — RELOAD AND RESET');}
}
function reload(){if(state.reloading||state.ammo===30||state.reserve<=0||!state.started||state.paused)return;state.reloading=true;state.reloadTime=state.arms===0?2.8:state.arms===1?2.35:1.8;toast('RELOADING');sound(280,.06,'triangle',.02)}
function takeDamage(amount){if(!state.started||state.ended||state.paused)return;state.health=Math.max(0,state.health-amount);state.damageTaken+=amount;
  if(state.damageTaken>=23&&state.legs===2)state.legs=1;
  if(state.damageTaken>=48&&state.legs===1)state.legs=0;
  if(state.damageTaken>=35&&state.arms===2)state.arms=1;
  if(state.damageTaken>=68&&state.arms===1)state.arms=0;
  $('damage-flash').classList.remove('show');void $('damage-flash').offsetWidth;$('damage-flash').classList.add('show');sound(54,.18,'sawtooth',.045);updateHUD();
  if(state.legs===1&&state.damageTaken-amount<23)toast('LEG WOUND — MOVEMENT UNSTABLE');
  else if(state.legs===0&&state.damageTaken-amount<48)toast('MOBILITY CRITICAL');
  else if(state.arms===1&&state.damageTaken-amount<35)toast('ARM WOUND — AIM DEGRADED');
  else if(state.arms===0&&state.damageTaken-amount<68)toast('WEAPON CONTROL SEVERELY LIMITED');
  if(state.health<=0)endGame();
}
function enemyAttack(e){
  const from=e.position.clone();from.y=1.25;const target=camera.position.clone();
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([from,target]),new THREE.LineBasicMaterial({color:0xffa65b,transparent:true,opacity:.8}));scene.add(line);effects.push({mesh:line,life:.12});
  // Cover occasionally catches hostile fire; player is safer while moving.
  let protectedBy=colliders.some(c=>Math.abs(c.x-camera.position.x)<c.rx+1.1&&Math.abs(c.z-camera.position.z)<c.rz+1.1);
  if(Math.random()>(protectedBy?.75:.19)){takeDamage(4+Math.random()*4)}else sound(140,.04,'triangle',.012);
}
function endGame(){state.ended=true;state.paused=true;document.exitPointerLock?.();$('final-time').textContent=$('timer').textContent;$('final-kills').textContent=String(state.kills).padStart(2,'0');$('final-wave').textContent=String(wave).padStart(2,'0');$('end-copy').textContent=state.kills>15?'You held the line longer than anyone expected.':'The perimeter has fallen. The night keeps moving.';$('end-screen').classList.remove('hidden');}

function startRun(){
  if(state.started)return;state.started=true;state.paused=false;shell.classList.add('playing');$('start-screen').classList.add('hidden');$('lock-hint').textContent='ESC TO RELEASE MOUSE';
  if(innerWidth>800)canvas.requestPointerLock?.();spawnWave();audioCtx?.resume?.();
}
function resume(){if(!state.started||state.ended)return;state.paused=false;$('pause-screen').classList.add('hidden');shell.classList.add('playing');if(innerWidth>800)canvas.requestPointerLock?.();}
$('start-button').addEventListener('click',startRun);$('resume-button').addEventListener('click',resume);$('restart-button').addEventListener('click',()=>location.reload());
$('sound-toggle').addEventListener('click',()=>{state.muted=!state.muted;$('sound-state').textContent=state.muted?'OFF':'ON'});
$('mobile-reload').addEventListener('click',reload);$('mobile-fire').addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;fire()});$('mobile-fire').addEventListener('pointerup',()=>fireHeld=false);$('mobile-fire').addEventListener('pointerleave',()=>fireHeld=false);
canvas.addEventListener('click',()=>{if(!state.started)startRun();else if(state.paused)resume();else if(innerWidth>800&&!state.mouseLocked)canvas.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{
  state.mouseLocked=document.pointerLockElement===canvas;
  if(state.started&&!state.ended&&!state.mouseLocked&&innerWidth>800){state.paused=true;$('pause-screen').classList.remove('hidden');shell.classList.remove('playing');$('lock-hint').textContent='CLICK TO CAPTURE MOUSE'}
});
document.addEventListener('mousemove',e=>{if(!state.mouseLocked||state.paused)return;yawPitch.yaw-=e.movementX*.0022;yawPitch.pitch-=e.movementY*.0022;yawPitch.pitch=THREE.MathUtils.clamp(yawPitch.pitch,-1.38,1.22);camera.rotation.set(yawPitch.pitch,yawPitch.yaw,0,'YXZ')});
document.addEventListener('mousedown',e=>{if(e.button===0){fireHeld=true;fire()}});document.addEventListener('mouseup',e=>{if(e.button===0)fireHeld=false});
document.addEventListener('keydown',e=>{
  if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))e.preventDefault();
  if(e.code==='KeyR')reload();if(e.code==='Escape'&&state.started&&!state.ended&&state.mouseLocked){state.paused=true;$('pause-screen').classList.remove('hidden');shell.classList.remove('playing')}
  if(e.code==='KeyW'||e.code==='ArrowUp')keys.forward=true;if(e.code==='KeyS'||e.code==='ArrowDown')keys.back=true;if(e.code==='KeyA'||e.code==='ArrowLeft')keys.left=true;if(e.code==='KeyD'||e.code==='ArrowRight')keys.right=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.sprint=true;
});
document.addEventListener('keyup',e=>{if(e.code==='KeyW'||e.code==='ArrowUp')keys.forward=false;if(e.code==='KeyS'||e.code==='ArrowDown')keys.back=false;if(e.code==='KeyA'||e.code==='ArrowLeft')keys.left=false;if(e.code==='KeyD'||e.code==='ArrowRight')keys.right=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.sprint=false});
const keys={forward:false,back:false,left:false,right:false,sprint:false};
let touchLook=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&state.started&&!state.paused){touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touchLook?.id===e.pointerId){yawPitch.yaw-=(e.clientX-touchLook.x)*.004;yawPitch.pitch-=(e.clientY-touchLook.y)*.004;yawPitch.pitch=THREE.MathUtils.clamp(yawPitch.pitch,-1.38,1.22);camera.rotation.set(yawPitch.pitch,yawPitch.yaw,0,'YXZ');touchLook.x=e.clientX;touchLook.y=e.clientY}});
canvas.addEventListener('pointerup',e=>{if(touchLook?.id===e.pointerId)touchLook=null});
const pad=$('move-pad');let padTouch=null;pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);padTouch=e.pointerId;movePad(e)});pad.addEventListener('pointermove',e=>{if(padTouch===e.pointerId)movePad(e)});pad.addEventListener('pointerup',e=>{if(padTouch===e.pointerId){padTouch=null;state.moveX=state.moveZ=0;$('move-pad').querySelector('i').style.transform='translate(0,0)'}});
function movePad(e){const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=34,len=Math.max(1,Math.hypot(dx,dy)),x=dx/len*Math.min(max,len),y=dy/len*Math.min(max,len);state.moveX=x/max;state.moveZ=y/max;$('move-pad').querySelector('i').style.transform=`translate(${x}px,${y}px)`}

function update(dt){
  if(state.started&&!state.paused&&!state.ended){
    state.time+=dt;state.fireCooldown=Math.max(0,state.fireCooldown-dt);
    if(fireHeld)fire();
    if(state.reloading){state.reloadTime-=dt;if(state.reloadTime<=0){const amount=Math.min(30-state.ammo,state.reserve);state.ammo+=amount;state.reserve-=amount;state.reloading=false;updateHUD();sound(390,.08,'triangle',.022)}}
    let mx=(keys.right?1:0)-(keys.left?1:0)+state.moveX,mz=(keys.back?1:0)-(keys.forward?1:0)+state.moveZ;
    const length=Math.hypot(mx,mz);if(length>1){mx/=length;mz/=length}
    const sprint=keys.sprint&&state.legs===2, speed=(sprint?7.2:4.5)*(state.legs===1?.73:state.legs===0?.44:1);
    const forward=new THREE.Vector3(-Math.sin(yawPitch.yaw),0,-Math.cos(yawPitch.yaw));const right=new THREE.Vector3(Math.cos(yawPitch.yaw),0,-Math.sin(yawPitch.yaw));
    const move=forward.multiplyScalar(-mz).add(right.multiplyScalar(mx));
    const nx=camera.position.x+move.x*speed*dt,nz=camera.position.z+move.z*speed*dt;
    const can=(x,z)=>Math.abs(x)<33&&Math.abs(z)<33&&!colliders.some(c=>Math.abs(x-c.x)<c.rx&&Math.abs(z-c.z)<c.rz);
    if(can(nx,camera.position.z))camera.position.x=nx;if(can(camera.position.x,nz))camera.position.z=nz;
    state.moveX=mx;state.moveZ=mz;
    const moving=length>.08;state.walkPhase+=dt*(moving?(sprint?13:8):2);
    const instability=(state.legs===0?.075:state.legs===1?.035:0);
    camera.position.y=1.72+(moving?Math.sin(state.walkPhase)*.035:0)+Math.sin(state.walkPhase*.45)*instability;
    weapon.position.x=THREE.MathUtils.lerp(weapon.position.x,moving?Math.sin(state.walkPhase)*.018:0,dt*8);
    weapon.position.y=THREE.MathUtils.lerp(weapon.position.y,moving?-Math.abs(Math.cos(state.walkPhase))*.018:0,dt*8);
    weapon.position.z=THREE.MathUtils.lerp(weapon.position.z,0,dt*15);weapon.rotation.x=THREE.MathUtils.lerp(weapon.rotation.x,0,dt*12);
    const maxRange=34;
    for(const e of [...enemies]){
      const d=Math.hypot(camera.position.x-e.position.x,camera.position.z-e.position.z);if(d>maxRange)continue;
      e.userData.phase+=dt*4.4;e.userData.stagger=Math.max(0,e.userData.stagger-dt);
      e.userData.model.position.y=Math.sin(e.userData.phase)*.035;
      if(d>7.2){const dx=camera.position.x-e.position.x,dz=camera.position.z-e.position.z,step=e.userData.speed*dt;e.position.x+=dx/d*step;e.position.z+=dz/d*step;e.rotation.y=Math.atan2(dx,dz);}
      else e.rotation.y=Math.atan2(camera.position.x-e.position.x,camera.position.z-e.position.z);
      if(e.userData.stagger>0)e.userData.model.rotation.z=Math.sin(e.userData.phase*3)*.08;else e.userData.model.rotation.z=THREE.MathUtils.lerp(e.userData.model.rotation.z,0,dt*5);
      e.userData.attack-=dt;if(e.userData.attack<=0){e.userData.attack=(2.2+Math.random()*1.5)*(1+Math.min(wave*.025,.3));if(d<25)enemyAttack(e)}
    }
    if(state.waveCooldown>0){state.waveCooldown-=dt;if(state.waveCooldown<=0){wave++;spawnWave()}}
    $('crosshair').classList.toggle('spread',moving||state.arms<2);
  }
  for(let i=effects.length-1;i>=0;i--){const f=effects[i];f.life-=dt;if(f.v){f.mesh.position.addScaledVector(f.v,dt);f.v.y-=4*dt;f.mesh.material.opacity=Math.max(0,f.life)}if(f.life<=0){scene.remove(f.mesh);f.mesh.geometry.dispose();effects.splice(i,1)}}
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.05);previous=now;update(dt);renderer.render(scene,camera)}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight)});
updateHUD();
