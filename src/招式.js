// 敌骑有独立步态、坐姿和飘带。前方红色地带跟着坡度变化，标明落招位置。
const rival=(()=>{
 const root=group(scene),r=guard(),seat=group(foeHorse.getObjectByName('Spine'),0,.296,.005);
 root.add(foeHorse);root.visible=false;
 const shade=shadowBlob(scene,1.6,3.27,.042,contactMaterial.clone());
 for(const part of saddle.children)if(part!==hips)seat.add(part.clone());
 seat.add(r.root);r.root.visible=true;r.shade.visible=false;r.mark.visible=false;
 r.body.scale.setScalar(1.12);r.body.position.y=.156;
 const silk=std(0xb42e18,{map:tex.brocade,side:T.DoubleSide,roughness:.69,emissive:0x5e0903,emissiveIntensity:.24});
 const tails=[];
 for(const side of [-1,1]){
  tails.push(cloth(r.body,silk,7,24,(u,v,t,q,k)=>{
   const amp=.023+.135*v;
   return [side*(.034+.31*u+.246*v+.18*v*v)+v*(.164*sin(t*7-8*v)-.24*k),
    .46-.38*v+.16*sin(v*3+u*2)+amp*sin(v*12-t*9+side)+.023*cos(16*u+v*3),
    -.105-.04*u-(1.024+.17*sin(8*u))*(.32*v+.68*v*v)];
  }));
  const crest=group(r.body,.124*side,.776,.008);
  path(crest,gilt,[[0,0,0],[.129*side,.068,-.116],[.197*side,.262,-.205]],.018,9);
  path(crest,silk,[[0,.018,0],[.116*side,.28,-.201],[.182*side,.353,-.52],[.24*side,.145,-.918]],.034,16);
 }
 oval(r.body,lightGold,0,.268,-.184,.149,.146,.052,true);
 const mx=new T.AnimationMixer(foeHorse),gallop=mx.clipAction(gltf.animations.find(v=>v.name==='Gallop'));
 gallop.play();gallop.time=.193;
 const icon=new T.Sprite(new T.SpriteMaterial({map:markerTex,color:0xffd19e,transparent:true,depthWrite:false}));
 root.add(icon);icon.position.y=3.35;icon.scale.setScalar(.34);
 return {root,shadow:shade,mx,gallop,silk,tails,icon,r};
})();
const bands=Array.from({length:2},()=>{
 const g=gridGeo(1,18,()=>[0,0,0]);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{charge:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float charge;varying vec2 p;void main(){float u=abs(p.x-.5)*2.;float v=p.y;float rim=smoothstep(.932,.952,u);float arrow=smoothstep(.885,.95,fract(v*4.3-.36*u-2.*charge));float beat=smoothstep(.85,1.,charge);gl_FragColor=vec4(1.6+.9*rim,.021+.24*rim+.15*beat,.009, (.19+.39*rim+.13*arrow+.18*charge+.11*beat)*smoothstep(0.,.085,v)*smoothstep(0.,.09,1.-v));}'});
 const band=mesh(scene,g,material,0,0,0,false);
 band.frustumCulled=false;band.visible=false;band.renderOrder=3;
 return band;
});
function setRivalLook(i){
 const def=opponents[i];rival.silk.color.set(def.color);rival.silk.emissive.set(def.color);
 foeHorse.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Coat')o.material.color.set(def.coat).multiplyScalar(1.7)});
}
function drawRival(dt){
 const a=duel,t=worldClock.t,b=rival,r=b.r;
 b.root.visible=b.shadow.visible=!!a;
 bands.forEach((o,i)=>{
  o.visible=!!(a&&a.wind>0&&i<a.lanes.length);
  if(!o.visible)return;
  o.material.uniforms.charge.value=1-a.wind/a.def.warning;
  const p=o.geometry.attributes.position;
  for(let j=0;j<=18;j++)for(let k=0;k<2;k++){
   const pos=at(s-3.8+j*.79,a.lanes[i]+(k*2-1)*laneWidth(a),.091);
   p.setXYZ(j*2+k,pos.x,pos.y,pos.z);
  }
  p.needsUpdate=true;
 });
 if(!a)return;
 const loc=s+a.range,wind=a.wind>0?1-a.wind/a.def.warning:0,fall=a.defeat,blow=sin(PI*a.swoop/.49);
 b.gallop.timeScale=clamp(.78+speed*.014,.86,1.31);b.mx.update(dt);
 b.root.position.copy(at(loc,a.x,.012));
 b.root.rotation.set(-Math.atan(roadY(loc+.5)-roadY(loc-.5)),PI+roadYaw(loc)-.188*a.lean,.125*a.lean,'YXZ');
 b.shadow.position.copy(at(loc,a.x,.064));b.shadow.rotation.set(-PI/2,roadYaw(loc),0,'YXZ');
 b.icon.visible=!fall;b.icon.position.y=3.34+.035*sin(t*6);b.icon.material.color.set(a.shield||a.braced?0x90ddff:0xffdaa1);
 r.body.position.set(0,.152+.033*sin(b.gallop.time*TAU/.5)+fall*(3.56-4.3*fall),-.07-fall);
 r.body.visible=fall<1;
 r.body.rotation.set(.247-.46*wind+.55*blow-a.hurt*1.26-fall*3.76,.46*sin(t*1.73)+wind*.84,-.118*a.lean+fall*4);
 for(let j=0;j<2;j++){
  let k=j*2-1;
  r.legs[j].rotation.set(-.55,0,k*(.46+fall*.33));
  r.arms[j].rotation.set(-.98-wind*1.15+.93*blow,0,k*(.107+wind*.88+1.82*blow+fall));
 }
 for(const fn of b.tails)fn(t,1,a.lean);
 b.silk.emissiveIntensity=.11+wind*.83+a.hurt*2.4;
}
// 以马鞍为支点。离鞍时将世界空间的落点反算到马背骨骼，转弯和跃障时仍能回鞍。
function poseRider(q,t){
 const c=combat,u=c.swingTime>0?1-c.swingTime/c.swingSpan:1,side=c.swingSide,j=c.lastStyle;
 const flash=sin(PI*u),hit=sin(PI*smooth(0,.85,u)),spin=sin(TAU*u)*flash;
 const flight=c.air,fly=flight?clamp(flight.t/1.4):0;
 const high=sin(PI*fly),lift=smooth(0,.39,fly)*(1-smooth(.59,1,fly));
 let act=c.ult?sin(PI*clamp(c.ult.t/1.33)):0;
 hips.position.x=hips.position.z=0;hips.rotation.set(0,0,0);
 if(flight){
  const mark=flight.mark,aim=mark?.boss&&duel?duel.x:mark?.x??x;
  const dist=mark?.boss&&duel?duel.range:flight.dist;
  const way=at(s+clamp(dist-1.55,1.15,7.1),clamp(aim+flight.side*1.09,-4.5,4.5),1.62+1.49*high+.36*sin(3*PI*fly)+.26*alt);
  const dest=saddle.worldToLocal(way);
  hips.position.lerp(dest,smooth(0,.19,fly)*(1-smooth(.7,1,fly)));
  hips.rotation.set(-.52*high,flight.side*TAU*smooth(.12,.89,fly),.49*high*flight.side,'YXZ');
 }
 torso.rotation.x+=j===2?.49*hit:.083*hit-.18*spin;
 torso.rotation.y+=side*(j===1?1.1*spin:.58*spin)+act*sin(c.ult?.t*11||0)*.59;
 torso.rotation.z+=side*flash*(j===2?.087:.341);
 neck.rotation.x-=.16*hit;neck.rotation.y-=.33*side*spin;
 for(const {k,seat} of riderLegs)seat.rotation.set(high*(.83*k-.12),high*.29*k,-k*.26*high);
 for(const {k,shoulder} of riderHands){
  const show=k===side?1:.16;
  shoulder.rotation.set(-.94*hit*show-.58*high-.76*act,k*(show*(j===2?.32*flash:.87*flash+.64*spin)+1.15*high+.92*act),k*(.22*hit*show+.26*lift));
 }
}

// 复用固定数量的曲面、火星和飘字，每帧只改顶点与透明度。
const streaks=Array.from({length:18},()=>{
 const geo=gridGeo(36,1,()=>[0,0,0]);
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{ink:{value:C(0xffffff)},light:{value:0}},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 coord;uniform vec3 ink;uniform float light;void main(){float f=abs(coord.y-.46)*2.;float edge=max(0.,1.-f);float grain=.86+.14*sin(coord.x*32.+coord.y*54.);float a=grain*edge*edge+.96*pow(edge,12.);gl_FragColor=vec4(ink*2.2+vec3(.57)*pow(edge,17.),light*a*smoothstep(.0,.14,coord.x)*smoothstep(0.,.14,1.-coord.x));}'});
 const o=mesh(scene,geo,mat,0,0,0,false);o.frustumCulled=false;o.renderOrder=5;o.visible=false;
 return {o};
});
const sparks=Array.from({length:54},()=>{
 const o=mesh(scene,smallGeo,basic(0xffe774,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,0,0,false);
 o.visible=false;return {o,v:V()};
});
const labels=Array.from({length:9},()=>{
 const el=document.createElement('span');el.className='damage';el.hidden=true;$('hud').append(el);return {el};
});
let trailId=0,sparkId=0,labelId=0;
function clearArts(){
 for(const e of [...streaks,...sparks])e.o.visible=false;
 for(const e of labels)e.el.hidden=true;
 bands.forEach(o=>o.visible=false);
}
function floatingText(damage,x,dist,tag,critical){
 const l=labels[labelId++%labels.length];
 l.dist=dist;l.x=x+(labelId%2===1?-.63:.54);l.age=0;l.el.hidden=false;l.el.textContent=tag+damage;
 l.el.className='damage'+(critical?' crit':'');
}
function sparkAt(x,y,dist,color,count){
 for(let i=0;i<count;i++){
  const p=sparks[sparkId++%sparks.length],o=p.o;
  p.v.set(rand(-6,6),rand(-2.9,6),rand(-4,4));p.age=0;p.span=rand(.17,.48);
  o.position.copy(at(s+dist,x,y));o.visible=true;
  o.material.color.set(i%4===0?0xffe8a4:color).multiplyScalar(2.25);
  o.scale.set(.018,.018,.031+p.v.length()*.024);o.lookAt(o.position.clone().add(p.v));
 }
}
function ripple(x,height,dist,color,radius,span,type,sign){
 const e=streaks[trailId++%streaks.length];e.o.visible=true;e.o.material.uniforms.ink.value.set(color);
 Object.assign(e,{x,height,dist,radius,span,type,sign,age:0,ox:0,oy:0,oz:0});return e;
}
function flashStrike(index,step,sign,to,enhanced=false){
 const color=schools[index].color,heavy=step===2||enhanced;
 const mark=to||{x:x+sign*.32,y:1.74,z:index===0?12:3.8};
 const rider=combat.air,away=rider?sin(PI*rider.t/1.4):0;
 const ox=mix(x,mark.x,away)+sign*.47,oy=2.19+alt+away*.86,oz=.37+away*max(0,mark.z-1.27);
 const count=heavy?2:1;
 for(let i=0;i<count;i++){
  const k=i===0?sign:-sign;
  const e=ripple(mark.x,mark.y,mark.z,color,heavy?2.24:1.57,[.39,.31,.4][index],['arc','sweep','rush'][index],k);
  Object.assign(e,{ox,oy:oy+i*.25,oz,heavy});
 }
 if(index===1||enhanced)ripple(x,1.78+alt,.82,color,heavy?2.32:1.4,.369,'sweep',sign);
 if(index===2||enhanced)ripple(x,.12+alt,.63,color,2.43,.47,'pulse',sign);
 if(enhanced)ripple(mark.x,mark.y,mark.z,color,2.6,.49,'blast',-sign);
}
function tickArts(dt){
 const origin=at(s);
 for(const e of streaks){
  const {o,sign:k,type}=e;
  if(!o.visible)continue;
  e.age+=dt;
  const p=e.age/e.span;
  if(p>=1){o.visible=false;continue}
  o.position.copy(origin);
  const pos=o.geometry.attributes.position;
  o.material.uniforms.light.value=(.5+.47*sin(p*PI))*(1-smooth(.66,1,p));
  for(let i=0;i<=36;i++){
   const u=i/36,curve=sin(PI*u),r=e.radius;
   let X,Y,Z,dx=0,dy=0,dz=0;
   if(type==='arc'||type==='rush'){
    const arc=type==='arc',q=clamp(u*.69+p*.97-.46),bow=sin(q*PI),spread=arc?1.62:.88;
    X=mix(e.ox,e.x,q)+k*bow*spread;
    Y=mix(e.oy,e.height,q)+(arc?.72+k*.39:-.47)*bow;
    Z=mix(e.oz,e.dist,q);
    dy=(arc?.38:.88)*curve;dx=k*.34*curve;
   }else{
    const ring=type==='pulse',v=k*((u-.5)*(ring?6.27:4.17)+(p-.36)*2.74);
    const R=r*(.43+p*.81);
    X=e.x+R*sin(v);Z=e.dist+R*cos(v);
    Y=e.height+(ring?0:k*.64*sin(v)+.26*cos(v)+.32*(p-.5));
    dy=(ring?.07:.48)*curve;dx=.54*curve*sin(v);dz=.54*curve*cos(v);
    if(type==='blast'){Y=e.height+R*cos(v)*.72;Z=e.dist+R*.19*sin(v);dy=.62*curve*cos(v)}
   }
   for(let j=0;j<=1;j++){
    let h=j-.5;
    pos.setXYZ(i+37*j,X+dx*h+routeX(s+Z)-origin.x,Y+dy*h+roadY(s+Z)-origin.y,-Z-dz*h);
   }
  }
  pos.needsUpdate=true;
 }
 for(const p of sparks)if(p.o.visible){
  p.age+=dt;p.o.visible=p.age<p.span;p.v.y-=10*dt;p.o.position.addScaledVector(p.v,dt);p.o.position.z-=speed*.87*dt;p.o.material.opacity=1-p.age/p.span;
 }
 for(const e of labels)if(!e.el.hidden){
  e.age+=dt;
  const f=e.age/.69,pt=at(s+e.dist,e.x,2.71+f*1.31).project(camera);
  if(f>=1||pt.z>=1){e.el.hidden=true;continue}
  e.el.style.left=(50+pt.x*50)+'%';e.el.style.top=(50-pt.y*50)+'%';e.el.style.opacity=1-smooth(.38,1,f);
 }
}
function renderCombat(msg){
 const c=combat,a=duel,battle=a&&!a.defeat;
 $('duelbar').hidden=!battle;$('journey').hidden=!!battle;
 $('health').style.transform='scaleX('+c.hp/100+')';put('hpLeft',c.hp);
 $('focus').style.transform='scaleX('+c.focus/100+')';put('focn',floor(c.focus)+'%');
 const ready=c.focus>=100;
 $('styleHud').classList.toggle('ready',ready);$('touchUlt').classList.toggle('ready',ready);
 const cd=c.air?'回马':c.airCool>0?Math.ceil(c.airCool)+'s':'离鞍';
 put('touchFly',cd);put('flyLabel',cd);
 if(battle){
  put('opName',a.def.name);put('gateLeft','距关 '+max(0,Math.ceil(a.def.gate-s))+' 米');
  $('opHealth').style.transform='scaleX('+a.hp/a.def.life+')';
  $('duelbar').classList.toggle('danger',a.wind>0);
  let mode=a.shield?'重甲 · 换式破防':a.opening>0?'破绽 · 趁势追击':a.range>7?'远距 · 归鸿':'近身 · 饮霞';
  if(a.wind>0){
   const danger=a.lanes.some(l=>abs(l-x)<laneWidth(a));
   mode='敌袭　'+a.wind.toFixed(1)+' 秒';
   if(danger&&!c.air&&!c.ult)msg=onGlass()?'移出红带或离鞍':'移出红带 · 按 K 离鞍闪避';
   else if(!danger)mode='已避开 · 等待反击';
  }else if(a.braced){
   mode='招式被识破';
   msg=onGlass()?'换式或离鞍破防':'按 E 换式或 K 离鞍破防';
  }else if(!msg&&ready)msg=onGlass()?'绝技已满 · 点按绝技':'按 L 释放「'+schools[c.style].ult+'」';
  else if(!msg&&a.def.gate-s<98)msg='关门将至 · 速决';
  put('opStatus',mode);
 }
 return msg;
}
