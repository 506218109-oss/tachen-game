// 敌阵与路障。所有动作与碰撞使用世界坐标，慢镜头期间统一缩放模拟时间。
function actorPart(f){
 const template=build(null,f),geos=[];
 for(const o of template.children){
  const g=o.geometry,source=o.material,c=source.color,att=new Float32Array(3*g.attributes.position.count);
  const map=source.map,uv=g.attributes.uv,detail=new Float32Array(uv.count);
  if([tex.brocade,tex.cowhide,tex.brass,tex.scaleMail].includes(map)){
   for(let j=0;j<uv.count;j++){
    uv.setXY(j,uv.getX(j)*map.repeat.x+map.offset.x,uv.getY(j)*map.repeat.y+map.offset.y);detail[j]=1;
   }
  }
  g.setAttribute('wear',new T.BufferAttribute(detail,1));
  for(let i=0;i<att.length;i+=3){att[i]=c.r;att[i+1]=c.g;att[i+2]=c.b}
  g.setAttribute('color',new T.BufferAttribute(att,3));geos.push(g);
 }
 const out=new T.Mesh(BG.mergeGeometries(geos),actorMaterial);out.castShadow=out.receiveShadow=true;return out;
}
const actorMaterial=std(0xffffff,{map:tex.armor,vertexColors:true,metalness:.29,roughness:.56,side:T.DoubleSide});
actorMaterial.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float wear;varying float detail;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndetail=wear;');
 shader.fragmentShader='varying float detail;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb *= mix(vec3(1.),texture2D(map,vMapUv).rgb,detail);');
};
const guardTorso=actorPart(g=>{
 loft(g,ox,[[-.367,.293,.215,-.048,0,.047],[-.271,.25,.197,-.033,0,.045],[-.061,.174,.133],[.066,.149,.117],[.372,.231,.156],[.476,.213,.101],[.526,.102,.09]],32,
  (p,a)=>{if(p[1]<-.32)p[1]+=.144*abs(cos(a))+.027*sin(a*7);return p});
 for(let k of [-1,1]){
  const pl=group(g,.181*k,.011,-.034);pl.rotation.z=k*.293;
  loft(pl,lam,[[-.253,.04,.158],[-.233,.048,.173],[-.118,.049,.167],[0,.04,.136]],18);
  loft(pl,rim,[[-.258,.052,.174],[-.236,.052,.177]],14);
  mesh(g,gridGeo(4,9,(u,v)=>[.123*k+v*k*(.16+.065*sin(5*v))+(u-.5)*.163,.474-v*.793-.06*u,-.126-.27*v*v+.038*sin(6*u+3*v)]),red);
  mesh(g,gridGeo(3,7,(u,v)=>[.074*k+v*k*.139+(u-.5)*.093,.018-v*(.368+.081*k)-.041*u,.16+.04*v+sin(v*5+u)*.017]),red);
 }
 loft(g,lam,[[-.014,.183,.152],[.096,.165,.142],[.344,.236,.176],[.414,.222,.147]],16);
 for(let i=0;i<4;i++){
  const x=.17+i*.014,y=.101+i*.068;
  loft(g,i%2?rim:iron,[[y,x+.014,.155+i*.009],[y+.042,x+.024,.162+i*.009],[y+.049,x+.026,.15+i*.009]],16);
 }
 loft(g,red,[[-.017,.196,.165,0,0,.026],[.052,.188,.152,0,0,.024],[.089,.186,.15]],24);
 for(let i of [-1,1]){
  path(g,gilt,[[.186*i,.404,.114],[.119*i,.32,.158],[.054*i,.19,.179],[0,.086,.17]],.012,9);
  path(g,strap,[[.146*i,.44,.096],[.092*i,.31,.174],[.036*i,.244,.199]],.021,7);
  oval(g,red,.213*i,.408,0,.139,.112,.136,true);
  oval(g,rim,.23*i,.429,.014,.121,.109,.126,true);
  oval(g,gilt,.257*i,.417,.122,.042,.047,.025,true);
 }
 oval(g,gilt,0,.04,.17,.058,.063,.018,true);
 oval(g,red,0,.482,0,.193,.071,.147);
 oval(g,blackPaint,0,.635,.018,.127,.163,.127);
 // 朱衣傀卫以古铜面具和红色冠缨区别于骑手
 oval(g,rim,0,.626,.078,.107,.132,.083);
 for(let k of [-1,1]){
  oval(g,blackPaint,k*.049,.651,.148,.04,.021,.013,true).rotation.z=k*.35;
  oval(g,gilt,k*.044,.649,.164,.021,.006,.006,true);
  path(g,ink,[[.015*k,.653,.164],[.068*k,.686,.148],[.109*k,.697,.093]],.012,6);
  path(g,gilt,[[.009*k,.631,.163],[.047*k,.608,.155],[.086*k,.633,.131]],.005,7);
  path(g,lam,[[.006*k,.531,.141],[.044*k,.568,.157],[.081*k,.563,.139]],.009,7);
  for(let j=0;j<3;j++){
   const x=.236*k+k*j*.017,y=.437-.037*j;
   loft(group(g,x,y,.009),j===1?lam:rim,[[-.022,.128,.139],[.015,.119,.134],[.041,.099,.118]],16);
  }
 }
 oval(g,lam,0,.738,.006,.153,.126,.144);
 const hat=group(g,0,.701,.005);hat.rotation.z=-.087;hat.rotation.x=.074;
 loft(hat,strap,[[-.021,.326,.327],[-.009,.335,.336],[.014,.323,.326],[.055,.218,.219],[.144,.095,.091],[.173,.063,.066]],30);
 loft(hat,rim,[[-.021,.34,.339],[-.007,.338,.339]],32);
 for(let i=0;i<14;i++){
  const a=i/14*TAU;segment(hat,hide,V(.053*cos(a),.166,.053*sin(a)),V(.334*cos(a),.006,.334*sin(a)),.004,.006,4,true);
 }
 loft(hat,ox,[[.081,.193,.193],[.117,.148,.148]],24);
 loft(hat,gilt,[[.119,.147,.146],[.133,.125,.125]],19);
 path(g,red,[[0,.827,0],[0,.916,-.06],[0,.85,-.199],[0,.69,-.3]],.037,9);
});
const guardLegs=[],guardArms=[];
for(let k of [-1,1]){
 guardLegs.push(actorPart(g=>{
  let a=V(),b=V(k*.054,-.408,.122),c=V(k*.119,-.782,-.018);
  sleeve(g,ink,a,b,[[0,.11],[.42,.119],[.88,.086],[1,.094]],12);
  oval(g,lam,b.x,b.y,b.z,.097,.104,.09,true);
  sleeve(g,strap,b,c,[[0,.086],[.22,.092],[.85,.056],[1,.064]],12);
  trim(g,gilt,b,c,.23,.091,.032);trim(g,iron,b,c,.6,.079,.104);
  oval(g,strap,c.x,-.792,.031,.081,.061,.147,true);
 }));
 guardArms.push(actorPart(g=>{
  let a=V(),b=V(.115*k,-.265,.018),c=V(.087*k,-.456,.212);
  sleeve(g,red,a,b,[[0,.112],[.44,.114],[.7,.086],[.92,.099],[1,.088]],13);
  sleeve(g,lam,b,c,[[0,.083],[.33,.08],[.88,.057],[1,.048]],12);
  trim(g,gilt,b,c,.17,.085,.024);trim(g,ox,b,c,.7,.071,.041);
  oval(g,ink,c.x,c.y,c.z,.075,.085,.076,true);
 }));
}
const markerTex=painting(128,128,(q,w,h)=>{
 q.lineWidth=6;q.strokeStyle='#ffc79e';q.fillStyle='#be1c12';
 q.shadowBlur=8;q.shadowColor='#ae1002';q.beginPath();q.moveTo(64,115);q.lineTo(15,46);q.lineTo(64,13);q.lineTo(113,46);q.closePath();q.fill();q.stroke();
 q.strokeStyle='#ffebd0';q.lineWidth=9;q.beginPath();q.moveTo(42,49);q.lineTo(64,74);q.lineTo(86,49);q.stroke();
});
const markerMat=new T.SpriteMaterial({map:markerTex,color:0xffffff,transparent:true,depthTest:true,depthWrite:false,fog:false});
function guard(){
 const root=group(scene),body=group(root),tor=guardTorso.clone(),legs=[],arms=[];
 body.add(tor);
 for(let i=0;i<2;i++){
  const k=i*2-1,l=guardLegs[i].clone(),a=guardArms[i].clone();l.position.set(k*.102,.014,0);a.position.set(k*.222,.387,0);legs.push(l);arms.push(a);body.add(l,a);
 }
 const mark=new T.Sprite(markerMat);root.add(mark);mark.position.y=2.16;
 const shade=shadowBlob(root,1.28,.97,.043,contactMaterial.clone());root.visible=false;
 return {root,body,tor,legs,arms,mark,shade};
}
const guards=Array.from({length:9},guard);
function barricade(g){
 const stripe=std(0xd98f32),clothLight=std(0xf8ddae);
 for(const k of [-1,1]){
  const x=1.077*k;
  beam(g,timber,V(x,.02,-.41),V(x,.986,.168),.139);
  beam(g,timber,V(x,.02,.41),V(x,.986,-.168),.139);
  block(g,iron,x,.762,0,.169,.156,.422);
  block(g,red,x,.923,0,.163,.121,.467);
 }
 tileBlock(g,timber,0,.66,0,2.591,.38,.147,1.09);
 tileBlock(g,darkWood,0,.237,0,2.395,.16,.128);
 block(g,stripe,0,.83,.089,2.52,.048,.034);
 block(g,stripe,0,.465,.09,2.52,.047,.034);
 for(let k of [-1,1])for(let i=-1;i<=1;i++)beam(g,clothLight,V(i*.674,.762,.09),V(i*.674+k*.192,.534,.09),.068,.038);
}
const fenceProto=build(null,barricade);
const barriers=Array.from({length:6},()=>{
 let o=fenceProto.clone();scene.add(o);o.visible=false;return o;
});
const course=[];
function row(s,xs,kind='enemy'){for(let x of xs)course.push({s,x,kind,seed:rand(0,TAU),done:false,hit:false})}
// 开局留出熟悉时间，中段练习绕行，越过整排木障的落点处保证留有余地。
[
 [49,0],[85,-2.7],[122,-2.7,2.7],[180,0],[211,2.75],[248,0,-2.8],[285,-2.8],[338,2.67],[363,0],[405,0,2.7],[452,-2.75],[491,0],[517,2.74],[574,-2.72,0],
 [636,0],[670,2.75],[695,2.75],[720,0],[774,-2.8],[801,0,2.74],[831,0],[871,-2.68],[920,0,2.72],[951,0],[983,0],[1039,-2.74],[1065,-2.74,2.74],[1094,0],[1122,2.74],[1178,0],
 [1215,0],[1245,2.72],[1275,0],[1303,-2.74,2.74],[1357,-2.72],[1383,0],[1416,2.72],[1456,-2.72,0],[1485,-2.73],[1540,2.68],[1569,0],[1601,-2.74,2.74],[1631,0],[1688,2.77],[1713,0],[1737,-2.74],[1761,0],[1785,0]
].forEach(([s,...xs])=>row(s,xs));
for(const [s,...xs] of [[151,-2.74],[311,-2.66,0],[430,0,2.7],[545,-2.69,0,2.69],[748,0,2.7],[895,-2.72,0],[1010,-2.69,0,2.69],[1148,2.69,0],[1330,0,2.69],[1437,2.69],[1510,-2.69,0,2.69],[1658,-2.69,0]])row(s,xs,'barrier');
course.sort((a,b)=>a.s-b.s);
const totalTargets=course.filter(e=>e.kind==='enemy').length;
const dustMap=painting(128,128,(q,w,h)=>{
 for(let i=0;i<42;i++){
  const x=rand(31,97),y=rand(34,94),r=rand(9,32);
  const c=q.createRadialGradient(x,y,1,x,y,r);c.addColorStop(0,'#ffffff35');c.addColorStop(1,'#ffffff00');q.fillStyle=c;q.fillRect(0,0,128,128);
 }
});
const dustMat=new T.SpriteMaterial({map:dustMap,color:0xe0b884,transparent:true,depthWrite:false,opacity:.46});
const clouds=Array.from({length:28},()=>{
 const o=new T.Sprite(dustMat.clone());o.visible=false;scene.add(o);return {o,v:V(),life:0,age:0};
});
let dustId=0;
function kickDust(pos,big=0){
 const c=clouds[dustId++%clouds.length];c.o.position.copy(pos);c.o.visible=true;c.age=0;
 c.size=rand(.46,1.12)+big*.5;c.life=rand(.47,.92)+big*.22;c.v.set(rand(-1.22,1.22),rand(.5,1.03)+big*.5,rand(.84,2.62));c.o.material.rotation=rand(-PI,PI);
 c.o.material.color.set(pos.z>-bridgeStart?0xe7bc86:0xc7b9a4);c.o.material.opacity=.18;
}
const grit=Array.from({length:82},(_,i)=>{
 const o=mesh(scene,boxGeo,[gilt,red,ox,hide,rim][i%5],0,0,0,false);o.visible=false;return {o,v:V(),a:0,life:0};
});
let shardId=0;
function burst(pos,wood){
 for(let i=0;i<26;i++){
  const p=grit[shardId++%grit.length];p.o.visible=true;p.life=rand(.38,.97);p.a=0;p.o.position.copy(pos);
  p.v.set(rand(-6.5,6.5),rand(.9,7.75),rand(-18,3.3));p.o.scale.set(rand(.013,.054),rand(.016,.06),rand(.027,wood?.523:.173));
  p.o.material=wood?pick([timber,darkWood,rim]):pick([red,gilt,ox,lightGold,hide]);
 }
 for(let j=0;j<6;j++)kickDust(pos.clone().add(V(rand(-.37,.37),-.44,0)),1.2);
}
function particles(dt){
 for(const p of grit)if(p.o.visible){
  p.a+=dt;p.v.y-=dt*18;p.o.position.addScaledVector(p.v,dt);p.o.rotation.x+=dt*12.3;p.o.rotation.z+=dt*6.3;
  if(p.a>p.life||p.o.position.y<roadY(-p.o.position.z))p.o.visible=false;
 }
 for(const c of clouds)if(c.o.visible){
  c.age+=dt;const u=c.age/c.life;
  if(u>1){c.o.visible=false;continue}
  c.o.position.addScaledVector(c.v,dt);c.o.material.opacity=.51*sin(PI*u)*min(1,c.size);
  c.o.scale.setScalar(c.size*(.48+1.9*u));c.o.material.rotation+=dt*.51;
 }
}
const keys=new Set();
let state='load',beforePause='ride',helpOpen=false,camMode=0;
let s=0,x=0,vx=0,speed=0,alt=0,vz=0,lean=0,turn=0,timer=0,modeTime=0;
let energy=60,exhaust=false,dashing=false,power=0,stun=0,kick=0,slam=0,flash=0,slow=0;
let score=0,chain=0,highChain=0,knocks=0,topSpeed=0,mistakes=0,comboLife=0,stage=0,chapterLife=0,quickHint='',quickLife=0,jumpBuffer=0;
let currentBest=0,canSave=true,hitSide=0,lastHoof=-1;
const stages=['丹枫古道','栖云长桥','雁回关'],scoreFmt=n=>Math.round(n).toLocaleString('en-US');
try{currentBest=Number(localStorage.getItem('tachen.yan.v2'))||0}catch{canSave=false}
const changeState=m=>{
 state=m;ui.dataset.state=m;modeTime=0;
 $('modal').hidden=m!=='pause';$('results').hidden=m!=='final';
};
function resetGame(){
 s=x=vx=speed=alt=vz=lean=turn=timer=modeTime=0;
 energy=65;dashing=false;exhaust=false;power=stun=kick=slam=flash=slow=0;
 score=chain=highChain=knocks=topSpeed=mistakes=comboLife=stage=chapterLife=quickLife=jumpBuffer=0;
 lastHoof=-1;hitSide=0;speedRatio=0;
 for(const f of course){f.hit=f.done=false;f.flight=0}
 for(const c of [...clouds,...grit])c.o.visible=false;
 mixer.stopAllAction();Object.entries(motions).forEach(([n,a])=>{a.reset().setEffectiveWeight(n==='Idle'?1:0).play()});
 $('chapter').style.opacity=0;$('gain').className='';$('gain').replaceChildren();$('fx').style.opacity=0;$('prompt').style.opacity=0;
 keys.clear();clearTouch();initCombat();updateSchool();showGuide(false);setHud();resetLens();
}
function startRun(again=false){
 unlockSound();resetGame();changeState(again?'ride':'intro');
 if(again){speed=14;toast('撞飞红标敌人 · 连击提速',3.5);chapter(0)}
 playEvent('begin');
}
function home(){
 resetGame();changeState('home');camMode=0;resetLens();showActors();
}
function pauseGame(){
 if(helpOpen){showGuide(false);return}
 if(state==='pause'){const t=pauseMark;changeState(beforePause);modeTime=t;unlockSound();return}
 if(state!=='ride'&&state!=='intro')return;
 beforePause=state;pauseMark=modeTime;changeState('pause');keys.clear();jumpBuffer=0;clearTouch();
}
let pauseMark=0;
function chapter(i){
 if(i>0&&stage!==i)checkpoint(i);
 stage=i;$('chapter').textContent=stages[i];chapterLife=2.6;
}
function toast(msg,seconds=1.7){quickHint=msg;quickLife=seconds}
function displayImpact(label,sub,positive){
 const el=$('gain');el.style.left=positive&&hitSide>0?'29%':'63%';el.replaceChildren();el.append(document.createTextNode(label));
 const text=document.createElement('small');text.textContent=sub;el.append(text);
 el.className='';void el.offsetWidth;el.className=positive?'show':'loss show';
}
function smack(f,magic=false){
 if(!magic)gainFocus(12);
 f.hit=f.done=true;f.flight=0;
 f.direction=abs(f.x-x)>.13?Math.sign(f.x-x):(sin(f.seed)>0?-1:1);
 f.flyV=rand(6.86,8.48);f.lateral=rand(4.8,7.12);
 f.travel=magic?speed*.81:speed*.92+6.6;f.launch=roadY(f.s);
 comboLife=4.4;chain++;highChain=max(highChain,chain);knocks++;
 const add=100+min(10,chain-1)*25+(dashing?50:0);score+=add;
 const old=speed;power=min(10.6,power+3.45);speed=min(32,speed+3.6);
 energy=min(100,energy+22);stun=0;exhaust=false;
 kick=magic?.47:1;slow=magic?.085:.198;flash=magic?.45:.88;hitSide=f.direction;
 const point=at(f.s,f.x,.97);burst(point,false);playEvent('hit');
 displayImpact('+'+add,(chain>1?chain+' 连击  ·  ':'')+(speed-old>.4?'+'+round((speed-old)*3.6)+' km/h':'极速'),true);
}
function trip(f){
 if(combat.poise>0||combat.ult){f.hit=f.done=true;burst(at(f.s,f.x,.84),true);score+=50;gainFocus(5);return}
 combat.hp=max(0,combat.hp-7);
 f.hit=f.done=true;chain=comboLife=power=0;stun=1;speed=max(6.4,speed*.49);dashing=false;
 kick=.6;slam=.94;hitSide=0;mistakes++;energy=max(0,energy-9);
 playEvent('wood');burst(at(f.s,f.x,.84),true);
 displayImpact('失速','木障 · 气血 −7',false);
}
function updateProgress(dt){
 modeTime+=dt;
 chapterLife=max(0,chapterLife-dt);quickLife=max(0,quickLife-dt);
 comboLife=max(0,comboLife-dt);if(!comboLife)chain=0;
 slow=max(0,slow-dt);kick=max(0,kick-dt*2.38);flash=max(0,flash-dt*5.4);slam=max(0,slam-dt*1.83);
 const d=dt*(slow>0?.36:1);
 worldClock.t+=d;worldClock.dt=d;
 if(state==='home'){return d}
 if(state==='intro'){
  speed=13.8*smooth(.55,2.36,modeTime);s+=speed*d;
  if(modeTime>=2.45){changeState('ride');speed=14;chapter(0);toast('撞飞红标敌人 · 连击提速',3.45)}
  return d;
 }
 if(state==='finish'){
  speed=damp(speed,modeTime<.79?8:0,4.31,d);s+=speed*d;
  vx=damp(vx,0,6,d);lean=damp(lean,0,5,d);turn=damp(turn,0,5,d);
  x=damp(x,0,1.8,d);alt=max(0,alt-3*d);
  if(modeTime>=1.64&&modeTime-dt<1.64){noise(745,.26,.94);stringNote(15,.115);stringNote(19,.128,.18)}
  if(modeTime>=3.67&&modeTime-dt<3.67){playEvent('land');kickDust(at(s+.86,0,.119),1)}
  if(modeTime>4.19)complete();
  return d;
 }
 if(state!=='ride')return 0;
 timer+=dt;
 const move=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 const pressed=keys.has('KeyW')||keys.has('ArrowUp')||keys.has('ShiftLeft')||keys.has('ShiftRight');
 if(!pressed||energy>19)exhaust=false;
 let boosting=pressed&&!exhaust&&energy>0&&stun<.31;
 if(boosting&&!dashing)playEvent('boost');
 dashing=boosting;
 if(dashing){energy=max(0,energy-25*d);if(energy<=0)exhaust=true}
 else energy=min(100,energy+4.5*d);
 stun=max(0,stun-1.49*d);power=max(0,power-1.26*d);
 const base=14.28+.37*stage;
 speed=damp(speed,(base+power+(dashing?5.68:0))*(1-.56*stun),dashing?5.7:2.64,d);
 vx=damp(vx,move*(8.58+.042*speed)*(alt>.08?.78:1),move?12:17,d);
 x+=vx*d;if(abs(x)>3.83){x=clamp(x,-3.83,3.83);vx=0}
 lean=damp(lean,clamp(vx*.124+(roadYaw(s)-roadYaw(s+8))*1.35,-1,1),8,d);
 turn=damp(turn,atan2(vx,max(5,speed))*.81,9,d);
 if(jumpBuffer>0&&alt<=.002&&vz<=0){
  vz=7.25;jumpBuffer=0;playEvent('jump');
  kickDust(at(s, x,.16),.6);
 }
 jumpBuffer=max(0,jumpBuffer-d);
 if(alt>0||vz>0){
  vz-=17.7*d;alt+=vz*d;
  if(alt<=0){
   alt=vz=0;slam=max(slam,.29);playEvent('land');kickDust(at(s,x,.117),1.3);
  }
 }
 const oldS=s;s+=speed*d;topSpeed=max(topSpeed,speed*3.6);
 combatTick(d);if(state!=='ride')return d;
 for(const f of course){
  if(f.hit&&f.kind==='enemy'){f.flight+=d;continue}
  if(f.done||f.s>s+2.25)continue;
  const ds=f.s-s,dx=abs(f.x-x);
  if(f.kind==='enemy'){
   if(ds<1.51&&ds>-.67&&dx<1.23&&alt<1.04){smack(f);topSpeed=max(topSpeed,speed*3.6)}
   if(ds<-.69)f.done=true;
  }else if(ds<.84&&oldS<f.s+.27){
   if(dx<1.54&&alt<.36&&vz<2){
    trip(f);
    for(const other of course)if(other!==f&&other.s===f.s&&other.kind==='barrier')other.done=true;
   }else if(ds<-.18)f.done=true;
  }
 }
 if(combat.hp<=0){loseRound('气血耗尽');return d}
 if(s>=bridgeStart&&stage===0){chapter(1);playEvent('stage')}
 if(s>=townStart&&stage===1){chapter(2);playEvent('stage')}
 if(s>=pathLength){
  changeState('finish');duel=null;combat.air=null;combat.ult=null;combat.swingTime=0;clearArts();dashing=false;slow=0;chapterLife=0;keys.clear();playEvent('finish');
 }
 return d;
}
function complete(){
 changeState('final');const best=score>currentBest;
 if(best){currentBest=score;try{localStorage.setItem('tachen.yan.v2',String(currentBest))}catch{canSave=false}}
 $('total').textContent=scoreFmt(score);$('record').textContent=best?'新纪录　·　'+(canSave?'本机最佳':'本次最佳'):(canSave?'本机最佳　':'本次最佳　')+scoreFmt(currentBest);
 $('rank').textContent=score>=17400?'绝骑 · 千里追风':score>=11500?'神速 · 踏尘无影':score>=6800?'破阵 · 疾风过关':'孤骑 · 山河一程';
 put('battleTally','骑战命中 '+combat.rivalHits+'　·　离鞍命中 '+combat.airHits+'　·　绝技 '+combat.ultCount);$('hits').textContent=knocks;$('chain').textContent=highChain;$('top').textContent=round(topSpeed);
 $('time').textContent=floor(timer/60)+'′'+String(floor(timer%60)).padStart(2,'0')+'″';
}
function showActors(){
 let gi=0,bi=0;
 for(const f of course){
  const d=f.s-s;
  if(d>94)break;
  if(f.kind==='barrier'){
   if(f.hit||d< -8||bi>=barriers.length)continue;
   const b=barriers[bi++];b.visible=true;b.position.copy(at(f.s,f.x));b.rotation.y=roadYaw(f.s);continue;
  }
  if((f.hit?f.flight>1.52:d< -7)||gi>=guards.length)continue;
  const a=guards[gi++],t=f.flight,w=worldClock.t,cycle=w*5.8+f.seed;
  let fly=f.hit,rad=fly?f.direction:0;
  const approach=clamp(d-4,0,56)*.137,walk=smooth(3.75,7.5,d),gait=approach*3.9+f.seed;
  let dist=f.s+(fly?f.travel*t-4.7*t*t:approach),off=f.x+(fly?rad*f.lateral*t:.19*sin(gait*.5)*walk);
  a.root.visible=true;a.root.position.copy(at(dist,off));a.root.rotation.y=roadYaw(dist)+(fly?rad*1.57*t:clamp((x-f.x)/(3+max(0,d)),-.43,.43));
  let height=fly?max(-.48,t*(f.flyV-6.91*t)+f.launch-roadY(dist)):0;
  a.body.scale.set(.96,1.055,1);a.body.position.set(0,.897+height+(fly?0:.014*sin(cycle)+.033*abs(sin(gait))*walk),0);
  a.body.rotation.set(fly?-min(4.76,4.1*t):.149+.038*sin(cycle),fly?0:.24*sin(f.seed)+walk*.156*sin(gait),fly?-rad*4.79*t:.047*sin(cycle));
  a.shade.material.opacity=.81/(1+max(0,height)*2.1);
  a.mark.visible=!fly&&d>2.65&&d<78;
  a.mark.position.y=2.38+.047*sin(cycle)+max(0,d-13)*.018;
  a.mark.scale.setScalar(.39+.022*max(0,d-4));
  for(let j=0;j<2;j++){
   let k=j*2-1;
   a.legs[j].rotation.set(fly?-1.13*k*sin(t*4.2):.216*k*(1-walk)+.53*k*sin(gait)*walk,0,fly?k*(.44+.36*sin(t*8)):.053*k);
   a.arms[j].rotation.set(fly?1.53*sin(t*8+k):-.83+.58*k-.46*k*sin(gait)*walk,0,fly?k*(1.8+sin(t*6)):k*(.067+.31*smooth(14,2,d))+sin(f.seed)*.121);
  }
 }
 while(gi<guards.length)guards[gi++].root.visible=false;
 while(bi<barriers.length)barriers[bi++].visible=false;
}
function put(id,v){const node=$(id),out=String(v);if(node.textContent!==out)node.textContent=out}
function setHud(){
 put('score',scoreFmt(score));if($('streak').hidden!==(chain<2))$('streak').hidden=chain<2;put('combo',chain);
 if(chain>1)$('decay').style.transform='scaleX('+clamp(comboLife/4.4)+')';
 put('speed',round(speed*3.6));put('section',stages[stage]);put('remain','距关 '+max(0,Math.ceil(pathLength-s))+' 米');
 $('energy').style.transform='scaleX('+energy/100+')';put('boostLabel',dashing?'疾驰中':exhaust?'蓄力中':'疾驰');
 $('route').style.width=clamp(s/pathLength)*100+'%';
 $('fx').style.opacity=stun*.71;
 $('chapter').style.opacity=chapterLife>0&&state!=='pause'?min(1,chapterLife*2,(2.6-chapterLife)*3):0;
 let msg=quickLife>0?quickHint:'';
 if(state==='ride'){
  const ahead=course.filter(f=>f.kind==='barrier'&&!f.done&&f.s>s&&f.s-s<max(21,speed*1.71));
  if(ahead.length){
   const wait=(ahead[0].s-s)/max(1,speed);
   if(!alt){
    if(wait<.66)msg=touch?'现在跳跃':'现在按空格跳跃';
    else msg=ahead.length>2?'前方横障 · 准备跳跃':'前方木障 · 绕行或跳跃';
   }else msg='';
  }else if(s>62&&s<116)msg=onGlass()?'按住连招 · 三段追击':'按住 J 发动三段连招';
  else if(!duel&&s>480&&s<516&&!onGlass()&&!dashing)msg='按住 Shift 疾驰';
 }
 msg=renderCombat(msg);
 if($('prompt').textContent!==msg)$('prompt').textContent=msg;$('prompt').style.opacity=msg?1:0;
}
// 浏览器实时合成风声、四拍蹄声和五声音阶的拨弦，不向外请求音频或麦克风。
let soundOn=true,audio=null,master,windGain,windFilter,nBuf,nextBeat=0,beat=0;
function unlockSound(){
 if(!soundOn)return;
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){$('sound').hidden=true;return}
   audio=new AC();master=audio.createGain();master.gain.value=.62;
   const compressor=audio.createDynamicsCompressor();compressor.threshold.value=-13;compressor.ratio.value=4;
   master.connect(compressor);compressor.connect(audio.destination);
   nBuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
   const a=nBuf.getChannelData(0),seed=rng(21389);for(let i=0;i<a.length;i++)a[i]=seed()*2-1;
   const wind=audio.createBufferSource();wind.buffer=nBuf;wind.loop=true;
   windFilter=audio.createBiquadFilter();windFilter.type='bandpass';windFilter.frequency.value=680;windFilter.Q.value=.68;
   windGain=audio.createGain();windGain.gain.value=.015;
   wind.connect(windFilter);windFilter.connect(windGain);windGain.connect(master);wind.start();
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  master.gain.setTargetAtTime(.62,audio.currentTime,.055);
 }catch{soundOn=false;audio=null;$('sound').hidden=true}
}
function noise(f,v,len,offset=0,sharp=.8){
 if(!audio||!soundOn)return;
 const t=audio.currentTime+offset,b=audio.createBufferSource(),g=audio.createGain(),q=audio.createBiquadFilter();
 b.buffer=nBuf;q.type='bandpass';q.frequency.value=f;q.Q.value=sharp;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 b.connect(q);q.connect(g);g.connect(master);b.start(t,(t*7.941)%1.02);b.stop(t+len+.04);
}
function tone(a,b,vol,dur,offset=0,type='sine',attack=.006){
 if(!audio||!soundOn)return;
 const t=audio.currentTime+offset,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(max(12,b),t+dur*.88);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.04);
}
function stringNote(n,v,offset=0){
 let hz=146.83*pow(2,n/12);tone(hz*1.003,hz,v,1.82,offset);tone(hz*2,hz*1.99,v*.29,.97,offset);
 tone(hz*3.003,hz*2.998,v*.13,.59,offset);tone(hz,hz*.999,v*.17,1.94,offset+.248);
 noise(3600,.024,.08,offset);
}
function playEvent(n){
 if(!soundOn||!audio)return;
 if(n==='hit'){
  tone(155,38,.47,.37);tone(76,29,.34,.47,.024);noise(485,.85,.29);noise(3400,.34,.16,.027);stringNote([12,15,17,19,22][(chain-1)%5],.117,.075);
 }else if(n==='wood'){
  tone(118,35,.53,.38);noise(520,.98,.48);noise(1600,.71,.28,.065);tone(230,72,.22,.17,.12,'triangle');
 }else if(n==='jump'){noise(990,.37,.49);tone(94,146,.12,.19)}
 else if(n==='land'){tone(122,31,.44,.36);noise(399,.68,.32)}
 else if(n==='boost'){noise(1100,.38,.91);tone(51,151,.095,.58,0,'sine',.081)}
 else if(n==='stage'||n==='begin'||n==='finish'){
  [0,7,12,14,19,24].slice(0,n==='finish'?6:4).forEach((note,i)=>stringNote(note,.135,i*.159));tone(81,32,.4,1.2);
 }else if(n==='tap')stringNote(19,.052);
}
function footfall(){
 const phase=motions.Gallop.time/.5;
 const i=phase<.17?0:phase<.34?1:phase<.63?2:3;
 if(lastHoof===i||speed<6.3||alt>.05){lastHoof=i;return}
 lastHoof=i;
 const hard=s>bridgeStart,f=hard?149:91,g=i===1||i===3?.8:1;
 tone(f*(1+.03*i),hard?64:43,.228*g,.154,0,'sine');
 noise(hard?1035:552,.19*g,.115);noise(2375,.063*g,.088,.019);
 const v=hoofs[i].getWorldPosition(V());v.y=roadY(-v.z)+.104;kickDust(v,dashing?.41:.1);
}
function soundtrack(dt){
 if(!audio||!soundOn)return;
 const quiet=state==='pause'||state==='lost'||state==='final'||helpOpen;
 windGain.gain.setTargetAtTime(quiet?.003:.016+.0042*speed,audio.currentTime,.08);
 windFilter.frequency.setTargetAtTime(202+speed*31+42*sin(worldClock.t),audio.currentTime,.17);
 if(quiet)return;
 nextBeat-=dt;
 if(nextBeat<=0){
  const row=[0,null,7,12,14,null,12,null,7,5,3,null,0,null,-5,null,0,3,7,null,12,15,14,7,5,null,7,3,0,null,null,null];
  const v=row[beat%row.length];if(v!==null)stringNote(v,.064+speed*.0006);
  if(beat%8===0)tone(73.41,72.9,.085,4.11,0,'sine',.142);
  if(speed>9&&beat%4===0)tone(77,35,.131,.57);
  beat++;nextBeat=clamp(.66-speed*.0108,.325,.72);
 }
}
await loadStep(88,'战马就绪');
