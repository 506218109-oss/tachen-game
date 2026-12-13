// 骑手与马具。关节随马背和速度调整，手部通过独立曲线牵引马头。
const mount=group(scene), horse=gltf.scene;mount.add(horse);mount.rotation.y=PI;
const findBone=n=>{const b=horse.getObjectByName(n);if(!b)throw Error('模型缺少 '+n);return b};
const spine=findBone('Spine'), skull=findBone('Head'), hoofs=['Front_Hoof_L','Front_Hoof_R','Hind_Hoof_L','Hind_Hoof_R'].map(findBone);
const mixer=new T.AnimationMixer(horse), motions={};
gltf.animations.forEach(a=>{motions[a.name]=mixer.clipAction(a);motions[a.name].setEffectiveWeight(a.name==='Idle'?1:0).play()});
horse.traverse(o=>{
 if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
 const m=o.material;if(m.name==='Coat'){m.roughness=.53;m.envMapIntensity=1.23}
 if(m.name==='Hair'){m.roughness=.52;m.envMapIntensity=.76}
});
// 独立复制骨架，网格和贴图复用。避免把主角一并复制到对手马上。
function secondHorse(){
 const copy=horse.clone(true), refs=new Map();
 function pair(a,b){refs.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]))}
 pair(horse,copy);
 for(const [a,b] of refs){
  if(!a.isSkinnedMesh)continue;
  const bones=a.skeleton.bones.map(v=>refs.get(v));
  b.bind(new T.Skeleton(bones,a.skeleton.boneInverses),a.bindMatrix);
  b.material=a.material.clone();b.frustumCulled=false;
 }
 return copy;
}
const rivals=Array.from({length:6},secondHorse),riderLegs=[],riderHands=[];
const saddle=group(spine,0,.296,.005), hips=group(saddle), torso=group(hips,0,.111,.012), neck=group(torso,0,.47,.025);
const drawCloth=[],bridles=[];
const hideR=rough(0xc6af91,tex.cowhide,{roughness:.72,bumpMap:tex.cowhide,bumpScale:.005});
build(saddle,g=>{
 // 贴合马背的鞍毯与鞍桥
 const blanket=(u,v,d=0)=>{
  const a=(u-.5)*2.95,z=(v-.5)*.888-.022;
  return [( .397+d)*sin(a),-.343+(.316+d)*cos(a)-.015*cos(z*6)-.035*abs(sin(a))*cos(z*3),z,u,v];
 };
 const shape=mesh(g,gridGeo(30,14,(u,v)=>blanket(u,v)),ox);shape.material.side=T.DoubleSide;
 for(const v of [.015,.05,.95,.985])path(g,(v<.025||v>.97)?hide:gilt,Array.from({length:25},(_,i)=>blanket(i/24,v,.008).slice(0,3)),.008,28);
 for(const u of [.01,.028,.972,.99])path(g,u===.01||u===.99?hide:gilt,Array.from({length:9},(_,i)=>blanket(u,i/8,.01).slice(0,3)),.007);
 oval(g,strap,0,.008,-.02,.287,.075,.343);
 for(const k of [-1,1]){
  let r=oval(g,hide,0,.05,k*.256,.268,.1,.069);r.rotation.x=k*.34;
  path(g,gilt,[[-.25,.07,k*.255],[-.14,.135,k*.28],[0,.154,k*.285],[.14,.135,k*.28],[.25,.07,k*.255]],.011);
  const x=k*.35;
  oval(g,hide,x,-.249,-.184,.069,.181,.175);
  const pack=group(g,x*1.018,-.148,-.268);pack.rotation.z=-k*.24;
  oval(pack,hideR,0,0,0,.087,.156,.162);
  oval(pack,strap,.026*k,.059,.005,.094,.108,.17);
  for(let a of [-1,1]){block(pack,hide,.107*k,.013,a*.072,.022,.181,.027);block(pack,gilt,.12*k,.016,a*.072,.009,.044,.041)}
  ring(pack,gilt,.11*k,.068,0,.034,.006,0,PI/2);
  path(g,strap,[[x*.56,0,.215],[x*1.14,-.258,.219],[x*1.04,-.451,.216],[x*.72,-.63,.201],[0,-.71,.176]],.037);
  path(g,hide,[[x*.62,0,.208],[x*1.21,-.21,.257],[x*1.16,-.442,.26],[x*.88,-.595,.212]],.012);
  ring(g,gilt,x*1.184,-.252,.23,.047,.01,0,PI/2);
 }
 segment(g,deep,V(-.348,.092,-.351),V(.348,.092,-.351),.093,.093,32);
 for(let k of [-1,1]){
  for(let i of [.17,.29])segment(g,hide,V(k*(i-.024),.092,-.351),V(k*(i+.018),.092,-.351),.098,.098,18);
  ring(g,gilt,k*.349,.092,-.351,.078,.006,0,PI/2);
 }
});
build(skull,g=>{
 for(const k of [-1,1]){
  let x=k*.132;
  path(g,strap,[[0,.114,.012],[x*.79,.054,.016],[x,-.061,.023],[x,-.184,.1],[x*.8,-.317,.156],[x*.76,-.389,.195]],.016,25);
  path(g,gilt,[[x*.84,.054,.007],[x*1.063,-.06,.018],[x*1.051,-.184,.098],[x*.88,-.315,.157]],.004,19);
  path(g,hide,[[0,.014,.127],[x*.56,.006,.102],[x*.94,-.032,.062],[x,-.073,.013]],.016,12);
  ring(g,lightGold,x*1.07,-.093,.04,.033,.006,0,PI/2);
  ring(g,gilt,x*.815,-.369,.194,.041,.008,0,PI/2);
  oval(g,gilt,x*1.058,-.093,.04,.011,.022,.022,true);
  for(let j=0;j<4;j++)oval(g,lightGold,x*(1.02-j*.04),-.165-j*.044,.089+j*.021,.008,.008,.008,true);
 }
 const loop=[];for(let i=0;i<20;i++){let a=i/20*TAU;loop.push([sin(a)*.119,-.334+cos(a)*.061,.2+cos(a)*.125])}
 path(g,strap,loop,.016,28,7,true);path(g,gilt,loop.map(([x,y,z])=>[x*1.06,y+.012,z*1.019]),.004,28,6,true);
});
const contact=group(scene);const bellyShadow=shadowBlob(contact,1.74,3.25,.036,contactMaterial.clone());
const footShadows=hoofs.map(()=>shadowBlob(scene,.47,.72,.026,contactMaterial.clone()));
let speedRatio=0;
const jumpRig=[];
for(const side of ['L','R']){
 for(const [name,tuck] of Object.entries({Front_Upper:-.17,Front_Lower:-.54,Front_Cannon:1.54,Front_Hoof:.24,Hind_Upper:.19,Hind_Lower:.16,Hind_Cannon:.36,Hind_Hoof:.12})){
  jumpRig.push({bone:findBone(name+'_'+side),tuck,save:new T.Quaternion(),restore:false});
 }
}
motions.Rear.paused=true;
function animateMount(dt,s,x,vx,speed,alt,vz,turn,lean,stun){
 const q=clamp((speed-1)/18),r=clamp(vx/8,-1,1),air=smooth(.025,1.47,alt);
 const rearT=state==='finish'?max(0,modeTime-1.34):0,rearW=smooth(0,.31,rearT)*(1-smooth(2.34,2.6,rearT));
 motions.Rear.paused=true;motions.Rear.time=clamp(rearT,0,2.596);motions.Rear.setEffectiveWeight(rearW);
 for(const j of jumpRig)if(j.restore){j.bone.quaternion.copy(j.save);j.restore=false}
 speedRatio=damp(speedRatio,q,8,dt);
 const gaitWeights=[1-smooth(0,1.45,speed),smooth(0,1.45,speed)-smooth(3,5,speed),smooth(3,5,speed)-smooth(5.4,9,speed),smooth(5.4,9,speed)];
 ['Idle','Walk','Trot','Gallop'].forEach((n,i)=>{
  const a=motions[n];a.setEffectiveWeight(damp(a.getEffectiveWeight(),gaitWeights[i],14,dt)*(1-rearW));
 });
 motions.Gallop.timeScale=(.87+.33*clamp((speed-12)/15))*(alt>.07?.38:1);
 motions.Trot.timeScale=1.02;
 mixer.update(dt);
 // 腾空时收拢前腿、后腿后伸，落地前解除修正，原模型的步态不受累积影响。
 if(air>0)for(const j of jumpRig){
  j.save.copy(j.bone.quaternion);j.restore=true;
  const front=j.bone.name.startsWith('Front_');
  j.bone.rotateX(j.tuck*air*(front?.9+.036*vz:.77+.022*vz));
 }
 const phase=motions.Gallop.time/.5*TAU,t=worldClock.t;
 const slope=(roadY(s+.7)-roadY(s-.7))/1.4;
 mount.position.copy(at(s,x,alt+.008));
 mount.rotation.order='YXZ';mount.rotation.y=PI+roadYaw(s)-turn;
 mount.rotation.x=-Math.atan(slope)-clamp(vz/32,-.233,.261)*smooth(0,.26,alt);
 mount.rotation.z=.16*lean;
 hips.position.y=.014+speedRatio*(.034+.035*sin(phase-.31))+.013*stun;
 torso.rotation.x=.072+.335*speedRatio+.042*sin(phase-1)*q+.012*sin(t*2.6)+.23*stun+.19*air+.31*rearW*sin(PI*clamp(rearT/2.59));
 torso.rotation.y=.042*sin(phase)*q-.17*lean;
 torso.rotation.z=.123*lean;
 neck.rotation.x=-torso.rotation.x*.77+.036*sin(t*2.67);
 neck.rotation.y=-.22*lean+.245*sin(t*.73+.6)*(1-speedRatio);
 poseRider(q,t);
 drawCloth.forEach(fn=>fn(t,speedRatio,r));
 mount.updateMatrixWorld(true);
 const toLocal=o=>mount.worldToLocal(o.getWorldPosition(V()));
 for(const obj of bridles){
  let {k,bit,anchor,line,line2}=obj;const a=toLocal(anchor),b=toLocal(bit);
  if(race.player.down||race.player.attack?.side===-obj.k)a.copy(toLocal(saddle)).add(V(.154*k,.234,.207));
  let u=a.clone().lerp(b,.33),w=a.clone().lerp(b,.72);
  u.y-=.074-.027*q;w.y-=.084-.029*q;
  u.x=k*.246;w.x=k*.213;line(a,u,w,b);u.y-=.04+.017*sin(t*6);w.y-=.046;line2(a,u,w,b);
 }
 contact.position.copy(at(s,x,0));contact.rotation.set(-Math.atan(slope),mount.rotation.y,0,'YXZ');
 bellyShadow.material.opacity=.81/(1+alt*2.8);
 for(let i=0;i<4;i++){
  const h=hoofs[i].getWorldPosition(V()),o=footShadows[i],y=roadY(-h.z);
  o.position.set(h.x,y+.023,h.z);o.rotation.set(-PI/2+Math.atan(slope),0,0);o.material.opacity=clamp(1.16-2.77*(h.y-y-.12),0,.93);
 }
}
