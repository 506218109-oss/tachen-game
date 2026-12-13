// 骑手外观。衣、甲、头、发均为三维曲面；关节位于肩、肘、颈、骨盆。
const soot=textile(0x13151c),carbon=textile(0x20232b),shadowSilk=textile(0x282930),slateSilk=textile(0x343542);
const steel=metal(0x767780,.71,.42),brushed=metal(0x454752,.61,.46),pewter=metal(0x9d9da2,.77,.36),boot=metal(0x17171b,.1,.61);
const bandage=rough(0x303039,tex.cowhide,{roughness:.81,side:T.DoubleSide,bumpMap:fabric,bumpScale:.003});
for(const m of [soot,carbon,shadowSilk,slateSilk]){
 m.bumpScale=.002;m.roughness=.87;m.envMapIntensity=.65;
}
// 用正面投影给立体五官上色，眼、眉、嘴唇用独立曲线控制神态。
const complexion=painting(768,768,(c,w,h)=>{
 c.scale(w/180,h/240);c.translate(90,99.6);
 const pigment=rng(4125);
 const wash=(x,y,rx,ry,col,rot=0)=>{
  c.save();c.translate(x,y);c.rotate(rot);c.scale(rx,ry);
  let grad=c.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
 };
 c.fillStyle='#b38978';c.fillRect(-90,-100,180,240);
 wash(0,-14,77,169,'#dec2b7');wash(0,36,56,84,'#dfc0b3');
 for(let k of [-1,1]){
  c.save();c.scale(k,1);
  wash(31,1,28,19,'#5e3f3cc4',-.15);
  wash(45,29,26,27,'#ba756952',-.26);
  wash(56,61,17,37,'#6b3c32a6',.42);
  wash(19,21,14,35,'#994b476b',-.16);
  wash(31,-20,26,12,'#ffe6cdb9',-.2);
  wash(41,15,18,6,'#ffe1c696',-.33);
  c.fillStyle='#3b2424';c.beginPath();c.moveTo(15,4);c.quadraticCurveTo(23,-7,49,-4);c.quadraticCurveTo(33,12,15,4);c.fill();
  c.save();c.beginPath();c.moveTo(16,4);c.bezierCurveTo(21,-2,31,-5,46,-2);c.bezierCurveTo(34,6.5,25,6.5,16,4);c.clip();
  c.fillStyle='#dccbbd';c.fillRect(14,-8,38,20);
  c.fillStyle='#39241e';c.beginPath();c.arc(31,.2,6.3,0,TAU);c.fill();
  c.fillStyle='#120f0f';c.beginPath();c.arc(31,-.2,4,0,TAU);c.fill();
  c.fillStyle='#ffe8d7';c.beginPath();c.arc(31-2*k,-1.5,.99,0,TAU);c.fill();c.restore();
  c.lineWidth=.87;c.strokeStyle='#7b493c';c.beginPath();c.moveTo(16,.2);c.bezierCurveTo(22,-6,30,-7,50,-5.5);c.stroke();
  c.fillStyle='#271c1b';c.beginPath();c.moveTo(9,-10);c.bezierCurveTo(22,-11,45,-25,61,-19);c.quadraticCurveTo(44,-19,19,-6);c.lineTo(12,-6);c.fill();
  for(let i=0;i<80;i++){
   const a=11+pigment()*41,y=-9-.22*(a-11)-pigment()*5;
   c.strokeStyle='#32201e99';c.lineWidth=.35;c.beginPath();c.moveTo(a,y+4.5);c.lineTo(a+6,y);c.stroke();
  }
  wash(12,45,9,7,'#6f3b37cc',-.36);wash(10.5,46,6,2,'#4e2523fe',-.26);
  c.restore();
 }
 wash(0,40,13,10,'#ffe7cb');wash(0,49,14,5,'#793f36ae');
 wash(0,22,6,26,'#ffe9d0b8');wash(0,67,29,19,'#894a43a0');
 c.fillStyle='#895e53';c.beginPath();c.moveTo(-26,71);c.lineTo(-7,65);c.lineTo(0,66);c.lineTo(7,65);c.lineTo(26,71);c.quadraticCurveTo(0,77,-26,71);c.fill();
 wash(0,76,21,8,'#a26c69');wash(0,73,27,2,'#392923');
 wash(0,88,16,5,'#814c43b6');wash(0,96,22,11,'#f3d2b0b0');
 for(let j=0;j<12600;j++){
  c.fillStyle=pigment()>.5?'#693f3617':'#ffe1cb1d';c.fillRect(150*pigment()-75,203*pigment()-82,.31,.28);
 }
});
const skin=std(0xe7e3df,{map:complexion,roughness:.73,envMapIntensity:.59});
const flesh=std(0xb87f68,{roughness:.74});
const brow=std(0x372d2a,{roughness:.79});
// 以眼线为基准；鼻背、颊骨、眼眶与唇缘有独立深度，侧脸仍有完整轮廓。
const eyeHeight=.144;
function headShape(u,v){
 const y=.022+v*.237,mm=(y-eyeHeight)*1000;
 const rows=[[-122,7,12,65],[-118,26,30,48],[-101,43,58,23],[-78,59,74,2],[-53,68,84,-4],[-27,74,91,-9],[-8,77,96,-10],[12,78,99,-9],[40,79,101,-11],[67,75,93,-12],[86,61,75,-13],[105,37,46,-11],[115,1,2,-11]];
 let n=1;while(n<rows.length-1&&rows[n][0]<mm)n++;
 const a=rows[n-1],b=rows[n],f=clamp((mm-a[0])/(b[0]-a[0]));
 const angle=u*TAU-PI,xx=sin(angle)*mix(a[1],b[1],f),x=abs(xx),front=cos(angle);
 const relief=(u,v,w,h)=>exp(-(((x-u)/w)**2+((mm-v)/h)**2));
 let z=front*mix(a[2],b[2],f)+mix(a[3],b[3],f);
 z+=max(0,front)*(
  7*relief(34,-23,23,16)-6.6*relief(31,1,18,10)+5*relief(28,11,26,9)
  +18*relief(0,-21,8.1,31)+19*relief(0,-39,10.1,8.4)+12*relief(11,-43,6.8,6.1)
  -3*relief(16,-46,5,9)+8*relief(1,-64,27,10)+6.1*relief(1,-74,22,4.4)
  +9*relief(0,-100,26,15)-3*relief(0,-88,19,5));
 return [xx/1000,y,z/1000+.029,.5+xx/180,.585+mm/240];
}
build(neck,g=>{
 mesh(g,gridGeo(106,94,headShape),skin);
 for(const k of [-1,1]){
  const ear=group(g,k*.075,.126,.012);ear.rotation.z=-k*.28;
  oval(ear,flesh,k*.002,0,0,.016,.035,.018);oval(ear,bandage,k*.013,0,.005,.005,.021,.011);
 }
});

