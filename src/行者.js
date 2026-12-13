// 「鹤客」：漆面、鹤羽铜饰、双层披风。关节随马背和速度调整，手部通过独立曲线牵引马头。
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
const foeHorse=secondHorse(),riderLegs=[],riderHands=[];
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
build(hips,g=>{
 oval(g,ink,0,.105,0,.182,.142,.143);
});
for(const k of [-1,1]){
  const seat=group(hips,.109*k,.124,.012);riderLegs.push({k,seat});
  const part=build(seat,g=>{
  const pelvis=V(.109*k,.124,.012),knee=V(.387*k,-.093,.27),ankle=V(.427*k,-.466,.124);
  sleeve(g,ink,pelvis,knee,[[0,.113],[.14,.131,.93,.03],[.42,.126,.96,.05],[.74,.106],[.78,.115],[.88,.091],[1,.081]]);
  sleeve(g,deep,pelvis,knee,[[.02,.138],[.2,.148,.93,.012],[.38,.146,.98,.043],[.71,.123,.92,.035],[.75,.127,.92]]);
  trim(g,gilt,pelvis,knee,.748,.126,.009);
  oval(g,lam,knee.x,knee.y,knee.z,.105,.098,.098);
  oval(g,rim,knee.x+k*.055,knee.y+.014,knee.z+.005,.061,.082,.089);
  oval(g,gilt,knee.x+k*.112,knee.y+.014,knee.z+.005,.029,.029,.029,true);
  sleeve(g,strap,knee,ankle,[[0,.076],[.12,.087],[.31,.083],[.6,.065],[.7,.069,1,.04],[.8,.059],[1,.055]]);
  trim(g,hide,knee,ankle,.227,.089,.054);trim(g,gilt,knee,ankle,.257,.09,.006);
  for(let i=0;i<4;i++)trim(g,lam,knee,ankle,.35+i*.092,.083-i*.0044,.031);
  oval(g,strap,ankle.x,ankle.y-.012,ankle.z+.056,.07,.069,.14);
  oval(g,hide,ankle.x,ankle.y-.055,ankle.z+.065,.071,.022,.149);
  oval(g,lam,ankle.x,ankle.y-.008,ankle.z+.154,.067,.048,.078);
  });
  part.position.set(-.109*k,-.124,-.012);
}
build(saddle,g=>{
 for(const k of [-1,1]){
  path(g,hide,[[.28*k,-.03,-.02],[.393*k,-.231,.042],[.423*k,-.376,.115],[.429*k,-.421,.165]],.019);
  path(g,gilt,[[.43*k,-.402,.19],[.512*k,-.484,.19],[.51*k,-.542,.19],[.432*k,-.557,.19],[.359*k,-.54,.19],[.363*k,-.466,.19],[.43*k,-.402,.19]],.013);
 }
});
build(torso,g=>{
 loft(g,deep,[[-.06,.19,.157,0,0,.03],[.04,.152,.13,0,0,.023],[.18,.142,.119,0,0,.02],[.32,.192,.139,0,0,.02],[.402,.222,.124,0,0,.018],[.451,.174,.09],[.475,.09,.078]],48);
 for(let j=0;j<5;j++){
  const y=.172+j*.048,rad=.158+j*.013;
  loft(g,j%2?lam:lacquer,[[y,rad,.135+j*.003],[y+.011,rad+.007,.136+j*.003],[y+.062,rad+.009,.133+j*.003]],36,(p,a)=>{p[1]+=.029*abs(sin(a));return p});
  path(g,rim,Array.from({length:15},(_,i)=>{let a=(i/14-.5)*PI;return [sin(a)*(rad+.004),y+.008+.029*abs(sin(a)),cos(a)*(.14+j*.003)]}),.004,18);
 }
 loft(g,ox,[[-.005,.178,.153,0,0,.03],[.055,.168,.136,0,0,.05],[.108,.166,.131,0,0,.04],[.14,.173,.131]],40);
 loft(g,hide,[[.052,.176,.149],[.102,.171,.143]],32);
 for(let i=-5;i<=5;i++){let a=i*.36;oval(g,gilt,.178*sin(a),.079,.151*cos(a),.013,.013,.013,true)}
 ring(g,lightGold,0,.08,.156,.045,.008);oval(g,rim,0,.08,.154,.036,.036,.012);
 for(const k of [-1,1]){
  path(g,hide,[[.15*k,.404,-.09],[.168*k,.435,.05],[.141*k,.37,.123],[.086*k,.269,.132],[0,.138,.141]],.018);
  path(g,gilt,[[.151*k,.411,-.091],[.164*k,.446,.05],[.144*k,.37,.139],[.09*k,.269,.148],[0,.136,.159]],.004);
  // 两层错叠的护肩与左右握缰的手
  const plate=group(g,k*.216,.389,.007);plate.rotation.z=-k*.44;
  for(let j=0;j<4;j++){
   let y=-.096+j*.041,w=.118-j*.004;
   loft(plate,j%2?lam:rim,[[y,w,w*1.18],[y+.023,w-.005,w*1.17],[y+.065,w*.8,w*.96]],22);
   loft(plate,j===3||!j?gilt:iron,[[y,w+.001,w*1.185],[y+.009,w+.002,w*1.19]],24);
   for(let n of [-1,0,1])oval(plate,gilt,sin(n*.86)*w*k,y+.021,cos(n*.86)*w*1.16,.009,.009,.009,true);
  }
  oval(plate,lam,0,.055,.005,.096,.044,.111);
  for(let i=-2;i<=2;i++)path(plate,i===0?lightGold:gilt,[[.014*k,.081,.04*i],[.069*k,.082,.036*i],[.101*k,.048,.034*i]],.004,7,4);
 }
});
for(const k of [-1,1]){
 const shoulder=group(torso,k*.195,.39,.008);
 const arm=build(shoulder,g=>{
  const base=V(k*.195,.39,.008), elbow=V(k*.257,.18,.089),palm=V(k*.142,.234,.363);
  sleeve(g,ink,base,elbow,[[0,.09],[.16,.107,1,.04],[.52,.096,.97,.046],[.69,.086,1,.07],[.84,.092,1,.037],[1,.085]]);
  oval(g,ink,elbow.x,elbow.y,elbow.z,.084,.084,.084);
  sleeve(g,ox,elbow,palm,[[0,.073],[.25,.08,1,.055],[.53,.061],[.81,.055],[1,.047]]);
  sleeve(g,lam,elbow,palm,[[.26,.083],[.37,.076],[.78,.062],[.86,.064]]);
  for(let j of [.28,.344,.8])trim(g,j===.344?rim:gilt,elbow,palm,j,.088-.042*(j-.22),.014);
  oval(g,strap,palm.x,palm.y,palm.z,.054,.055,.067);
  for(let n=0;n<4;n++)oval(g,hide,palm.x-k*.019,palm.y-.035+n*.017,palm.z+.034,.04,.014,.037,true);
  oval(g,strap,palm.x-k*.028,palm.y+.025,palm.z+.026,.019,.019,.055,true).rotation.x=-.6;
 });
 arm.position.set(-k*.195,-.39,-.008);
 const anchor=group(arm,k*.142,.234,.403),bit=group(skull,k*.112,-.384,.165);
 riderHands.push({k,shoulder,anchor});
  bridles.push({k,anchor,bit,line:dynamicLine(mount,hide,.011),line2:dynamicLine(mount,strap,.009)});
 }
