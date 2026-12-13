// 远近两档马匹。将同一 UV 区间中相邻的顶点合并，只重建索引，保留权重、骨架和步态。
const lightModels=new Map();
function simplifyHorse(original,coat,cell){
 const id=original.uuid+'#'+cell;
 if(lightModels.has(id))return lightModels.get(id);
 const g=new T.BufferGeometry(),src=original.attributes,pos=src.position,uv=src.uv;
 const remap=new Uint32Array(pos.count),seen=new Map(),idx=[];
 for(let i=0;i<pos.count;i++){
  let key=floor((pos.getX(i)+2)/cell)*1024+floor((pos.getY(i)+2)/cell);
  key=key*1024+floor((pos.getZ(i)+2)/cell);
  if(coat)key=key*400+floor(uv.getX(i)*12)*16+floor(uv.getY(i)*12);
  if(!seen.has(key))seen.set(key,i);
  remap[i]=seen.get(key);
 }
 // 合并顶点后，薄片上重叠的三角形只画一次。保留相反的朝向，避免背面出现空洞。
 const arr=original.index?.array,faces=new Set();
 for(let i=0;i<(arr?.length??pos.count);i+=3){
  const a=remap[arr?arr[i]:i],b=remap[arr?arr[i+1]:i+1],c=remap[arr?arr[i+2]:i+2];
  if(a===b||a===c||b===c)continue;
  const first=min(a,b,c),second=first===a?b:first===b?c:a,third=first===a?c:first===b?a:b;
  const key=(first*pos.count+second)*pos.count+third;
  if(!faces.has(key)){idx.push(a,b,c);faces.add(key)}
 }
 for(const k of Object.keys(src))g.setAttribute(k,src[k]);
 g.setIndex(idx);lightModels.set(id,g);return g;
}
function prepareRival(h,i){
 const root=group(scene),seat=group(h.getObjectByName('Spine'),0,.296,.005),body=saddleRider(seat),skins=[];
 const mx=new T.AnimationMixer(h),anim={};
 for(const clip of gltf.animations)if(['Idle','Trot','Gallop'].includes(clip.name)){
  const a=mx.clipAction(clip);a.play();a.time=clip.duration*(i+.5)/6;a.setEffectiveWeight(clip.name==='Idle'?1:0);anim[clip.name]=a;
 }
 h.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const part=o.material.name,big=part==='Coat'||part==='Hair',coat=part==='Coat';
  const near=big?simplifyHorse(o.geometry,coat,coat?.019:.0125):o.geometry;
  const far=big?simplifyHorse(o.geometry,coat,coat?.049:.029):o.geometry;
  skins.push({o,part,near,far});o.castShadow=coat;
 });
 root.add(h);root.visible=false;
 const shadow=shadowBlob(scene,1.6,3.27,.041,contactMaterial.clone());
 const weave=painting(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#c0bfbc';ctx.fillRect(0,0,w,h);
  const seed=rng(99+i);
  for(let n=0;n<2200;n++){
   ctx.fillStyle=seed()<.4?'#15121623':'#f2ead116';
   ctx.fillRect(seed()*w,seed()*h,seed()+.27,2+seed()*18);
  }
  for(const x of [8,15,241,248]){
   ctx.fillStyle='#3836378e';ctx.fillRect(x,0,2,h);
  }
  ctx.strokeStyle='#efe0c590';ctx.lineWidth=2;ctx.beginPath();ctx.arc(128,83,41,0,TAU);ctx.stroke();
  ctx.font='56px serif';ctx.fillStyle='#e1cfa9cf';ctx.textAlign='center';ctx.fillText(['砚','羽','秋','飞','川','雷'][i],128,102);
 });
 weave.colorSpace=T.SRGBColorSpace;
 const clothMat=std(0x813925,{map:weave,roughness:.85,side:T.DoubleSide,bumpMap:fabric,bumpScale:.003});
 const decor=build(seat,g=>{
  oval(g,strap,0,.02,0,.355,.133,.44);
  for(const k of [-1,1]){
   path(g,hide,[[k*.29,.002,.206],[k*.429,-.292,.158],[k*.37,-.57,.062],[0,-.7,.03]],.03,10);
   path(g,clothMat,[[0,.091,k*.27],[.246,.062,k*.265],[.38,-.24,k*.26]],.025,8);
   path(g,clothMat,[[0,.091,k*.27],[-.246,.062,k*.265],[-.38,-.24,k*.26]],.025,8);
  }
 });
 body.root.scale.setScalar(1.055);body.root.position.y=.158;
 const cape=cloth(body.body,clothMat,24,13,(u,v,t,q,r)=>{
  v-=v**6*.134*hash(i*19+u*24);
  const a=u*2-1,b=1-.18*abs(a),w=sin(8*v-t*(4+6*q)+5*u+i);
  return [a*(.276+.153*v)+v*(.21*r+.073*w),
   .412-.04*a*a-v*(.891-.39*q)*b+.061*v*w+.028*cos(a*14+v*3),
   -.15-.18*sin(PI*v)-v*(.39+.49*q)*b+.02*sin(a*17+v*2)+.13*v*sin(u*9+i)];
 });
 const band=build(body.body,g=>{
  oval(g,clothMat,0,.734,.011,.252,.077,.25);
  oval(g,clothMat,0,.44,-.03,.244,.087,.129);
  for(const k of [-1,1]){
   path(g,clothMat,[[k*.22,.44,.091],[k*.26,.317,.03],[k*.33,.15,-.179]],.044,7);
   path(g,gilt,[[k*.095,.714,-.314],[k*.198,.724,-.241],[k*.31,.705,-.05]],.006,6);
  }
 });
 const rein=build(h.getObjectByName('Head'),g=>{
  for(const k of [-1,1]){
   path(g,strap,[[0,.107,.013],[k*.139,-.065,.061],[k*.133,-.332,.171],[0,-.355,.257]],.013,12);
   ring(g,gilt,k*.119,-.344,.179,.026,.006,0,PI/2);
  }
 });
 const lines=[-1,1].map(k=>({k,draw:dynamicLine(root,strap,.01,4,11)}));
 const label=document.createElement('div');
 label.className='tag';label.innerHTML='<span></span><b></b><i></i>';label.hidden=true;$('targets').append(label);
 return {root,h,seat,body,shadow,mx,anim,skins,cape,clothMat,band,decor,label,lines,rein,head:h.getObjectByName('Head')};
}
const pack=rivals.map(prepareRival);
function hidePack(){
 for(const [j,r] of pack.entries()){
  const stats=race.riders[j+1];
  r.root.visible=r.shadow.visible=false;r.label.hidden=true;
  r.clothMat.color.set(stats.color).multiplyScalar(1.07);
  for(const {o,part} of r.skins)if(part==='Coat'){
   o.material.color.set(stats.coat).multiplyScalar([1.2,2.7,4.8,1.1,3,2.2][j]);
   o.material.roughness=.56;
  }
 }
}
// 同一动作时间轴驱动伸手、回收和重心移动；命中瞬间就是伸手的最高点。
function gesture(r){
 const m=r.attack;
 if(!m)return {sign:0,power:0,draw:0,count:0};
 const draw=m.t<m.prep?sin(PI*clamp(m.t/m.prep*1.52)):0;
 const power=m.t<m.prep?smooth(.42,1,m.t/m.prep):1-smooth(.06,.92,(m.t-m.prep)/(m.total-m.prep));
 return {sign:-m.side,power,draw,count:m.count};
}
function tumble(r,obj,localY){
 obj.position.set(0,localY,0);obj.rotation.set(0,0,0);
 if(!r.down)return;
 const t=2.76-r.down,k=-r.hitSide;
 const fly=smooth(0,.74,t)*(1-smooth(1.94,2.76,t));
 obj.position.set(1.32*k*fly,localY+max(-1.22,3.05*t-6.85*t*t)*(1-smooth(1.94,2.76,t)),-.48*fly);
 obj.rotation.set(-1.42*fly,.86*k*fly,-k*1.83*fly,'YXZ');
}