// 发根沿中分向后梳拢，鬓发与后束分开。每绺有独立的弧度、色差和收尖。
const fiber=painting(256,128,(c,w,h)=>{
 c.fillStyle='#edeeee';c.fillRect(0,0,w,h);
 const random=rng(537);
 for(let i=0;i<360;i++){
  c.strokeStyle='rgba(35,29,33,'+(.04+random()*.205)+')';c.lineWidth=.3+random()*1.4;
  const x=random()*w;c.beginPath();c.moveTo(x,-1);c.quadraticCurveTo(x+random()*4-2,64,x,129);c.stroke();
 }
});
fiber.colorSpace=T.SRGBColorSpace;
const tints=[0xcecfd0,0xdadbdc,0xe7e7e5,0xdce0e3,0xadb0b4,0xa5a9af].map(c=>std(c,{map:fiber,emissive:0x24272b,emissiveIntensity:.67,roughness:.65,metalness:.03,side:T.DoubleSide,bumpMap:fiber,bumpScale:.0002}));
const silverColors=[0xb3b4b9,0xd6d6d3,0xc4c5ce,0xddd9d6].map(c=>std(c,{roughness:.75,metalness:.02}));
function lock(parent,m,points,w,thick=.53,n=18){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
 let side=V(),normal=V(),prev=V(),origin=V();
 const geo=gridGeo(7,n,(u,v,i)=>{
  if(!i){
   curve.getPoint(v,origin);const tangent=curve.getTangent(v);
   if(!v){prev.copy(abs(tangent.x)>.92?axisZ:axisX)}
   side.crossVectors(tangent,prev).normalize();normal.crossVectors(side,tangent).normalize();prev.copy(normal);
  }
  const p=origin.clone(),width=w*(.67+.52*sin(PI*v))*(1-.97*pow(v,3.7));
  p.addScaledVector(normal,width*cos(TAU*u));p.addScaledVector(side,width*thick*sin(TAU*u));
  return [p.x,p.y,p.z,u,v];
 },true);
 mesh(parent,geo,m);
}
build(neck,g=>{
 // 贴头的发底前短后长，耳旁的轮廓留出额头和颧骨。
 const scalp=gridGeo(60,26,(u,v)=>{
  const a=(u-.5)*TAU,limit=mix(2.73,.96,smooth(.03,.87,cos(a))),t=v*limit;
  const m=.094*(1+.009*sin(34*a+3*t));
  return [m*sin(t)*sin(a),.149+.119*cos(t),.013+.113*sin(t)*cos(a),u,v];
 },true);mesh(g,scalp,tints[4]);
 for(const k of [-1,1]){
  for(let i=0;i<12;i++){
   const f=i/11;
   lock(g,tints[(i+1)%5],[[.003*k,.212+.039*f,.103-.137*f],
    [k*(.034+.006*f),.254+.017*f,.085-.139*f],
    [k*(.074-.029*f),.219+.032*f,.038-.137*f],
    [k*(.093-.063*f),.16+.017*f,-.062-.048*f],
    [k*.024,.119,-.111],[k*.015,.102,-.13]],.019-.002*f,.73);
  }
  for(let i=0;i<8;i++){
   const f=i/7,chin=.019+.094*f-.024*sin(i*2.39);
   lock(g,tints[[3,0,2,4,1,5,1,3][i]],[[k*(.052+.021*f),.212,.071-.088*f],
    [k*(.078+.015*f),.188,.055-.112*f],[k*(.089+.008*sin(2*i)),.118,.064-.16*f],
    [k*(.092-.027*f+.006*cos(i)),.056+.025*f,.041-.151*f],
    [k*(.071+.028*sin(i*.72)),chin-.026,.068-.204*f]],.008+.008*hash(76+i*k),.54);
  }
  // 两侧额发的长度错开，正面保留眼部，侧面能看到层次。
  for(let i=0;i<10;i++){
   const j=i/9;
   lock(g,tints[[2,3,0,1,4,1,2,0,1,4][i]],[[k*.005,.228+.013*j,.089-.023*j],
    [k*(.021+.014*j),.234+.017*j+.009*hash(31*i+k),.108-.013*j],
    [k*(.041+.024*j),.184+.027*j,.114-.03*j],
    [k*(.059+.036*j),.124+.031*j+.025*sin(i*2.18+k),.107-.048*j],
    [k*(.073+.037*j),.077+.078*j+.019*sin(i*2.18+k),.098-.168*j],
    [k*(.055+.049*j+.018*sin(i*2.18)),.012+.119*j+(k<0?.009:-.01),.128-.24*j]],.008+.004*hash(74+i),.32,23);
  }
  for(let i=0;i<44;i++){
   const j=hash(51+i*k),x=hash(i+37.4);
   const front=i<22;
   const points=front?[[.004*k,.23,.093],[(.012+.044*j)*k,.248+.022*x,.107-.037*j],[k*(.03+.053*j),.205-.023*x,.122-.037*j],[k*(.048+.051*j),.107+.056*j,.114-.063*j],[k*(.053+.069*x),.009+.116*j,.128-.178*j]]:
   [[.008*k,.25,.061-.134*j],[k*.044,.271,.037-.119*j],[k*(.091+.013*x),.174+.04*j,.026-.084*j],[.071*k,.154,-.101],[k*.015,.117,-.124]];
   path(g,silverColors[i%4],points,.00032+.00046*hash(i*3.9),15,3).castShadow=false;
  }
 }
 // 发际线两侧有短碎发，前绺沿着眉骨让开眼眶，鬓角收拢至颊侧。
 for(const k of [-1,1]){
  for(let i=0;i<4;i++){
   let f=i/3;
   lock(g,tints[[3,0,2,3][i]],[[.006*k,.21+.007*f,.101],[.02*k,.233+.009*f,.112],
    [k*(.041+.013*f),.184+.018*f,.112],[k*(.051+.026*f),.117+.02*f,.112-.029*f],
    [k*(.065+.022*f),.075+.012*f,.114-.02*f],
    [k*(.062+.028*f),.041+.009*f,.158-.014*f],
    [k*(.036+.048*f),-.005+.023*f+(k>0?.006:0),.181-.024*f]],.004+.005*f,.50,25);
  }
 }
 lock(g,tints[2],[[.005,.227,.098],[-.01,.209,.116],[-.013,.193,.127],[-.019,.174,.127],[-.031,.151,.125]],.0033,.34);
 oval(g,tints[4],0,.121,-.098,.051,.044,.042);
 oval(g,bandage,0,.108,-.124,.042,.034,.037);
});
// 发束固定在束带处。转头时，发梢仍随重力下垂，避免整束穿进背部。
const ponytail=group(neck,0,.11,-.127);
drawCloth.push((t,q)=>{ponytail.rotation.y=-neck.rotation.y*.91-.16*(1-q)});
for(let j=0;j<11;j++){
 const a=TAU*j/11,f=hash(22+j),len=.428+.178*f;
 drawCloth.push(cloth(ponytail,tints[j%5],5,19,(u,v,t,q,r)=>{
  const angle=a+(u-.5)*1.54+.43*v,rad=(.032+.019*sin(PI*v))*(1-v*v*.95);
  const flex=v*v*(.011+.034*q)*sin(8*v-t*(3.2+q*5.7)+a*.64);
  return [rad*cos(angle)+v*(.018*sin(4*v+a)+.041*sin(2*t)*v+.087*r)+flex,
   rad*sin(angle)*(.48+.62*q)-len*v*(.75-.714*q)+.022*v*cos(8*v-t*5+a)+q*flex*.55,
   -(.229-.083*q)*sin(v*1.91)-len*v*(.74+.632*q)+rad*sin(angle)*(1.12-q)];
 }));
}

