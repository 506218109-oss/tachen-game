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
 // 巡骑戴斗笠，便于从侧面判断朝向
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
// 同场竞技的骑手只在马背上出现，每名骑手使用可独立旋转的躯干和四肢。
function saddleRider(parent){
 const root=group(parent),body=group(root),tor=guardTorso.clone(),legs=[],arms=[];
 body.add(tor);
 for(let i=0;i<2;i++){
  const k=i*2-1,l=guardLegs[i].clone(),a=guardArms[i].clone();
  l.position.set(k*.117,.01,0);a.position.set(k*.222,.387,0);
  legs.push(l);arms.push(a);root.add(l);body.add(a);
 }
 return {root,body,tor,legs,arms};
}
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
const barriers=Array.from({length:9},()=>{
 let o=fenceProto.clone();scene.add(o);o.visible=false;return o;
});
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
const keys=new Set(),held=(...ids)=>ids.some(code=>keys.has(code));
let state='load',beforePause='ride',helpOpen=false,camMode=0;
let s=0,x=0,vx=0,speed=0,alt=0,vz=0,lean=0,turn=0,timer=0,modeTime=0;
let dashing=false,kick=0,slam=0,flash=0,slow=0,stun=0;
let stage=0,chapterLife=0,quickHint='',quickLife=0,race,hitSide=0,lastHoof=-1,runId=0;
const stages=['丹枫古道','栖云长桥','雁回关'],onGlass=()=>touch||innerWidth<=820;
const scoreFmt=n=>Math.round(n).toLocaleString('zh-CN');
const clockFmt=n=>floor(n/60)+'′'+String(floor(n%60)).padStart(2,'0')+'″'+String(floor(100*n)%100).padStart(2,'0');
const placeText=['','第一','第二','第三','第四','第五','第六','第七'];
function put(id,v){const node=$(id),txt=String(v);if(node.textContent!==txt)node.textContent=txt}
function changeState(m){
 state=m;ui.dataset.state=m;modeTime=0;
 $('modal').hidden=m!=='pause';$('results').hidden=m!=='final';
}
function clearKeys(){
 keys.clear();clearTouch();
 if(race){race.player.attackQ=race.player.jumpWait=0}
}
function resetGame(){
 s=x=vx=speed=alt=vz=lean=turn=timer=modeTime=0;
 dashing=false;kick=slam=flash=slow=stun=0;stage=chapterLife=quickLife=0;
 lastHoof=-1;hitSide=0;speedRatio=0;
 for(const c of [...clouds,...grit])c.o.visible=false;
 mixer.stopAllAction();Object.entries(motions).forEach(([n,a])=>{a.reset().setEffectiveWeight(n==='Idle'?1:0).play()});
 $('chapter').style.opacity=0;$('gain').className='';$('gain').replaceChildren();$('fx').style.opacity=0;$('prompt').style.opacity=0;
 race=makeRace(pathLength,42+runId*529);clearKeys();hidePack();showGuide(false);resetLens();redraw=true;
}
function startRun(again=false){
 unlockSound();resetGame();runId++;
 changeState('intro');modeTime=again?1.96:0;
 playEvent('begin');
}
function go(){
 if(state!=='intro')return;
 race.start();changeState('ride');speed=race.player.speed;
 toast(onGlass()?'并排时点左击或右击':'并排时按 J 左击 · K 右击',3.6);
}
function home(){changeState('home');resetGame();camMode=0;setHud()}
let pauseMark=0;
function pauseGame(){
 if(helpOpen){showGuide(false);return}
 if(state==='pause'){const t=pauseMark;changeState(beforePause);modeTime=t;unlockSound();return}
 if(state!=='ride'&&state!=='intro')return;
 beforePause=state;pauseMark=modeTime;changeState('pause');clearKeys();
}
function chapter(i){
 stage=i;put('chapter',stages[i]);chapterLife=1.94;
}
function toast(msg,seconds=1.7){quickHint=msg;quickLife=seconds}
function impact(label,sub,side=1,bad=false){
 const el=$('gain');el.style.left=side<0?'26%':'74%';el.replaceChildren();el.append(document.createTextNode(label));
 const text=document.createElement('small');text.textContent=sub;el.append(text);
 el.className='';void el.offsetWidth;el.className=(bad?'loss ':'')+'show';
}
function raceEvent({type,a,b,side,value}){
 const stats=race.stats,p=race.player;
 if(type==='swing'){
  if(a.id&&b===p){tone(183,96,.116,.244);tone(341,142,.073,.187,.112)}
  else if(!a.id)noise(732,.15,.21);
 }else if(type==='jump'){
  playEvent('jump');kickDust(at(s,x,.16),.6);
 }else if(type==='land'){
  slam=max(slam,.21);playEvent('land');kickDust(at(s,x,.117),1.1);
 }else if(type==='wood'){
  if(abs(b.s-s)<38)burst(at(b.s,b.x,.72),true);
  if(!a.id){playEvent('wood');impact('失速','木障碰撞',-1,true)}
 }else if(type==='cleared'){if(quickLife<.2)toast('跃障　+55',.62)}
 else if(type==='miss'){
  if(stats.misses<3)toast(onGlass()?'靠到对手身旁再出手':'等对手身旁亮起 J 或 K 再出手',1.08);
 }else if(type==='duck')noise(290,.19,.29);
 else if(type==='avoid'){
  stringNote(17,.11);slow=.084;impact('闪身','避开一击　+'+value,side);
 }else if(type==='hurt'||type==='fall'){
  hitSide=-side;slam=.72;stun=.75;kick=.59;
  impact(type==='fall'?'落马':'失衡',type==='fall'?'正在回鞍':'稳鞍 −'+value,-side,true);
  if(type==='fall'){slow=.17;playEvent('wood')}else{tone(132,51,.32,.27);noise(515,.31,.25)}
 }else if(['shoulder','connect','knock'].includes(type)){
  const fall=type==='knock';
  kick=fall?1:.59;slow=fall?.16:.06;flash=fall?.39:.12;hitSide=side;
  impact(fall?'击落':type==='shoulder'?'侧撞':stats.chain>1?stats.chain+' 连击':'命中',b.name+'　+'+value+'　提速',side);
  playEvent('hit');impactDust(a,b,fall);
 }else if(type==='tumble'&&abs(s-a.s)<10)kickDust(at(a.s,a.x,.32),1);
}