function drawPack(dt){
 const t=worldClock.t,m=state==='pause'?beforePause:state;
 for(const [i,b] of pack.entries()){
  const a=race.riders[i+1],distance=a.s-s,d=abs(distance),q=clamp((a.speed-1)/16);
  // 起跑镜头从侧面绕回来时才让同场对手入画。
  b.root.visible=m!=='home'&&m!=='final'&&!(m==='intro'&&modeTime<1.17)&&distance> -6.4&&distance<96;
  b.shadow.visible=b.root.visible;
  if(!b.root.visible){b.label.hidden=true;continue}
  const g=b.body,side=a.tilt,angle=roadYaw(a.s),slope=Math.atan(roadY(a.s+.5)-roadY(a.s-.5));
  b.root.position.copy(at(a.s,a.x,a.height+.008));
  b.root.rotation.set(-slope-.13*clamp(a.vz/6,-1,1)*smooth(0,.5,a.height),PI+angle-a.turn,.113*side,'YXZ');
  b.shadow.position.copy(at(a.s,a.x,.05));
  b.shadow.rotation.set(-PI/2-slope,angle,0,'YXZ');b.shadow.material.opacity=.74/(1+2.32*a.height);
  for(const {o,part,near,far} of b.skins){
   const drawFull=part==='Coat'||part==='Hair';
   o.visible=drawFull||d<12;o.castShadow=part==='Coat'&&d<25;
   o.geometry=d<(touch?5.5:9.8)?near:far;
  }
  b.anim.Idle.setEffectiveWeight(1-smooth(0,3,a.speed));
  b.anim.Trot.setEffectiveWeight(smooth(0,3,a.speed)-smooth(5,11,a.speed));
  b.anim.Gallop.setEffectiveWeight(smooth(5,11,a.speed));b.anim.Gallop.timeScale=(.68+.018*a.speed)*(a.height>.1?.46:1);
  b.mx.update(dt);
  const z=gesture(a),fall=a.down>0;
  tumble(a,g.root,.158+.035*sin(b.anim.Gallop.time*TAU/.5));
  const enemy=race.riders[a.attack?.target],bearing=enemy?clamp(atan2(enemy.s-a.s+.08,max(.5,abs(enemy.x-a.x))),-1,1):0;
  g.body.position.set(.26*z.sign*z.power*cos(bearing),.13*z.power,.32*z.power*sin(bearing));
  g.body.rotation.set(.206+.088*q-.61*a.hurt-.08*z.draw-.28*z.power,-.23*side+z.sign*((.32-bearing)*z.power-.33*z.draw),
    -.098*side+.67*a.hurt*a.hitSide-.88*z.power*z.sign,'YXZ');
  for(let j=0;j<2;j++){
   const k=j*2-1,u=z.sign===k?1:0;
   g.legs[j].rotation.set(-.43-.12*k+.39*fall,-.14*k,k*(.485+.41*fall+.42*u*z.power));
   g.arms[j].rotation.set(-.89+.86*z.power*u-.41*z.draw*u,0,k*(.04+1.14*z.power*u+1.22*z.draw*u+.56*fall));
  }
  b.cape(t,q,side);
  b.band.visible=b.rein.visible=b.decor.visible=d<23;
  if(d<25){
   b.root.updateMatrixWorld(true);
   for(const {k,draw} of b.lines){
    const p=b.root.worldToLocal(b.seat.localToWorld(V(k*.21,.365,.55)));
    const e=b.root.worldToLocal(b.head.localToWorld(V(k*.121,-.344,.179)));
    const c=p.clone().lerp(e,.36),u=p.clone().lerp(e,.69);c.x=.23*k;u.x=.21*k;u.y-=.067;c.y-=.15;draw(p,c,u,e);
   }
  }
 }
}
function drawTags(){
 const p=race.player,left=race.nearby(p,-1),right=race.nearby(p,1),placed=[];
 for(const [i,b] of pack.entries()){
  const r=race.riders[i+1],el=b.label,d=r.s-s,side=r.x<p.x?-1:1;
  const available=(r===left||r===right)&&!p.down&&!p.evade&&alt<.52;
  const threat=r.attack?.target===0&&!r.attack.fired&&abs(d)<1.6&&abs(r.x-x)<2.3&&!p.down;
  const enabled=state==='ride'&&!r.down&&d> -2.74&&d<24&&b.root.visible&&r.finish===null;
  if(!enabled||(!available&&!threat&&(d<-.28||d>2&&(left||right)&&abs(r.x-x)<3.4))){el.hidden=true;continue}
  const pt=at(r.s,r.x,3.12+r.height).project(camera);
  if(pt.z>1||abs(pt.x)>.99||abs(pt.y)>.99){el.hidden=true;continue}
  let cx=width*(.5+.5*pt.x),cy=height*(.5-.5*pt.y);
  const important=available||threat;
  const dist=onGlass()?43:71;
  if(!important&&placed.some(it=>abs(cx-it[0])<dist&&abs(cy-it[1])<29)){el.hidden=true;continue}
  placed.push([cx,cy]);
  cx=clamp(cx,22,width-22);cy=clamp(cy,height*.21,height*.7);
  if(important)cy+=onGlass()?5:9;
  const cap=threat?(onGlass()?'俯身':'L 闪'):available?(onGlass()?(side<0?'左击':'右击'):(side<0?'J 左击':'K 右击')):r.name;
  if(el.firstChild.textContent!==cap)el.firstChild.textContent=cap;
  el.hidden=false;el.className='tag'+(threat?' incoming':available?' near':'');
  el.style.transform='translate('+round(cx)+'px,'+round(cy)+'px) translate(-50%,-100%)';
  el.style.opacity=important?1:clamp(1-d/29,.17,.88);
  el.children[1].style.setProperty('--seat',r.balance/3*100+'%');
 }
}
function impactDust(a,b,fall){
 const pos=at(s+(b.s-s)*.62,mix(a.x,b.x,.65),1.91);
 for(let i=0;i<(fall?5:2);i++)kickDust(pos.clone().add(V(rand(-.12,.12),rand(-.18,.12),0)),.16);
 for(let i=0;i<9;i++){
  const p=grit[shardId++%grit.length];p.o.visible=true;p.life=rand(.16,.37);p.a=0;p.o.position.copy(pos);
  p.v.set(rand(-4.1,4.1),rand(-.7,3.2),-speed+rand(-4,4));p.o.scale.set(.012,.018,.058);
  p.o.material=i%3?lightGold:strap;
 }
}
function poseRider(q,t){
 const p=race.player,h=gesture(p),k=h.sign,punch=h.power,crouch=sin(PI*clamp(p.evade/.61));
 const energy=p.boost>.1||p.sprinting?.08:0;
 const inner=state==='home'?1:state==='intro'?1-smooth(0,1.4,modeTime):0;
 const y=hips.position.y;tumble(p,hips,y);
 // 肩、腰朝向并行的对手。这里仅改变骨骼朝向，马的坐标始终由赛道模拟产生。
 const b=race.riders[p.attack?.target];
 let angle=0;
 if(b){
  const local=mount.worldToLocal(at(b.s,b.x,2.1+b.height));
  angle=clamp(atan2(local.z,max(.21,abs(local.x))),-.96,.96);
 }
 torso.rotation.order='YXZ';
 torso.rotation.x+=energy+.79*crouch-p.hurt*.65-.39*punch-.065*inner;
 torso.rotation.y+=k*((.07-angle)*punch-.48*h.draw)-.21*inner;
 torso.rotation.z+=k*(-.953*punch+.27*h.draw)+p.hurt*p.hitSide*.88;
 neck.rotation.x+=-.39*crouch+.068*inner+.135*punch;
 neck.rotation.y+=k*(.52*h.draw+.16*punch)+.63*inner;
 for(const {k:side,seat} of riderLegs)seat.rotation.set(side===k?-.13*punch:0,-.1*side*punch,side*(p.down?.57:.034));
 hips.position.x+=k*.113*punch*cos(angle);
 hips.position.y+=.122*punch;
 hips.position.z+=.154*punch*sin(angle);
 torso.position.x=k*.121*punch*cos(angle);
 torso.position.z=.012+(.19*sin(angle)+.05)*punch;
 for(const hand of riderHands)bendArm(hand,h,crouch,q);
}