// 坐姿、叠襟与束腰
build(hips,g=>{
 oval(g,soot,0,.093,0,.18,.121,.146);
 for(let k of [-1,1]){
  let sk=group(g,.177*k,.149,-.065);sk.rotation.z=k*.53;
  loft(sk,carbon,[[-.307,.13,.17,-.025,0,.099],[-.135,.14,.17,0,0,.07],[.014,.103,.151,0,0,.068],[.064,.052,.124]],24,
   (p,a)=>{p[1]-=.045*cos(2*a)+.056*sin(a);return p});
  for(let n=0;n<4;n++){
   let y=.047+n*.029;
   loft(sk,bandage,[[y-.11,.145-n*.011,.177],[y-.081,.137-n*.01,.175]],18);
  }
 }
});
for(const k of [-1,1]){
 const seat=group(hips,.11*k,.113,.012);riderLegs.push({k,seat});
 build(seat,g=>{
  const hip=V(0,0,0),knee=V(.28*k,-.21,.26),bootPos=V(.318*k,-.58,.10);
  sleeve(g,carbon,hip,knee,[[0,.115],[.24,.142,.98,.041],[.51,.14,.96,.068],[.8,.118,1,.083],[.9,.125,1,.046],[1,.092]]);
  oval(g,soot,knee.x,knee.y,knee.z,.106,.106,.098);
  sleeve(g,boot,knee,bootPos,[[0,.086],[.25,.103],[.63,.078,1,.071],[.75,.062,1,.094],[1,.067]]);
  for(let n=0;n<5;n++)trim(g,n%2?bandage:soot,knee,bootPos,.26+n*.112,.106-n*.008,.033);
  trim(g,brushed,knee,bootPos,.225,.109,.014);trim(g,brushed,knee,bootPos,.784,.074,.017);
  oval(g,boot,bootPos.x,bootPos.y-.017,bootPos.z+.063,.076,.072,.146);
  oval(g,soot,bootPos.x,bootPos.y-.06,bootPos.z+.077,.082,.028,.149);
  oval(g,bandage,bootPos.x,bootPos.y-.018,bootPos.z+.155,.068,.052,.086);
 });
}
build(saddle,g=>{
 for(const k of [-1,1]){
  path(g,hide,[[.28*k,-.03,-.02],[.393*k,-.231,.042],[.423*k,-.376,.115],[.429*k,-.421,.165]],.019);
  path(g,steel,[[.43*k,-.402,.19],[.512*k,-.484,.19],[.51*k,-.542,.19],[.432*k,-.557,.19],[.359*k,-.54,.19],[.363*k,-.466,.19],[.43*k,-.402,.19]],.013);
 }
});
function knot(g,x,y,z,rad){
 oval(g,brushed,x,y,z,rad,rad,.009);
 ring(g,pewter,x,y,z+.007,rad*.92,.0029);
 ring(g,steel,x,y,z+.013,rad*.62,.0037);
 for(let j=0;j<8;j++){
  const a=j*PI/4;
  oval(g,pewter,x+.67*rad*sin(a),y+.67*rad*cos(a),z+.011,.0048,.0051,.006,true);
 }
 oval(g,steel,x,y,z+.012,rad*.47,rad*.46,.015,true);
}
build(torso,g=>{
 loft(g,soot,[[-.06,.189,.156,0,0,.066],[.05,.151,.129,0,0,.071],[.164,.15,.129,0,0,.043],[.253,.194,.153,0,0,.035],[.371,.238,.155,0,0,.031],[.43,.219,.119],[.473,.09,.091]],42);
 const wrap=group(g);wrap.rotation.z=.046;
 for(let i=0;i<5;i++){
  let y=.012+i*.023;
  loft(wrap,i===3?shadowSilk:carbon,[[y,.184,.148,0,0,.041],[y+.024,.186,.148],[y+.049,.175,.14]],28,
   (p,a)=>{p[1]+=.03*sin(2*a+i*.61);return p});
 }
 loft(g,bandage,[[.047,.195,.153],[.097,.191,.156]],32);
 knot(g,.068,.064,.15,.034);
 for(let i=0;i<14;i++){
  let a=TAU*i/14;
  oval(g,brushed,.192*cos(a),.079,.158*sin(a),.008,.008,.008,true);
 }
 // 宽围领由多层起伏的布环构成，随前倾遮住下颌下缘。
 loft(g,carbon,[[.384,.18,.164],[.465,.166,.134],[.526,.114,.112]],32);
 for(let j=0;j<5;j++){
  const y=.368+j*.037,w=.197-.013*j;
  loft(g,[soot,carbon,soot,shadowSilk,carbon][j],[[y-.02,w-.028,w*.78,0,0,.047],[y+.014,w,w*.86,0,0,.046],
   [y+.043,w-.013,w*.88,0,0,.038],[y+.058,w-.021,w*.77],[y+.048,w-.045,w*.62]],48,(p,a)=>{
    p[0]+=.008*sin(5*a+j);p[1]+=.031*sin(a+j*1.04)+.014*cos(4*a+j*.51)-.017*cos(a);
    p[2]+=.013;return p;
   });
 }
 // 向上折返的领沿覆盖下巴，留出交叠的布纹和阴影。
 for(let j=0;j<3;j++){
  const y=.425+j*.019;
  const collar=loft(g,[soot,shadowSilk,soot][j],[[y-.038,.139,.149],[y+.013,.155,.159],
    [y+.028,.147,.146],[y+.043,.14,.142],[y+.038,.121,.125]],56,(p,a)=>{
    p[1]+=.015*sin(2*a+.61*j)+.006*sin(6*a+j)+.018*cos(a);
    p[2]+=.021+.015*sin(4*a+.53*j);return p;
  });
  collar.rotation.z=.088-j*.071;
 }
 for(let k of [-1,1]){
  path(g,soot,[[k*.124,.411,.128],[k*.119,.336,.143],[k*.084,.276,.16],[k*.049,.123,.135]],.013,11);
  path(g,shadowSilk,[[k*.178,.378,.129],[k*.142,.326,.138],[k*.114,.24,.138],[k*.097,.126,.123]],.009,10);
 }
 const strapPts=[[.165,.437,-.118],[.183,.454,.038],[.156,.392,.161],[.11,.303,.171],[.012,.2,.169],[-.095,.109,.129],[-.168,.086,.089]];
 path(g,bandage,strapPts,.027,25);
 for(let k of [-1,1]) path(g,brushed,strapPts.map(([x,y,z])=>[x+k*.014,y-k*.012,z+.021]),.0019,19,4);
 knot(g,.146,.366,.192,.043);ring(g,steel,-.06,.139,.173,.025,.006);
 // 斜背的行装在背后形成清楚的对角线，表面无发光。
 const bag=group(g,-.014,.28,-.204);bag.rotation.z=.64;
 const a=V(0,-.62,0),b=V(0,.56,0);
 sleeve(bag,boot,a,b,[[0,.031,1.24],[.05,.041,1.31],[.73,.046,1.35],[.76,.031],[.97,.031],[1,.033]],14);
 for(const [f,s,l] of [[.03,.049,.021],[.706,.057,.024],[.739,.063,.034],[.754,.073,.014],[.969,.036,.012],[.994,.044,.027]])trim(bag,brushed,a,b,f,s,l);
 for(let j=0;j<12;j++)trim(bag,j%3===1?shadowSilk:bandage,a,b,.777+.015*j,.033,.012);
 const sash=group(g,0,.313,-.132);sash.rotation.z=-.76;
 block(sash,bandage,0,-.006,0,.059,.55,.042);
});

