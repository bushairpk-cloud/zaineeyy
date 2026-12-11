/* ZAINEEYY Tactical Operations — offline procedural WebGL FPS.
   All geometry is generated locally; no CDN, remote API, or external runtime asset. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('gameCanvas'),gl=canvas.getContext('webgl',{antialias:true,alpha:false});
if(!gl){$('menu').innerHTML='<div class="pause-card"><h2>WEBGL REQUIRED</h2><p>Enable hardware acceleration or use a current Chrome, Edge or Firefox browser.</p></div>';return;}
const VERT=`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;uniform mat4 uMVP;uniform mat4 uModel;varying vec3 vCol;varying float vLight;varying float vDepth;void main(){vec4 world=uModel*vec4(aPos,1.0);vec3 n=normalize(mat3(uModel)*aNor);vec3 light=normalize(vec3(-.35,.85,.45));vLight=.38+.62*max(dot(n,light),0.0);vCol=aCol;vDepth=length(world.xyz);gl_Position=uMVP*vec4(aPos,1.0);}`;
const FRAG=`precision mediump float;varying vec3 vCol;varying float vLight;varying float vDepth;uniform vec3 uFog;uniform float uFogFar;void main(){float fog=clamp((vDepth-uFogFar*.45)/(uFogFar*.55),0.0,.82);vec3 lit=vCol*vLight;gl_FragColor=vec4(mix(lit,uFog,fog),1.0);}`;
function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
const pr=gl.createProgram();gl.attachShader(pr,compile(gl.VERTEX_SHADER,VERT));gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('Shader link failed');gl.useProgram(pr);
const A={p:gl.getAttribLocation(pr,'aPos'),n:gl.getAttribLocation(pr,'aNor'),c:gl.getAttribLocation(pr,'aCol'),m:gl.getUniformLocation(pr,'uMVP'),model:gl.getUniformLocation(pr,'uModel'),fog:gl.getUniformLocation(pr,'uFog'),far:gl.getUniformLocation(pr,'uFogFar')};
const buffers={p:gl.createBuffer(),n:gl.createBuffer(),c:gl.createBuffer()};
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mm(a,b){let o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,far){let f=1/Math.tan(fov/2);return [f/asp,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}
function camera(x,y,z,yaw,pitch){let cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);return [cy,sy*sp,-sy*cp,0,0,cp,sp,0,sy,-cy*sp,cy*cp,0,-(cy*x+sy*z),-(sy*sp*x+cp*y-cy*sp*z),sy*cp*x-sp*y-cy*cp*z,1]}
function mesh(){return {p:[],n:[],c:[]}}
function tri(m,a,b,c,col){let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;let nn=[nx/l,ny/l,nz/l];for(let q of [a,b,c]){m.p.push(...q);m.n.push(...nn);m.c.push(...col)}}
function box(m,x,y,z,w,h,d,col){let x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;let v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],faces=[[0,2,1,0,3,2],[4,5,6,4,6,7],[0,1,5,0,5,4],[3,7,6,3,6,2],[0,4,7,0,7,3],[1,2,6,1,6,5]];for(let f of faces)for(let i=0;i<6;i+=3)tri(m,v[f[i]],v[f[i+1]],v[f[i+2]],col)}
function sphere(m,x,y,z,rx,ry,rz,col,steps=9){for(let j=0;j<steps;j++){let a0=-Math.PI/2+j*Math.PI/steps,a1=-Math.PI/2+(j+1)*Math.PI/steps;for(let i=0;i<steps*2;i++){let b0=i*2*Math.PI/(steps*2),b1=(i+1)*2*Math.PI/(steps*2);let pt=(a,b)=>[x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(a),z+rz*Math.cos(a)*Math.sin(b)];let p1=pt(a0,b0),p2=pt(a1,b0),p3=pt(a1,b1),p4=pt(a0,b1);tri(m,p1,p2,p3,col);tri(m,p1,p3,p4,col)}}}
function cyl(m,x,y,z,r,len,col,axis='z',sides=9){for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides;let point=(t,k)=>axis==='z'?[x+r*Math.cos(t),y+r*Math.sin(t),z+k*len]:axis==='y'?[x+r*Math.cos(t),y+k*len,z+r*Math.sin(t)]:[x+k*len,y+r*Math.cos(t),z+r*Math.sin(t)];let p1=point(a,0),p2=point(b,0),p3=point(b,1),p4=point(a,1);tri(m,p1,p2,p3,col);tri(m,p1,p3,p4,col)}}
function segBox(m,a,b,w,d,col){let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;let mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];let side=[-dz/len,0,dx/len],up=[dy*side[2]-dz*side[1],dz*side[0]-dx*side[2],dx*side[1]-dy*side[0]];let verts=[];for(let s of [-1,1])for(let u of [-1,1])for(let t of [-1,1])verts.push([mid[0]+side[0]*s*w/2+up[0]*u*d/2+dx/len*t*len/2,mid[1]+side[1]*s*w/2+up[1]*u*d/2+dy/len*t*len/2,mid[2]+side[2]*s*w/2+up[2]*u*d/2+dz/len*t*len/2]);let f=[[0,1,3,0,3,2],[4,6,7,4,7,5],[0,4,5,0,5,1],[2,3,7,2,7,6],[0,2,6,0,6,4],[1,5,7,1,7,3]];for(let face of f)for(let i=0;i<6;i+=3)tri(m,verts[face[i]],verts[face[i+1]],verts[face[i+2]],col)}
function modelMatrix(){return I()}
function upload(m){for(let k of ['p','n','c']){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m[k]),gl.DYNAMIC_DRAW);let loc=A[k==='p'?'p':k==='n'?'n':'c'];gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0)}}
function draw(m,vp,fog,far=55){upload(m);gl.uniformMatrix4fv(A.m,false,new Float32Array(vp));gl.uniformMatrix4fv(A.model,false,new Float32Array(I()));gl.uniform3fv(A.fog,new Float32Array(fog));gl.uniform1f(A.far,far);gl.drawArrays(gl.TRIANGLES,0,m.p.length/3)}
const themes=[
 {name:'URBAN DISTRICT',sky:[.12,.16,.17],ground:[.20,.22,.20],wall:[.29,.31,.29],enemy:[.26,.32,.25],fog:[.12,.16,.17]},
 {name:'DUST FRONT',sky:[.34,.23,.13],ground:[.34,.27,.18],wall:[.42,.32,.21],enemy:[.32,.28,.19],fog:[.34,.23,.13]},
 {name:'JUNGLE LINE',sky:[.07,.14,.10],ground:[.10,.19,.12],wall:[.15,.24,.15],enemy:[.22,.29,.20],fog:[.07,.14,.10]},
 {name:'ARCTIC OUTPOST',sky:[.29,.39,.46],ground:[.43,.50,.53],wall:[.53,.61,.63],enemy:[.28,.33,.36],fog:[.29,.39,.46]},
 {name:'INDUSTRIAL CORE',sky:[.14,.10,.12],ground:[.19,.17,.18],wall:[.29,.24,.23],enemy:[.32,.22,.20],fog:[.14,.10,.12]}
];
const weapons=[{name:'VX-9 SIDEARM',mag:12,res:72,damage:28,rate:.25,reload:1.15,spread:.018},{name:'AR-45 ASSAULT RIFLE',mag:30,res:180,damage:22,rate:.105,reload:1.55,spread:.026},{name:'M12 MARKSMAN',mag:5,res:40,damage:85,rate:.65,reload:1.9,spread:.008}];
let chosen=0,weapon=0,ammo=[12,30,5],reserve=[72,180,40],level=1,kills=0,health=100,armor=50,hostiles=[],world=[],player={x:0,y:1.68,z:8,yaw:0,pitch:0},keys=new Set(),move={x:0,y:0},stickActive=false,paused=false,active=false,fireTimer=0,reloadTimer=0,toastTimer=0,hitTimer=0,damageTimer=0,flash=0,elapsed=0,last=performance.now(),bossLevel=false;
function rnd(a,b){return a+Math.random()*(b-a)}
function buildHuman(m,e,t){let x=e.x,y=0,z=e.z,s=e.boss?1.35:1,col=e.color;let bob=Math.sin(t*5+e.phase)*.035; // body + tactical kit
 box(m,x,y+.98*s+bob,z,.55*s,.72*s,.32*s,col);
 box(m,x,y+1.03*s+bob,z-.19*s,.40*s,.48*s,.10*s,[.12,.15,.14]); // plate carrier
 box(m,x,y+1.04*s+bob,z-.25*s,.11*s,.33*s,.035*s,[.40,.39,.30]);
 box(m,x,y+1.48*s+bob,z,.29*s,.32*s,.29*s,[.43,.34,.27]); // head
 sphere(m,x,y+1.62*s+bob,z,.19*s,.10*s,.19*s,[.15,.19,.17],8); // helmet
 box(m,x,y+1.53*s+bob,z-.17*s,.38*s,.055*s,.06*s,[.10,.13,.12]); // visor
 let legSwing=Math.sin(t*4+e.phase)*.12*s;
 segBox(m,[x-.16*s,y+.68*s,z],[x-.19*s+legSwing,y+.12*s,z-.02*s],.18*s,.18*s,[.16,.19,.17]);
 segBox(m,[x+.16*s,y+.68*s,z],[x+.19*s-legSwing,y+.12*s,z+.02*s],.18*s,.18*s,[.16,.19,.17]);
 segBox(m,[x-.31*s,y+1.25*s+bob,z],[x-.38*s,y+.86*s+bob,z-.10*s],.16*s,.16*s,col);
 segBox(m,[x+.31*s,y+1.25*s+bob,z],[x+.35*s,y+.92*s+bob,z-.20*s],.16*s,.16*s,col);
 // enemy rifle
 box(m,x+.03*s,y+1.0*s+bob,z-.34*s,.48*s,.07*s,.08*s,[.08,.10,.09]);box(m,x+.22*s,y+1.0*s+bob,z-.36*s,.24*s,.035*s,.035*s,[.045,.055,.05]);
 if(e.boss){box(m,x,y+1.85*s,z,.42*s,.10*s,.34*s,[.48,.12,.10]);}
}
function makeWorld(){world=[];let theme=themes[(level-1)%themes.length];let ground=mesh();box(ground,0,-.28,-10,54,.55,64,theme.ground);world.push(ground);
 for(let i=0;i<38;i++){let x=rnd(-23,23),z=rnd(-30,10);if(Math.abs(x)<4&&z>0)continue;let m=mesh();let h=rnd(2.4,8),w=rnd(1.5,5),d=rnd(1.5,4);box(m,x,h/2,z,w,h,d,theme.wall);box(m,x,h+.08,z,w+.1,.16,d+.1,[.12,.14,.13]);if(i%3===0){box(m,x,h*.65,z-d/2-.02,w*.45,.35,.04,[.12,.17,.18]);}world.push(m)}
 // cover blocks and environmental props
 for(let i=0;i<12;i++){let m=mesh(),x=rnd(-18,18),z=rnd(-24,8);box(m,x,.55,z,rnd(1.2,2.5),1.1,rnd(.8,1.8),[.22,.24,.21]);world.push(m)}
}
function spawnEnemies(){hostiles=[];bossLevel=level%5===0;let count=bossLevel?1:Math.min(26,4+Math.floor(level*1.12));for(let i=0;i<count;i++){let hp=bossLevel?360+level*24:50+level*5.5;hostiles.push({x:rnd(-18,18),z:rnd(-28,-8),hp,max:hp,speed:(bossLevel?1.05:1.1)+level*.012,cd:rnd(.8,2.2),phase:rnd(0,6),boss:bossLevel,color:bossLevel?[.43,.17,.15]:themes[(level-1)%themes.length].enemy,strafe:rnd(-1,1)})}updateHUD();$('objective').textContent=bossLevel?'ELIMINATE THE ELITE COMMANDER':'ELIMINATE ALL HOSTILES'}
function updateHUD(){$('levelNo').textContent=String(level).padStart(2,'0');$('biome').textContent=themes[(level-1)%themes.length].name;$('kills').textContent=String(kills).padStart(2,'0');$('hostiles').textContent=String(hostiles.length).padStart(2,'0');$('healthVal').textContent=Math.ceil(health);$('armorVal').textContent=Math.ceil(armor);$('healthFill').style.width=health+'%';$('armorFill').style.width=armor+'%';$('weaponTitle').textContent=weapons[weapon].name;$('ammoVal').textContent=ammo[weapon];$('reserveVal').textContent=reserve[weapon];$('menuProgress').textContent='LEVEL '+String(level).padStart(2,'0')+' / 100+';$('progressBar').style.width=Math.min(100,(level-1))+'%'}
function notify(s){$('toast').textContent=s;toastTimer=2.2}
function beginLevel(){makeWorld();spawnEnemies();active=true;paused=false;health=Math.min(100,health+20);armor=Math.min(75,armor+12);updateHUD();$('hud').classList.remove('hidden');$('menu').classList.add('hidden');$('pause').classList.add('hidden');$('result').classList.add('hidden');notify('OPERATION '+String(level).padStart(2,'0')+' — DEPLOYED');last=performance.now()}
function finish(win){active=false;document.exitPointerLock?.();$('resultTitle').textContent=win?'AREA SECURED':'MISSION FAILED';$('resultText').textContent=win?`Sector ${level} complete. ${kills} total eliminations. Hostile resistance will increase in the next operation.`:`Operator down in sector ${level}. Total eliminations: ${kills}. Regroup and redeploy.`;$('continueBtn').textContent=win?'NEXT OPERATION':'RESTART CAMPAIGN';$('result').classList.remove('hidden')}
function hurt(n){let absorb=Math.min(armor,n*.6);armor-=absorb;health=Math.max(0,health-(n-absorb));damageTimer=.25;updateHUD();if(health<=0)finish(false)}
function reload(){if(!active||reloadTimer>0||ammo[weapon]>=weapons[weapon].mag||reserve[weapon]<=0)return;reloadTimer=weapons[weapon].reload;notify('RELOADING')}
function switchWeapon(n){weapon=n;updateHUD()}
function fire(){if(!active||paused||fireTimer>0||reloadTimer>0)return;if(ammo[weapon]<=0){notify('MAGAZINE EMPTY — RELOAD');return}ammo[weapon]--;fireTimer=weapons[weapon].rate;flash=.07;updateHUD();let dx=Math.sin(player.yaw)*Math.cos(player.pitch),dy=Math.sin(player.pitch),dz=-Math.cos(player.yaw)*Math.cos(player.pitch);let best=null,bestDot=.985,bestDist=60;for(let e of hostiles){let vx=e.x-player.x,vy=1.0-player.y,vz=e.z-player.z,d=Math.hypot(vx,vy,vz)||1,dot=(vx*dx+vy*dy+vz*dz)/d;if(dot>bestDot&&d<bestDist){best=e;bestDist=d}}if(best){best.hp-=weapons[weapon].damage;hitTimer=.18;$('hitMarker').classList.add('show');setTimeout(()=>$('hitMarker').classList.remove('show'),130);if(best.hp<=0){hostiles.splice(hostiles.indexOf(best),1);kills++;notify(best.boss?'COMMANDER ELIMINATED':'HOSTILE NEUTRALISED');if(!hostiles.length)finish(true)}updateHUD()}}
function update(dt){if(!active||paused)return;elapsed+=dt;fireTimer=Math.max(0,fireTimer-dt);if(reloadTimer>0){reloadTimer-=dt;if(reloadTimer<=0){let need=weapons[weapon].mag-ammo[weapon],take=Math.min(need,reserve[weapon]);ammo[weapon]+=take;reserve[weapon]-=take;updateHUD();notify('WEAPON READY')}}if(damageTimer>0){damageTimer-=dt;$('damageFlash').style.opacity='.8'}else $('damageFlash').style.opacity='0';if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').textContent=''}
 let fw=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)+move.y,side=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+move.x,mag=Math.hypot(fw,side)||1;fw/=mag;side/=mag;let sp=keys.has('Shift')?8:5.2;player.x+=(Math.sin(player.yaw)*fw+Math.cos(player.yaw)*side)*sp*dt;player.z+=(-Math.cos(player.yaw)*fw+Math.sin(player.yaw)*side)*sp*dt;player.x=Math.max(-24,Math.min(24,player.x));player.z=Math.max(-34,Math.min(15,player.z));
 for(let e of hostiles){let dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz)||1;e.phase+=dt;if(d>4.3){let strafe=Math.sin(e.phase*1.2)*e.strafe*.18;e.x+=(dx/d*e.speed+strafe)*dt;e.z+=dz/d*e.speed*dt}else{e.cd-=dt;if(e.cd<=0){hurt(e.boss?17:5+Math.min(9,level*.08));e.cd=e.boss?1.0:1.7-rnd(0,.25)}}}
}
function buildWeapon(m,t){ // first-person weapon model anchored to camera; chunky detailed geometry is always visible
 let bob=active?Math.sin(elapsed*8)*.018:0,base=[.36,-.34+bob,-.76];
 const add=(x,y,z,w,h,d,c)=>box(m,base[0]+x,base[1]+y,base[2]+z,w,h,d,c);
 if(weapon===0){add(0,0,0,.14,.13,.48,[.12,.15,.14]);add(0,.085,-.03,.13,.035,.38,[.28,.31,.28]);add(0,-.12,.08,.12,.22,.16,[.09,.11,.10]);add(0,.02,-.29,.055,.045,.18,[.045,.055,.05]);}
 else if(weapon===1){add(0,0,0,.18,.14,.68,[.12,.15,.14]);add(0,.10,-.08,.16,.04,.42,[.28,.30,.27]);add(0,-.15,.04,.13,.25,.18,[.09,.11,.10]);add(0,-.22,-.04,.12,.25,.12,[.07,.085,.075]);add(0,.04,-.48,.065,.06,.48,[.07,.08,.075]);add(0,.11,-.12,.09,.045,.16,[.17,.19,.17]);}
 else{add(0,0,0,.19,.15,.72,[.12,.15,.14]);add(0,.11,-.1,.16,.05,.48,[.29,.31,.28]);add(0,-.16,.06,.13,.25,.20,[.09,.11,.10]);add(0,.02,-.60,.055,.055,.52,[.065,.075,.07]);add(0,.17,-.20,.045,.05,.20,[.10,.12,.11]);}
 // gloved support hand and sleeve visible at side
 add(-.17,-.09,.02,.17,.19,.27,[.16,.20,.17]);add(-.16,-.07,-.11,.12,.13,.16,[.40,.34,.27]);
}
function render(){let w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.6);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);gl.viewport(0,0,canvas.width,canvas.height)}let theme=themes[(level-1)%themes.length];gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(...theme.sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let proj=persp(1.05,w/h,.08,90),view=camera(player.x,player.y,player.z,player.yaw,player.pitch),vp=mm(proj,view);for(let m of world)draw(m,vp,theme.fog,62);let people=mesh();for(let e of hostiles)buildHuman(people,e,elapsed);draw(people,vp,theme.fog,62);
 // camera-space weapon is transformed to world coordinates so it stays visible in first-person
 let gun=mesh();buildWeapon(gun,elapsed);let right=[Math.cos(player.yaw),0,Math.sin(player.yaw)],up=[-Math.sin(player.yaw)*Math.sin(player.pitch),Math.cos(player.pitch),Math.cos(player.yaw)*Math.sin(player.pitch)],forward=[Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch)];for(let i=0;i<gun.p.length;i+=3){let x=gun.p[i],y=gun.p[i+1],z=gun.p[i+2],wx=player.x+right[0]*x+up[0]*y+forward[0]*z,wy=player.y+right[1]*x+up[1]*y+forward[1]*z,wz=player.z+right[2]*x+up[2]*y+forward[2]*z;gun.p[i]=wx;gun.p[i+1]=wy;gun.p[i+2]=wz;let nx=gun.n[i],ny=gun.n[i+1],nz=gun.n[i+2];gun.n[i]=right[0]*nx+up[0]*ny+forward[0]*nz;gun.n[i+1]=right[1]*nx+up[1]*ny+forward[1]*nz;gun.n[i+2]=right[2]*nx+up[2]*ny+forward[2]*nz}draw(gun,vp,theme.fog,100);
 if(flash>0){flash-=.016;gl.clearColor(1,.72,.28,1);/* muzzle flash represented by short warm HUD pulse */$('hitMarker').style.color='#ffd27c'}
}
function loop(now){let dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);render();requestAnimationFrame(loop)}
// Inputs
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='KeyR')reload();if(e.code==='Digit1')switchWeapon(0);if(e.code==='Digit2')switchWeapon(1);if(e.code==='Digit3')switchWeapon(2);if(e.code==='Escape'&&active){paused=true;$('pause').classList.remove('hidden');document.exitPointerLock?.()}});addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('click',()=>{if(active&&!paused)canvas.requestPointerLock?.()});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.0022;player.pitch=Math.max(-1.25,Math.min(1.25,player.pitch-e.movementY*.0022))}});canvas.addEventListener('mousedown',e=>{if(e.button===0)fire()});
let touchLook=null;canvas.addEventListener('touchstart',e=>{if(e.touches.length){let t=e.touches[0];touchLook=[t.clientX,t.clientY]}},{passive:true});canvas.addEventListener('touchmove',e=>{if(touchLook&&e.touches.length){let t=e.touches[0],dx=t.clientX-touchLook[0],dy=t.clientY-touchLook[1];player.yaw-=dx*.005;player.pitch=Math.max(-1.2,Math.min(1.2,player.pitch-dy*.005));touchLook=[t.clientX,t.clientY]}},{passive:true});canvas.addEventListener('touchend',()=>touchLook=null);
const pad=$('movePad'),nub=$('moveNub');pad.addEventListener('pointerdown',e=>{stickActive=true;pad.setPointerCapture(e.pointerId);padMove(e)});pad.addEventListener('pointermove',e=>{if(stickActive)padMove(e)});pad.addEventListener('pointerup',()=>{stickActive=false;move={x:0,y:0};nub.style.transform='translate(0,0)'});function padMove(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y)||1,k=Math.min(39,d);x=x/d*k;y=y/d*k;move={x:x/39,y:-y/39};nub.style.transform=`translate(${x}px,${y}px)`}
$('mobileFire').addEventListener('pointerdown',e=>{e.preventDefault();fire()});$('mobileReload').onclick=reload;$('mobileJump').onclick=()=>keys.add('Shift');$('mobileJump').addEventListener('pointerup',()=>keys.delete('Shift'));
$('campaignBtn').onclick=()=>{weapon=chosen;ammo=[12,30,5];reserve=[72,180,40];level=1;kills=0;health=100;armor=50;player={x:0,y:1.68,z:8,yaw:0,pitch:0};beginLevel()};
$('loadoutBtn').onclick=()=>$('loadout').classList.remove('hidden');$('briefingBtn').onclick=()=>$('briefing').classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add('hidden'));document.querySelectorAll('.weapon-option').forEach(b=>b.onclick=()=>{document.querySelectorAll('.weapon-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');chosen=Number(b.dataset.weapon)});
$('pauseBtn').onclick=()=>{if(active){paused=true;$('pause').classList.remove('hidden');document.exitPointerLock?.()}};$('resumeBtn').onclick=()=>{paused=false;$('pause').classList.add('hidden')};$('quitBtn').onclick=()=>{active=false;$('pause').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden')};
$('continueBtn').onclick=()=>{if(health<=0){health=100;armor=50;level=1;kills=0;ammo=[12,30,5];reserve=[72,180,40]}else{level++;health=Math.min(100,health+24);armor=Math.min(75,armor+15);reserve=reserve.map((v,i)=>v+[12,30,8][i])}beginLevel()};$('menuBtn').onclick=()=>{$('result').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');active=false};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
updateHUD();render();requestAnimationFrame(t=>{last=t;loop(t)});
})();