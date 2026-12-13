// 单次全屏调色。非 HDR 显卡自动回退为普通渲染目标，仍保留抗锯齿与速度景深。
const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:true,
 minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});
const depthTex=new T.DepthTexture(1,1,T.UnsignedIntType);target.depthTexture=depthTex;
const composite=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const frame={
 image:{value:target.texture},depthBuffer:{value:depthTex},px:{value:new T.Vector2(1/1280,1/720)},ratio:{value:1.77},
 night:phaseUniform,moment:timeUniform,drive:{value:0},flare:{value:0},sunPos:{value:V()},sunPower:{value:0},
 closeUp:{value:1},bars:{value:0},focusDist:{value:4.9},frustumSlope:{value:.5},occlusion:{value:1.}
};
const program=new T.ShaderMaterial({uniforms:frame,depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D image,depthBuffer;
 uniform vec2 px;
 uniform float night,moment,drive,flare,ratio,closeUp,bars,sunPower,focusDist,frustumSlope,occlusion;
 uniform vec3 sunPos;
 float lum(vec3 c){return dot(c,vec3(.27,.62,.11));}
 float zAt(vec2 u){float z=texture2D(depthBuffer,u).r;return .07*720./(720.-z*(720.-.07));}
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 vec3 sampleColor(vec2 u,float l){return textureLod(image,u,l).rgb;}
 vec3 camPoint(vec2 p,float depth){return vec3((p*2.-1.)*vec2(ratio,1.)*frustumSlope,-1.)*depth;}
 float contactShade(float dist){
  vec3 p=camPoint(st,dist),dx=dFdx(p),dy=dFdy(p);
  if(dist>44.||occlusion<.01)return 1.;
  vec3 n=normalize(cross(dx,dy));
  float span=clamp(.054*dist,.175,.59);
  vec2 unitVec=vec2(1./ratio,1.)*(span/(dist*frustumSlope*2.));
  float a=.41+hash(floor(gl_FragCoord.xy*.62))*1.72,acc=0.;
  vec2 dir=vec2(cos(a),sin(a));
  for(int i=0;i<10;i++){
   vec2 q=st+dir*unitVec*(.087+.091*float(i));dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   float z=zAt(q);vec3 v=camPoint(q,z)-p;
   float d=max(.0005,length(v));
   acc+=max(0.,dot(v/d,n)-.135)*(1.-smoothstep(.0,span,d));
  }
  return 1.-min(.41,acc*.161)*(1.-smoothstep(14.,44.,dist))*occlusion;
 }
 vec3 compress(vec3 c){return clamp((c*(2.34*c+.051))/(c*(2.2*c+.55)+.168),0.,1.);}
 void main(){
  float dist=zAt(st),df=abs(dist-focusDist)/max(.1,dist);
  float blur=closeUp*smoothstep(.22,.84,df)*1.49+smoothstep(79.,268.,dist)*.42;
  vec2 dir=st-vec2(.502,.485);
  float radial=dot(dir,dir);
  vec3 c=sampleColor(st,blur);float shade=contactShade(dist);
  if(blur<.55){
   vec3 a=sampleColor(st+px*vec2(0.,.8),blur);
   vec3 b=sampleColor(st-px*vec2(0.,.8),blur);
   vec3 e=sampleColor(st+px*vec2(.8,0.),blur);
   vec3 f=sampleColor(st-px*vec2(.8,0.),blur);
   vec3 mean=(a+b+e+f)*.25;
   float l=lum(c),contrast=max(abs(l-lum(mean)),abs(lum(a-b))*.5);
   c=mix(c,mean,.43*smoothstep(.048,.255,contrast));
  }
  c*=shade;
  if(drive>.001){
   float fac=drive*.19*smoothstep(.042,.387,radial);
   vec3 add=vec3(0.);
   for(int i=1;i<=5;i++)add+=sampleColor(st-dir*(float(i)*.2*fac),.62);
   c=mix(c,add*.2,min(.69,drive*.58)*smoothstep(.041,.276,radial));
  }
  vec3 soft=sampleColor(st,3.24),wide=sampleColor(st,5.41);
  c+=max(soft-.683,vec3(0.))*.18+max(wide-.41,vec3(0.))*.236;
  if(sunPower>.002){
   vec2 v=sunPos.xy-st; float d=length(v*vec2(ratio,1.));
   float rays=0.;
   for(int i=0;i<10;i++){
    vec2 p=st+v*((float(i)+.4)*.077);
    float z=texture2D(depthBuffer,p).r;
    rays+=smoothstep(.9986,.99998,z)*(.1-float(i)*.005);
   }
   vec3 light=mix(vec3(.99,.92,.7),vec3(1.,.49,.167),night);
   c+=light*(.092*rays*exp(-d*2.)+.139*rays*exp(-d*5.6)+.029*exp(-d*2.7))*sunPower;
   vec2 v2=st-.5+(sunPos.xy-.5)*.54;v2.x*=ratio;
   c+=vec3(.87,.48,.18)*exp(-abs(length(v2)-.061)*78.)*.021*sunPower*rays;
  }
  float sh=1.-smoothstep(.025,.24,lum(c));
  c+=mix(vec3(.003,.006,.0072),vec3(.0068,.006,.008),night)*sh;
  c*=mix(vec3(.932,1.025,1.046),vec3(1.062,.989,.982),night);
  c=mix(vec3(lum(c)),c,.913);
  c*=1.-.32*smoothstep(.077,.51,radial);
  c+=flare*vec3(.198,.112,.048)*(.23+radial*2.);
  c=compress(max(vec3(0.),c)*mix(1.04,1.13,night));
  c=pow(c,vec3(.462));
  c+=.016*(hash(gl_FragCoord.xy+fract(moment)*768.)-.5);
  c*=smoothstep(bars-.002,bars+.001,min(st.y,1.-st.y));
  gl_FragColor=vec4(c,1.);
 }
 `});
const quad=mesh(composite,new T.PlaneGeometry(2,2),program,0,0,0,false);quad.frustumCulled=false;
function fit(){
 width=max(1,window.innerWidth);height=max(1,window.innerHeight);
 const asp=width/height,px=min(window.devicePixelRatio||1,baseResolution,sqrt((touch?1.74:2.57)*1e6/(width*height)));
 pixel=min(1.6,max(.41,px));renderer.setPixelRatio(pixel);renderer.setSize(width,height,false);
 const rw=renderer.domElement.width,rh=renderer.domElement.height;
 camera.aspect=asp;camera.updateProjectionMatrix();target.setSize(rw,rh);
 frame.occlusion.value=touch||pixel<.87?0:1;frame.px.value.set(1/rw,1/rh);frame.ratio.value=asp;
}
let battleLens=0,camSmooth=0,camBlend=0,fastLens=0,homeAngle=1,shake=0,camPos=V(),camAim=V(),snap=true,camRoll=0,lastCamera=0;
function resetLens(){battleLens=camSmooth=camBlend=fastLens=camRoll=shake=0;homeAngle=1;lastCamera=0;snap=true}
function lens(dt){
 const t=worldClock.t,m=state==='pause'?beforePause:state;
 const tMode=state==='pause'?pauseMark:modeTime,small=clamp((1.47-camera.aspect)/.66);
 let home=m==='home'?1:m==='intro'?1-smooth(.018,2.31,tMode):0;
 let end=m==='finish'?smooth(.05,3.74,tMode):m==='final'?1:0;
 camSmooth=damp(camSmooth,x,8.73,dt);
 camBlend=damp(camBlend,camMode===1?1:0,4.31,dt);
 lastCamera=damp(lastCamera,camMode===2?1:0,4.31,dt);
 fastLens=damp(fastLens,clamp((speed-15)/15+(dashing?.22:0)),3.65,dt);
 const air=smooth(0,1.5,alt),bob=sin(motions.Gallop.time/.5*TAU);
 const lift=3.15+.46*small+1.13*camBlend-1.053*lastCamera+.36*air+.026*bob*speedRatio;
 const behind=6.14+camBlend*1.37-lastCamera*1.28+fastLens*.53+.66*small;
 const sway=sin(t*.43)*.42+sin(t*.92)*.081;
 let lateral=-.43+sway-.041*vx+kick*hitSide*.64;
 lateral=mix(lateral,0,camBlend);lateral=mix(lateral,-2.11+.38*sin(.64*t),lastCamera);
 let dist=behind-kick*.49;
 let baseFov=51.6+camBlend*4.8-lastCamera*4.2+8.23*fastLens+1.21*air+small*10.6;
 let pos=at(s-dist,clamp(camSmooth*.889+lateral,-3.73,3.73),lift);
 let aim=at(s+6.23,camSmooth*.55+lean*.52,1.19-.46*camBlend+.36*lastCamera+alt*.27);
 battleLens=damp(battleLens,duel&&!duel.defeat?1:0,3.7,dt);
 const launch=combat.air?sin(PI*clamp(combat.air.t/1.4)):0;
 const special=combat.ult?sin(PI*clamp(combat.ult.t/1.33)):0;
 if(!home&&!end){
  pos.y+=1.12*battleLens+.41*launch-.36*special;
  pos.x+=(-1.56*battleLens+.59*launch+special*.81)*(1-small*.6)*(1-lastCamera);
  pos.x=clamp(pos.x,routeX(s-dist)-4.32,routeX(s-dist)+4.32);
  pos.z+=.53*battleLens-.37*special;
  aim.y+=.29*battleLens+.91*launch+.34*special;
  if(duel&&!duel.defeat)aim.x+=clamp(duel.x-x,-4.1,4.1)*battleLens*(.31+small*.18);
  baseFov+=battleLens*3.79+launch*2.7+special*5;
 }
 if(home>0){
  const pitch=-1.949+.103*sin(.21*t+.36);
  const a=mix(-.056,pitch,home),r=mix(behind,5.096+.195*cos(t*.41)+small*.66,home);
  const elev=mix(lift,1.38+.116*sin(t*.49)+small*.09,home);
  pos=at(s-r*cos(a),r*sin(a),elev);
  const focus=at(s+.94*(1-small),.39*(1-small),1.45+small*1.08);
  // 绕马的前半程先收回题字留白，再把视点送到道路远方，避免侧向掠过目标。
  aim.lerp(at(s,0,1.54),smooth(0,.78,home));aim.lerp(focus,smooth(.46,1,home));
  baseFov=mix(baseFov,38.1+small*21,home);
 }
 if(end>0){
  const a=end*2.57;
  pos=at(s-(5.9-.86*end)*cos(a),clamp(x+4.69*sin(a),-4.69,4.69),mix(3.17,1.16,smooth(0,.75,end)));
  aim.lerp(at(s,x,1.49+.09*sin(PI*end)),smooth(0,.58,end));baseFov=mix(baseFov,43.3+small*19,end)+3.66*sin(PI*end);
 }
 if(snap||home>0||end>0){camPos.copy(pos);camAim.copy(aim);snap=false}
 else{
  // 只缓动横向与高度；纵向直接跟进，帧率降低时仍给玩家相同的反应距离。
  camPos.x=damp(camPos.x,pos.x,14,dt);camPos.y=damp(camPos.y,pos.y,15,dt);camPos.z=pos.z;
  camAim.x=damp(camAim.x,aim.x,13,dt);camAim.y=damp(camAim.y,aim.y,12,dt);camAim.z=aim.z;
 }
 camera.position.copy(camPos);shake=kick*.057+slam*.071;
 camera.position.y+=shake*sin(t*127);camera.position.x+=shake*cos(t*112);
 camera.fov=baseFov-2.63*kick;camera.updateProjectionMatrix();camera.lookAt(camAim);
 camRoll=damp(camRoll,lean*.026+hitSide*kick*.028,7.31,dt);
 camera.rotateZ(camRoll);camera.updateMatrixWorld(true);
 homeAngle=home;
 frame.frustumSlope.value=Math.tan(camera.fov*PI/360);frame.closeUp.value=max(home,end*.58);frame.focusDist.value=camera.position.distanceTo(at(s,x,1.42));
 frame.drive.value=clamp(fastLens*.74+kick*.94);frame.flare.value=flash;
 frame.bars.value=min(.046,(1-small)*.067)*max(special*.46,m==='intro'?sin(PI*clamp(tMode/2.45)):0,m==='finish'?sin(PI*clamp(tMode/4.19)):0);
}
function projectFrame(){
 const a=sunUniform.value.clone().multiplyScalar(300).add(camera.position).project(camera);
 const facing=camera.getWorldDirection(V()).dot(sunUniform.value);
 frame.sunPos.value.set(.5+.5*a.x,.5+.5*a.y,a.z);
 frame.sunPower.value=smooth(.56,.92,facing)*smooth(1.54,1.,max(abs(a.x),abs(a.y)));
 reflectLake();renderer.setRenderTarget(target);renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.render(composite,quadCam);
}
// 同一输入层接收键盘和触屏按键。窗口失焦时暂停，避免后台继续前进。
function showGuide(open,credits=false){
 helpOpen=open;$('instructions').hidden=!open;
 for(const name of ['rules','guide','fingerGuide'])$(name).hidden=credits;
 $('credits').hidden=!credits;$('instTitle').textContent=credits?'踏尘':'驭马诀';
 $('instructions').setAttribute('aria-label',credits?'制作与鸣谢':'驭马诀');
 if(open){$('close').focus({preventScroll:true});keys.clear();jumpBuffer=0}
 else if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function switchDay(n){
 targetTime=n;
 for(let [i,id] of ['day','dusk'].entries())$(id).setAttribute('aria-pressed',String(i===n));
 playEvent('tap');
}
function toggleSound(){
 soundOn=!soundOn;
 if(soundOn){unlockSound();playEvent('tap')}else if(audio)master.gain.setTargetAtTime(0,audio.currentTime,.047);
 $('sound').querySelector('use').setAttribute('href',soundOn?'#iv':'#im');
 $('sound').setAttribute('aria-pressed',String(soundOn));
 $('sound').title=soundOn?'静音 · M':'打开声音 · M';
}
async function fullscreen(){
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
  else await document.exitFullscreen();
 }catch{if(state==='ride')toast('浏览器暂不允许全屏')}
}
function changeLens(){
 if(state!=='ride')return;
 camMode=(camMode+1)%3;
 toast(['追风 · 跟随','长空 · 高位','贴身 · 侧追'][camMode],1.3);playEvent('tap');
}
const actions={
 cameraBtn:changeLens,retryFail:resumeCheckpoint,backFail:home,
 start:()=>startRun(),guideBtn:()=>showGuide(true),creditBtn:()=>showGuide(true,true),
 helpPause:()=>showGuide(true),close:()=>showGuide(false),resume:pauseGame,pause:pauseGame,
 day:()=>switchDay(0),dusk:()=>switchDay(1),sound:toggleSound,full:fullscreen,
 retryPause:()=>startRun(true),again:()=>startRun(true),back:home,backPause:home
};
for(const [id,action] of Object.entries(actions))$(id).addEventListener('click',e=>{e.currentTarget.blur();action()});
$('sound').setAttribute('aria-pressed','true');
if(!document.fullscreenEnabled)$('full').hidden=true;
document.querySelectorAll('[data-school]').forEach(el=>el.addEventListener('click',()=>{el.blur();switchSchool(+el.dataset.school)}));
const controls=['KeyJ','KeyK','KeyL','KeyE','Digit1','Digit2','Digit3','KeyA','KeyD','KeyW','ArrowLeft','ArrowRight','ArrowUp','ShiftLeft','ShiftRight','Space'];
function control(code,down){
 if(!down){keys.delete(code);return}
 if(helpOpen)return;
 if(state==='home'){if(code==='KeyE'||code.startsWith('Digit'))actionInput(code);return}
 if(state!=='ride'&&state!=='intro')return;
 if(!keys.has(code))actionInput(code);
 if(code==='Space'&&!keys.has(code))jumpBuffer=.164;
 keys.add(code);
}
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
 const c=e.code;
 if(c==='Tab')return;
 if(c==='Enter'&&document.activeElement instanceof HTMLButtonElement)return;
 if(controls.includes(c)||['KeyC','KeyH','KeyT','KeyM','KeyF','KeyP','Enter','Escape'].includes(c))e.preventDefault();
 if(e.repeat)return;
 if(helpOpen){if(['Escape','KeyH','Enter'].includes(c))showGuide(false);return}
 if(c==='KeyM'){toggleSound();return}
 if(c==='KeyF'){fullscreen();return}
 if(c==='KeyT'){switchDay(1-targetTime);return}
 if(c==='KeyC'){changeLens();return}
 if(c==='KeyH'&&state!=='finish'&&state!=='final'){if(state==='ride'||state==='intro')pauseGame();showGuide(true);return}
 if(c==='Enter'||c==='Space'&&['home','final'].includes(state)){
  if(state==='lost')resumeCheckpoint();else if(state==='home')startRun();else if(state==='final')startRun(true);else if(state==='pause')pauseGame();
  else if(state==='intro'&&c==='Enter'){speed=14;changeState('ride');chapter(0);toast('迎面撞飞红标敌人 · 连击提速',3);snap=true}
  return;
 }
 if(c==='Escape'||c==='KeyP'){pauseGame();return}
 if(controls.includes(c))control(c,true);
});
window.addEventListener('keyup',e=>control(e.code,false));
const touchMap=new Map();
function clearTouch(){
 touchMap.clear();document.querySelectorAll('[data-key]').forEach(el=>el.classList.remove('pressed'));
}
document.querySelectorAll('[data-key]').forEach(el=>{
 const code=el.dataset.key;
 el.addEventListener('pointerdown',e=>{
  e.preventDefault();el.setPointerCapture(e.pointerId);touchMap.set(e.pointerId,code);control(code,true);el.classList.add('pressed');
 });
 const release=e=>{
  if(!touchMap.has(e.pointerId))return;
  touchMap.delete(e.pointerId);
  if(![...touchMap.values()].includes(code)){control(code,false);el.classList.remove('pressed')}
 };
 el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);
});
function lostFocus(){keys.clear();clearTouch();if(state==='ride'||state==='intro')pauseGame()}
window.addEventListener('blur',lostFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)lostFocus();then=performance.now()});
canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();lostFocus();window.reportBoot(new Error('图形设备已断开，刷新页面即可重新加载。'))});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
window.addEventListener('resize',()=>{fit();snap=true;redraw=true});
let then=performance.now(),redraw=true,frameSum=0,frameCnt=0,lastPaint=0,avgFps=0;
function simulate(dt){
 // 分小步判断是否越过目标，避免高速时在两帧之间穿过敌人或木障。
 let elapsed=0;
 if(state!=='pause'&&state!=='final'&&state!=='lost'&&!helpOpen){
  const count=max(1,Math.ceil(dt*120));for(let i=0;i<count;i++)elapsed+=updateProgress(dt/count);
 }
 if(elapsed>0||redraw){
  animateMount(elapsed,s,x,vx,speed,alt,vz,turn,lean,stun);
  if(elapsed>0){footfall();particles(elapsed);showActors()}
  drawRival(elapsed);lens(elapsed);tickArts(elapsed);updateRoad(s,homeAngle);setHud();
 }
 soundtrack(dt);
 lighting(dt,s,homeAngle,smooth(545,655,s)*(1-smooth(1140,1240,s)));
}
function tick(now){
 const gap=max(0,(now-then)*.001);then=now;
 if(document.hidden){requestAnimationFrame(tick);return}
 const frozen=state==='pause'||state==='final'||state==='lost'||helpOpen;
 if(!frozen||redraw||abs(targetTime-dayTime)>.0001){
  const dt=min(.094,gap);
  simulate(dt);projectFrame();redraw=false;
  if(!frozen&&gap>.003&&gap<1.91){
   frameSum+=gap;frameCnt++;
   if(frameSum>2.6&&frameCnt>8){
    avgFps=frameCnt/frameSum;
    let next=baseResolution;
    if(avgFps<37&&pixel>.65)next=max(.64,pixel*.81);
    if(avgFps>56&&pixel<min(window.devicePixelRatio,touch?1.1:1.4)-.08)next=min(1.45,baseResolution+.095);
    if(abs(next-baseResolution)>.05){baseResolution=next;fit()}
    frameSum=0;frameCnt=0;
   }
  }
 }else if(audio&&soundOn)windGain.gain.setTargetAtTime(.003,audio.currentTime,.1);
 requestAnimationFrame(tick);
}
await loadStep(94,'展开山河');
fit();home();switchDay(1);simulate(.016);projectFrame();
await loadStep(100,'策马启程');
$('loading').classList.add('gone');then=performance.now();requestAnimationFrame(tick);