// 层片随上臂一起抬起，留出腋下和内肘的空间。
const worn=painting(512,384,(ctx,w,h)=>{
 const gen=rng(704);ctx.fillStyle='#cbcbd0';ctx.fillRect(0,0,w,h);
 for(let i=0;i<4000;i++){
  let px=gen()*w,py=gen()*h;
  ctx.strokeStyle=i%3===0?'#fffcf2aa':'#49353244';ctx.lineWidth=gen()*1.7;
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+gen()*24,py+5*gen()-2.5);ctx.stroke();
 }
});
worn.colorSpace=T.SRGBColorSpace;
const blueSteel=std(0x7b7e86,{map:worn,roughness:.47,metalness:.5,bumpMap:worn,bumpScale:.003,side:T.DoubleSide});
const darkSteel=std(0x2c3038,{map:worn,roughness:.53,metalness:.38,bumpMap:worn,bumpScale:.002,side:T.DoubleSide});
function leftPauldron(g){
 const plates=group(g,.008,.005,.003);plates.rotation.order='ZXY';plates.scale.set(.86,.816,.804);
 build(plates,base=>{
  for(let i=0;i<5;i++){
   const f=i/4,w=.136+.009*sin(PI*f)-.007*f,h=.014+.043*i;
   const point=(u,v,offset=0)=>{
    const a=(u-.5)*3.68,b=cos(a);
    const r=w+.018*v+.004*sin(PI*v)+offset;
    return [b*r+.007,-h-v*.06-.039*b+.006*cos(6*a)*v,sin(a)*(r+.009)];
   };
   mesh(base,gridGeo(26,5,(u,v)=>point(u,v),true),i<2?darkSteel:blueSteel);
   const lip=Array.from({length:26},(_,i)=>point(i/25,1,.001));
   path(base,i<1?brushed:pewter,lip,.0027,32,5);
   for(let j=0;j<5;j++){
    const [x,y,z]=point(.09+.205*j,.68,.003);
    oval(base,steel,x,y,z,.0053,.0055,.0054,true);
   }
  }
  const shell=(u,v,d=0)=>{
   const a=(u-.5)*PI*1.26,b=cos(a),r=.028+.125*v;
   return [r*b-.002+d,.106-.113*v*v-.075*v*b+.012*sin(a*4)*v*v,(r+.024*v)*sin(a)];
  };
  mesh(base,gridGeo(32,12,(u,v)=>shell(u,v),true),darkSteel);
  for(const v of [.81,1]){
   const lip=Array.from({length:26},(_,j)=>shell(j/25,v,.002));
   path(base,v===1?brushed:steel,lip,v===1?.006:.0026,28,5);
  }
  oval(base,brushed,-.006,.087,.006,.067,.027,.082);
  for(let j=0;j<6;j++){
   const [x,y,z]=shell(.12+.15*j,.9,.001);
   oval(base,steel,x,y+.004,z,.005,.005,.004,true);
  }
 });
 return plates;
}