build(torso,g=>{
 // 领巾
 loft(g,ink,[[.419,.119,.1],[.52,.076,.084],[.575,.078,.082]]);
 for(let i=0;i<4;i++){let y=.395+i*.022;let j=oval(g,i===0?ox:scarf,0,y,.009,.166-i*.012,.05,.16-i*.014);j.rotation.set(-.14-i*.035,0,.14*sin(i*2))}
 oval(g,red,.117,.443,-.089,.052,.067,.069);
});
build(neck,g=>{
 const wrap=group(g,0,.127,.026);
 oval(wrap,blackPaint,0,0,0,.103,.139,.108);
 oval(wrap,hair,0,.04,-.021,.114,.122,.131);
 // 锻铜面具，从额头、眼窝到颊部与下颌的截面。
 const face=group(wrap,0,-.004,.026);
 const heights=[-.121,-.099,-.069,-.041,-.018,.006,.027,.052,.079];
 const widths=[.018,.058,.075,.091,.102,.101,.105,.105,.092];
 const depths=[.057,.077,.086,.092,.102,.099,.103,.099,.083];
 const relief=[.001,.004,.006,.012,.029,.022,.009,.004,.006];
 const maskShape=(u,v,i,j)=>{
  const a=(.5-u)*2.94,x=sin(a)*widths[j],z=cos(a)*depths[j]+relief[j]*exp(-abs(a)*7)+.005*cos(6*a)*cos(a);
  return [x,heights[j]+abs(sin(a))*.021,z,u,v];
 };
 mesh(face,gridGeo(32,8,maskShape,true),rim);
 for(const k of [-1,1]){
  const pupil=oval(face,blackPaint,.045*k,.009,.095,.043,.011,.008);pupil.rotation.set(.08,k*.42,k*.22);
  const eye=oval(face,gilt,.044*k,.01,.101,.014,.003,.006,true);eye.rotation.set(0,k*.42,k*.14);
  path(face,lightGold,[[.002*k,.019,.124],[.023*k,.025,.113],[.066*k,.043,.088],[.092*k,.063,.059],[.111*k,.077,.003]],.005,15);
  path(face,gilt,[[.011*k,-.104,.082],[.049*k,-.067,.077],[.078*k,-.018,.074],[.105*k,.007,.021]],.004);
  path(face,lam,[[.085*k,.007,.069],[.047*k,-.02,.093],[.03*k,-.052,.092],[.017*k,-.077,.087]],.006);
  for(let j=0;j<3;j++)path(face,gilt,[[.022*k,-.011-j*.012,.106-j*.004],[.047*k,-.025-j*.014,.091-j*.005],[.082*k,-.008-j*.012,.069-j*.006]],.0027,10,4);
  ring(wrap,gilt,.11*k,-.034,-.009,.023,.004,0,PI/2);
  for(let j=0;j<7;j++){
   path(wrap,j%2?hair:strand,[[.017*k,.137,.043-j*.009],[k*(.069+j*.006),.113-j*.008,.081-j*.01],[k*(.099+j*.004),.047-j*.007,.059-j*.014],[.107*k,-.035-j*.008,.019-j*.016],[.103*k,-.125-j*.01,-.003-j*.015]],.004+j*.0008,10,5);
  }
 }
 path(face,lightGold,[[0,.075,.093],[0,.033,.115],[0,-.012,.137],[0,-.044,.115],[0,-.115,.071]],.0036);
 for(let i=0;i<22;i++){
  const a=i/22*TAU;
  path(wrap,i%3?hair:strand,[[.112*sin(a),.016,.133*cos(a)-.016],[.092*sin(a+.16),.112,.087*cos(a+.16)-.016],[.05*sin(a+.33),.145,.044*cos(a+.33)-.06],[.027*sin(a+.4),.169,-.086+.026*cos(a+.4)]],.0065,10,5);
 }
 oval(wrap,hair,0,.169,-.086,.069,.064,.074);
 const top=group(wrap,0,.157,-.087);top.rotation.x=-.47;
 loft(top,gilt,[[-.024,.061,.069],[-.012,.074,.081],[.036,.067,.072],[.048,.055,.065]]);
 loft(top,lam,[[.002,.075,.081],[.03,.071,.076]]);
 for(let i of [-1,1])path(top,lightGold,[[0,.012,.08],[i*.04,.036,.061],[i*.056,.067,.037],[i*.061,.083,.021]],.005);
 segment(top,lightGold,V(-.117,.012,0),V(.126,.012,0),.004,.007);oval(top,gilt,.122,.012,0,.019,.018,.016,true);
});
// 风向驱动的织物。披风下缘越过鞍桥，弯道有横向惯性。
const capeFn=(u,v,t,q,r)=>{
 const a=u*2-1,b=a*a;
 const length=(1.12+.055*sin(a*4)+.017*sin(a*13)+.007*sin(37*a))*(1-.088*b);
 const wave=sin(v*10-t*(3+q*5)+a*1.7);
 const fold=sin(a*13+v*2+t*.8)+.31*sin(a*23-v*3+t*1.9)+.41*cos(7*a+v*3);
 const x=a*(.245+.149*pow(v,.72)+.083*q*v)+v*v*(.19*r+.063*wave*(q+.12));
 const lift=(.052+.05*wave)*v*q+.025*fold*v;
 const y=.412-length*v*(1-.414*q)+lift+.025*fold*sin(PI*v)-.046*b-.17*v*b*(1.35-q)+.04*sin(t*1.1+u)*v;
 const z=-.143+.067*b-length*(.18+.45*q)*v-.27*smooth(0,.62,v)+.025*fold+.056*a*wave*v-.12*sin(PI*v);
 return [x,y,z];
};
drawCloth.push(cloth(torso,silk,34,26,capeFn));
for(let k of [-1,1]){
 drawCloth.push(cloth(torso,scarf,5,35,(u,v,t,q,r)=>{
  const wave=sin(v*11-t*(4+6*q)+k),bend=sin(v*8.6-t*4+k);
  const l=(k===1?1.15:.78)*v;
  return [.121+k*.044+.194*sin(v*1.78)+l*(.126+.16*r+.102*bend)+(u-.5)*(.074-.023*v),
   .453-l*(.87-.675*q)+.14*sin(v*3.7)*q+.106*wave*v+(.5-u)*(.046+.049*bend)-.043*abs(u-.55)*v,
   -.131-l*(.46+.625*q)-.245*sin(v*1.73)+.043*wave+u*.024];
 }));
 // 胸前两缕长发
 drawCloth.push(cloth(neck,hair,3,11,(u,v,t,q,r)=>[k*(.105+.018*sin(v*5+t*.8)+.055*v)+.013*u,.201-v*.38+.014*sin(t*4)*v,.059-v*.262*(q+.25)+.032*sin(v*4-t)*v]));
}
const locks=[];
for(let j=0;j<8;j++)locks.push(dynamicLine(neck,j%3?hair:strand,.009+.008*(j%3)/2,5,13));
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
 for(let j=0;j<locks.length;j++){
  let a=j/locks.length*TAU,w=cos(a)*.031;
  locks[j](V(w,.294+.02*sin(a),-.081),V(.04*cos(a),.29+w,-.211-.05*q),V(w*1.35+.03*sin(3*t+j),.19+.085*q+.022*sin(5*t+j),-.26-.14*q),V(.158*r+.06*cos(a)+.044*sin(t*4+j),-.065+.278*q+.053*cos(t*7+a),-.374-.35*q+.072*sin(a)));
 }
 mount.updateMatrixWorld(true);
 const toLocal=o=>mount.worldToLocal(o.getWorldPosition(V()));
 for(const obj of bridles){
  let {k,bit,anchor,line,line2}=obj;const a=toLocal(anchor),b=toLocal(bit);
  if(combat.air||abs(obj.k*combat.swingSide-1)<.1&&combat.swingTime>0)a.copy(toLocal(saddle)).add(V(.154*k,.234,.207));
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
await loadStep(54,'系紧行装');