function updateProgress(dt){
 modeTime+=dt;chapterLife=max(0,chapterLife-dt);quickLife=max(0,quickLife-dt);
 slow=max(0,slow-dt);kick=max(0,kick-dt*3.97);flash=max(0,flash-dt*4.81);slam=max(0,slam-dt*1.97);stun=max(0,stun-dt*1.86);
 const d=dt*(slow>0?.43:1);
 worldClock.t+=d;worldClock.dt=d;
 if(state==='home')return d;
 if(state==='intro'){
  if(modeTime>=2.93)go();
  return d;
 }
 if(state==='finish'){
  // 冲线即锁定名次。其他马继续跑出画面，镜头回望时不把它们凭空收走。
  for(const r of race.riders)if(r.id){
   r.speed=damp(r.speed,r.s>pathLength+15?7:18,2.7,d);
   r.s+=d*r.speed;r.x=damp(r.x,r.x<0?-2.79:2.79,2.2,d);
   r.height=max(0,r.height-4*d);r.hurt=0;r.turn*=.97;r.attack=null;
   r.down=max(0,r.down-d);
  }
  speed=damp(speed,modeTime<.79?8:0,4.31,d);s+=speed*d;
  vx=damp(vx,0,6,d);lean=damp(lean,0,5,d);turn=damp(turn,0,5,d);
  x=damp(x,0,1.8,d);alt=max(0,alt-3*d);
  if(modeTime>=1.64&&modeTime-dt<1.64){noise(745,.26,.94);stringNote(15,.115);stringNote(19,.128,.18)}
  if(modeTime>=3.67&&modeTime-dt<3.67){playEvent('land');kickDust(at(s+.86,0,.119),1)}
  if(modeTime>4.19)complete();
  return d;
 }
 if(state!=='ride')return 0;
 const p=race.player,prev=p.sprinting;
 race.step(d,{left:held('KeyA','ArrowLeft'),right:held('KeyD','ArrowRight'),
  sprint:held('KeyW','ShiftLeft','ShiftRight','ArrowUp'),brake:held('KeyS','ArrowDown'),
  leftHit:held('KeyJ'),rightHit:held('KeyK')});
 s=p.s;x=p.x;vx=p.dx;speed=p.speed;timer=race.time;alt=p.height;vz=p.vz;
 lean=p.tilt;turn=p.turn;dashing=p.sprinting;
 if(dashing&&!prev)playEvent('boost');
 for(const e of race.events)raceEvent(e);
 race.events.length=0;
 if(s>=bridgeStart&&stage===0){chapter(1);playEvent('stage')}
 if(s>=townStart&&stage===1){chapter(2);playEvent('stage')}
 if(race.finished){
  p.down=0;p.hurt=0;p.evade=0;p.tilt=0;
  changeState('finish');dashing=false;slow=0;chapterLife=0;clearKeys();playEvent('finish');
  put('chapter',placeText[p.rank]+'名');chapterLife=1.62;
 }
 return d;
}
function complete(){
 changeState('final');const p=race.player,t=race.stats;
 let record,better=false;
 try{
  const saved=JSON.parse(localStorage.getItem('tachen.race.v3')||'null');
  better=!saved||saved.rank>p.rank||saved.rank===p.rank&&saved.time>p.finish;
  record=better?{rank:p.rank,time:p.finish}:saved;
  if(better)localStorage.setItem('tachen.race.v3',JSON.stringify(record));
 }catch{record=null}
 put('rank','雁回关　·　'+(p.rank===1?'一骑绝尘':p.rank<=3?'跻身三甲':'抵达终点'));
 put('resultTitle',placeText[p.rank]+'名');
 put('total',clockFmt(p.finish));
 put('record',record?(better?'本机新纪录':'本机最佳　'+placeText[record.rank]+'名　'+clockFmt(record.time)):'本次已完成');
 put('battleTally','得分 '+scoreFmt(t.score)+'　·　侧撞 '+t.checks+'　·　闪身 '+t.blocks+'　·　落马 '+t.falls);
 put('hits',t.hits);put('chain',t.outs);put('top',round(t.peak));put('time',t.maxChain);
 const result=$('raceOrder');result.replaceChildren();
 for(const r of race.order){
  const item=document.createElement('span');
  if(!r.id)item.className='you';
  item.textContent=r.rank+' '+r.name;result.append(item);
 }
}
function showActors(){
 let bi=0;
 if(state!=='home')for(const f of race.posts){
  const d=f.s-s;
  if(f.broken||d< -7||d>101||bi>=barriers.length)continue;
  const b=barriers[bi++];b.visible=true;b.position.copy(at(f.s,f.x));b.rotation.y=roadYaw(f.s);
 }
 while(bi<barriers.length)barriers[bi++].visible=false;
}
function setHud(){
 const r=race.player,q=race.stats,mobile=onGlass();
 put('count',state==='intro'&&modeTime>.54?max(1,Math.ceil((2.93-modeTime)/.8)):'');
 put('place',r.rank);put('riders','/ '+race.riders.length);put('score',scoreFmt(q.score));
 put('speed',round(speed*3.6));put('section',stages[stage]);
 const first=r.rank===1,next=race.order[first?1:r.rank-2],gap=round(abs(next.s-r.s));
 const lead=next.finish!==null?'前骑已冲线':gap<1?'并驾齐驱':(first?'领先 ':'距前骑 ')+gap+' 米';
 put('remain','终点 '+max(0,Math.ceil(pathLength-s))+' 米 · '+lead);
 $('energy').style.transform='scaleX('+r.stamina/100+')';
 put('boostLabel',r.down?'回鞍中':r.brake?'收缰':r.boost?'借势提速':dashing?'疾驰中':r.draft?'跟驰蓄力':r.tired?'回力中':'马力');
 $('route').style.width=clamp(s/pathLength)*100+'%';
 $('fx').style.opacity=stun*.72;
 const showChapter=state==='finish'||(!race.nearby(r,-1,.48)&&!race.nearby(r,1,.48));
 $('chapter').style.opacity=chapterLife>0&&state!=='pause'&&showChapter?min(1,chapterLife*2,(2.62-chapterLife)*3):0;
 const guard=r.evade?'闪身':r.guardWait>0?r.guardWait.toFixed(1)+'s':'俯身';
 put('guardLabel',guard);put('touchGuard',guard);
 for(let i=0;i<3;i++)$('pip'+i).classList.toggle('lit',r.balance>i);
 for(const [k,id] of [[-1,'l'],[1,'r']]){
  const available=!!race.nearby(r,k)&&!r.down&&!r.evade&&alt<.53;
  $(id+'Key').classList.toggle('can',available);$(id+'Touch').classList.toggle('can',available);
 }
 let msg=quickLife>0?quickHint:'';
 const gate=race.gates[r.next],delta=gate?(gate.s-r.s)/max(6,speed):Infinity;
 const conflict=gate&&gate.posts.some(o=>!o.broken&&abs(o.x-r.x)<1.51);
 const warning=race.riders.find(b=>b.attack?.target===0&&!b.attack.fired&&abs(b.s-s)<1.47&&abs(b.x-x)<2);
 if(r.down)msg='落马 · 自动回鞍';
 else if(conflict&&delta<1.7&&alt<.1){
  msg=delta<.69?(mobile?'现在跳跃':'现在按空格跳跃'):gate.xs.length===3?'横障 · 准备跳跃':'前方木障 · 绕行或跳跃';
 }else if(warning&&!r.evade)msg=(warning.x<x?'左':'右')+'侧来袭 · '+(mobile?'点俯身闪避':'按 L 俯身闪避');
 else if(!msg&&s>58&&s<98)msg=mobile?'按住疾驰超车 · 收缰可减速':'按住 Shift 疾驰 · S 收缰减速';
 else if(!msg&&s>147&&s<182)msg='并排时横移侧撞 · 疾驰撞击更强';
 else if(!msg&&s>219&&s<255)msg='跟在前马身后可快速恢复马力';
 else if(!msg&&s>1710&&s<1762)msg='最后冲刺';
 put('prompt',msg);$('prompt').style.opacity=msg?1:0;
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
  tone(155,38,.47,.37);tone(76,29,.34,.47,.024);noise(485,.85,.29);noise(3400,.34,.16,.027);stringNote([12,15,17,19,22][max(0,race.stats.chain-1)%5],.117,.075);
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
 const quiet=state==='pause'||state==='final'||helpOpen;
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