// 上臂与前臂分段旋转，缰绳挂在拳套上，击打时另一只手仍握缰。
for(const k of [-1,1]){
 const shoulder=group(torso,.193*k,.388,.009),upper=group(shoulder),arm=group(shoulder),anchor=group(arm,0,.292,.01);
 const point=V(0,.285,0);
 upper.scale.set(.88,1,.88);arm.scale.set(.915,1,.915);
 build(upper,g=>{
  sleeve(g,carbon,V(),point,[[0,.104],[.16,.123,1,.093],[.49,.115,.9,.053],[.64,.118,.96,.09],[.82,.089,1,.121],[1,.082]]);
  oval(g,carbon,0,.267,0,.091,.079,.092,true);
  loft(g,soot,[[.097,.127,.134,0,0,.06],[.137,.134,.141,0,0,.085],[.237,.119,.134,0,0,.115]],29,
   (p,a)=>{p[1]+=.021*cos(8*a)+.009*sin(17*a);return p});
 });
 build(arm,g=>{
  sleeve(g,boot,V(),point,[[0,.078],[.24,.074],[.72,.054],[.82,.059],[1,.042]],18);
  for(let j=0;j<6;j++)trim(g,j%2?brushed:bandage,V(),point,.13+j*.122,.081-j*.004,.027);
  for(let j of [.114,.73])trim(g,steel,V(),point,j,.088-j*.033,.008);
  oval(g,boot,0,.297,0,.057,.066,.056);
  for(let j=0;j<4;j++){
   oval(g,bandage,-.026*k,.283+.018*j,.017,.037,.013,.043,true);
   oval(g,brushed,.041*k,.272+.018*j,.009,.016,.012,.02,true);
  }
  oval(g,boot,0,.276,.042,.031,.044,.027,true);
 });
 const bit=group(skull,k*.112,-.384,.165);
 const plate=k===1?leftPauldron(shoulder):null;
 riderHands.push({k,shoulder,upper,arm,anchor,plate});
 bridles.push({k,anchor,bit,line:dynamicLine(mount,hide,.011),line2:dynamicLine(mount,strap,.009)});
}
function bendArm(hand,h,stow,q){
 const {k,shoulder,upper,arm}=hand,p=race.player;
 const active=h.sign===k,attack=active?h.power:0,draw=active?h.draw:0;
 const dest=V(-k*.072,-.172-.044*q,.413+.02*q);
 if(draw)dest.lerp(V(k*.233,.04,-.123),draw);
 if(attack){
  const b=race.riders[p.attack.target],end=V(k*.554,.096,.125);
  if(b){
   const to=at(b.s,b.x+k*.23,2.18+b.height);shoulder.worldToLocal(to);
   end.copy(to);
  }
  dest.lerp(end,attack);
 }
 if(p.down)dest.set(.32*k,.23,.17);
 dest.y+=stow*.121;dest.z-=stow*.076;
 const length=clamp(dest.length(),.056,.574),dir=dest.normalize();
 const out=V(k*.43,-1,-.46);
 out.addScaledVector(dir,-out.dot(dir)).normalize();
 const l1=.285,l2=.292,projection=(length*length+l1*l1-l2*l2)/(2*length);
 const mid=dir.clone().multiplyScalar(projection).addScaledVector(out,sqrt(max(0,l1*l1-projection*projection)));
 upper.quaternion.setFromUnitVectors(axisY,mid.clone().normalize());
 if(hand.plate){hand.plate.rotation.z=atan2(mid.x,-mid.y);hand.plate.rotation.x=-atan2(mid.z,Math.hypot(mid.x,mid.y))}
 arm.position.copy(mid);
 arm.quaternion.setFromUnitVectors(axisY,dir.multiplyScalar(length).sub(mid).normalize());
}
// 不规则的双层后摆。碎边按纱缕分叉，转弯受惯性影响，疾驰时迎风抬起。
for(let layer=0;layer<2;layer++){
 const model=layer?soot:shadowSilk;
 drawCloth.push(cloth(torso,model,74,26,(u,v,t,q,r)=>{
  const a=u*2-1,b=abs(a);
  const notch=.14*pow(abs(sin(29*a+.65*layer)),10)+.21*pow(abs(sin(9*a+2*layer)),17)+.088*hash(round(74*u)+layer);
  const d=v*((layer?.92:1.18)+.128*sin(6*a+layer)-.115*b)-pow(v,5)*notch;
  const fold=.029*sin(a*16-3*v+t)+.019*cos(a*31+3*v-t)+.006*sin(a*49+7*v);
  const wave=.127*sin(12*v-t*(3.9+5.3*q)+a*3)+.035*sin(22*v+a*11-9*t);
  const posX=a*(.25+.142*pow(v,.72)+.084*q*v)+v*v*(.244*r+wave*(.25+.57*q))-.04*layer;
  const posY=.412-d*(.966-.492*q)+.053*layer+fold*sin(PI*v)-.143*v*b+wave*v*q*.78;
  const posZ=-.149+b*.079-d*(.23+.541*q)-.305*smooth(0,.63,v)+fold-.101*layer+.39*wave*v-.12*sin(PI*v);
  return [posX,posY,posZ];
 }));
}
for(let j=0;j<10;j++){
 const a=hash(j+20)*1.94-.97,b=abs(a),len=.42+.71*hash(j+21.4);
 drawCloth.push(cloth(torso,j%2?carbon:soot,3,15,(u,v,t,q,r)=>{
  const f=sin(8*v+4*a-(4.6+q*3)*t),d=len*v*(.90+.17*u);
  return [a*(.219+.174*v)+v*v*(.29*r+.12*f)+(u-.5)*(.06-.04*v),.39-d*(.86-.62*q)+v*.104*f-.12*b*v,-.213-.44*sin(1.4*v)-d*(.177+.57*q)+.1*f*v];
 }));
}
await loadStep(54,'系紧行装');
