// 山路、长桥和关城。把沿途摆放数据和绘制分离，只为当前视野附近的实例提交矩阵。
const seasons=[], pools=[], chunkMeshes=[], waterLevel=-.57;
const graph=group(scene), staticLand=group(scene), ranges=group(scene);
const scratchObj=new T.Object3D();
class Grove{
 constructor(template,far=124,back=18){
  this.place=[];this.far=far;this.back=back;this.cache=[];
  template.traverse(o=>{if(o.isMesh)this.cache.push({geo:o.geometry,mat:o.material,cast:o.castShadow,receive:o.receiveShadow})});
  pools.push(this);
 }
 add(s,x=0,y=0,angle=0,scale=1,pitch=0,roll=0,tint=0xffffff,absolute=false){
  const o=scratchObj;
  o.position.set(routeX(s)+x,(absolute?0:roadY(s))+y,-s);
  o.rotation.set(pitch,angle,roll,'YXZ');
  if(Array.isArray(scale))o.scale.set(...scale);else o.scale.setScalar(scale);
  o.updateMatrix();
  this.place.push({s,m:o.matrix.clone(),color:tint!==0xffffff?(tint.isColor?tint:C(tint)):null});
 }
 seal(){
  this.place.sort((a,b)=>a.s-b.s);
  const p=this.place;if(!p.length)return;
  let len=0,j=0;for(let i=0;i<p.length;i++){while(j<p.length&&p[j].s-p[i].s<=this.far+this.back+12)j++;len=max(len,j-i)}
  this.batches=this.cache.map(({geo,mat,cast,receive})=>{
   const m=new T.InstancedMesh(geo,mat,len);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.castShadow=cast;m.receiveShadow=receive;m.frustumCulled=false;
   graph.add(m);return m;
  });
  this.colored=p.some(o=>o.color!==null);this.white=C(0xffffff);this.a=this.b=-1;
 }
 refresh(s,launch=false){
  if(!this.batches)return;
  const p=this.place;
  const seek=k=>{let a=0,b=p.length;while(a<b){const m=(a+b)>>1;if(p[m].s<k)a=m+1;else b=m}return a};
  const a=seek(s-this.back),b=seek(s+this.far);
  if(this.a===a&&this.b===b)return;this.a=a;this.b=b;
  for(const m of this.batches){
   m.count=b-a;m.visible=b>a;
   for(let i=a;i<b;i++){const o=p[i];m.setMatrixAt(i-a,o.m);if(this.colored)m.setColorAt(i-a,o.color||this.white)}
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
 }
}
const grove=(func,far=110,back=19)=>new Grove(build(null,func),far,back);
function simplex(x,y){return .5+.22*sin(x*1.8+y*1.6)+.17*sin(x*3.3-y*2.1)+.09*sin(x*8.7+y*6.3)+.05*sin(x*14.1-y*9.8)}
function sideH(s,x){
 const a=abs(x);if(x>5&&abs(s)<55)return -smooth(5.2,34,x)*(1-smooth(23,55,abs(s)))*15.5;const k=sin(s*.051+.72*x)+sin(s*.185-x*.57);
 if(s>=bridgeStart&&s<townStart)return 0;
 const built=s>townStart?1:0,flat=built?13:5;
 return smooth(flat,flat+5,a)*(.29+.2*k+.36*simplex(s*.4,x*.21))
 +smooth(flat+3,flat+22,a)*(.98+3.2*sin(s*.033+Math.sign(x)*2.8)+2.1*sin(s*.13+x*.35))
 +smooth(17,61,a)*(3.7+6.68*sin(.061*s+x*.123)+9*simplex(x*.14,s*.048))
 +smooth(4.25,6,a)*(.039*k-.07);
}
const noiseGLSL='float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}'+
 'float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const mud=rough(0xffffff,tex.dirt,{normalMap:tex.dirtN,normalScale:new T.Vector2(.82,.82),roughness:.91,vertexColors:true});
const cobble=rough(0xe4e1d7,tex.pave,{normalMap:tex.paveN,normalScale:new T.Vector2(.84,.84),roughness:.64,vertexColors:true});
const soil=rough(0xb7b79a,tex.leaves,{vertexColors:true});
function groundShader(mat,dirt){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uOther={value:tex.leaves};
  shader.fragmentShader='uniform sampler2D uOther;'+noiseGLSL+'\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\nvec2 st=vMapUv;float edge=abs(st.x*4.5);'+
    'float n=noise2(st*1.38)*.42+noise2(st*4.1)*.28+noise2(st*20.5)*.18+noise2(st*.46)*.29;'+
    'float mist=smoothstep(.66,.84,n);'+
    (dirt?'float shoulder=smoothstep(3.52,5.72,edge+(n-.5)*3.);vec3 leaf=texture2D(uOther,st*1.26+vec2(n*.071)).rgb;'+
    'diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.19,1.07,.93),leaf*.88,shoulder);'+
    'float rut=1.-smoothstep(.015,.24,abs(edge-1.44+n*.235));diffuseColor.rgb*=.88+n*.38-rut*.18;mist*=1.-shoulder;':
    'diffuseColor.rgb*=.83+n*.34;mist*=.75;')+
    'diffuseColor.rgb*=1.-.265*mist;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.21,mist*.89);');
 };
 mat.customProgramCacheKey=()=>dirt?'road':'bridge';
}
groundShader(mud,true);groundShader(cobble,false);
function groundPart(m,s0,s1,x0,x1,nx,ny,isLane,isBridge){
 const geo=gridGeo(nx,ny,(u,v)=>{
  const x=mix(x0,x1,u),s=mix(s0,s1,v),a=abs(x);
  let y=roadY(s);if(!isBridge)y+=sideH(s,x);
  if(!isLane)y-=.046;
  const dark=1-.25*smooth(3.3,5.2,a)-.1*sin(s*.38+x*.4)-.09*sin(.97*s+.29*x);
  const tint=isLane?C(0xffffff).multiplyScalar(dark):C(0xd6ceae).multiplyScalar(.6+.48*simplex(s*.07,x*.13));
  return [routeX(s)+x,y,-s,x/4.5,s/(isLane?4.7:5.8),tint];
 },false,true);
 const o=mesh(staticLand,geo,m,0,0,0,false);chunkMeshes.push({o,s0,s1});o.receiveShadow=true;
}
for(let [a,b] of [[-134,bridgeStart],[bridgeStart,townStart],[townStart,1940]]){
 for(let s=a;s<b;s+=48){
  const e=min(b,s+48),span=e-s,over=a===bridgeStart;
  groundPart(a>0?cobble:mud,s,e,-5.06,5.06,20,Math.ceil(span),true,over);
  if(!over){
   for(let k of [-1,1]){
    groundPart(soil,s,e,k===1?4.91:-68,k===1?68:-4.91,32,Math.ceil(span/2),false,false);
   }
  }
 }
}
// 远山的纵向褶皱与相叠雾色。
const peakBase=rough(0x686668,tex.crag,{vertexColors:true,side:T.DoubleSide,roughness:.97});
const distantMat=new T.ShaderMaterial({
 uniforms:{haze:fogUniform,eve:phaseUniform,cliff:{value:tex.crag},uSun:sunUniform},side:T.DoubleSide,
 vertexShader:'varying vec2 uv2d; varying vec3 norm; varying vec3 p; void main(){norm=normal;uv2d=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 haze;uniform float eve;uniform sampler2D cliff;uniform vec3 uSun;varying vec3 norm,p;varying vec2 uv2d;void main(){'+
 'float d=length(p.xz);vec3 c=texture2D(cliff,uv2d).rgb;float l=max(0.,dot(normalize(norm),uSun));'+
 'vec3 tint=mix(vec3(.075,.122,.145),vec3(.124,.082,.078),eve);vec3 base=tint*(.75+c.r*4.+l*.8);'+
 'float f=clamp(.52+(d-140.)*.0013-p.y*.0029,.3,.9);f+=.25*(1.-smoothstep(-8.,23.,p.y));'+
 'gl_FragColor=vec4(mix(base,haze,clamp(f,0.,.96)),1.);}'
});
function peak(x,z,y,r,h,n=32,l=19,shade=false){
 const seed=rand(0,100),bend=rand(-.34,.35),tw=rand(-.24,.24),flank=rand(.58,1.2);
 return gridGeo(n,l,(u,v)=>{
  let a=u*TAU;
  const e=.77+.129*sin(a*4+seed+v*.85)+.067*sin(a*9-v+seed*3)+.082*sin(a*16+seed)+.04*sin(a*29. +v*5);
  let d=(.02+pow(1-v,.42)*(.54+.4*pow(1-v,3))+.075*pow(sin(v*4),2))*r;
  d*=e*(1+.08*sin(v*33+a*3+seed)+.063*sin(v*13+a*6));
  const px=x+sin(a)*d+r*bend*v,pz=z+cos(a)*d*flank+r*tw*v;
  const py=y+h*v+h*.057*sin(a*4+v*8)*sin(v*PI)+.019*h*sin(a*12)*sin(v*PI);
  const color=C(0xdcd3c3).lerp(C(0x52604b),smooth(.47,.81,simplex(sin(a)*3+seed,v*5)));
  return [px,py,pz,u*r*.53,v*h*.116,color];
 },false,shade);
}
const skyline=group(scene);
for(let layer=0;layer<3;layer++){
 let buf=[];const count=18+layer*5;
 for(let j=0;j<count;j++){
  const a=(j+rand(-.36,.36))/count*TAU,d=rand(147,212)+layer*105;
  const h=(rand(44,104)+layer*41)*(.67+.29*abs(sin(a*2+1.83)));
  buf.push(peak(sin(a)*d,cos(a)*d,-34,rand(39,93)+layer*39,h*.44+32,42,21));
 }
 const o=mesh(skyline,BG.mergeGeometries(buf),distantMat,0,0,0,false);o.receiveShadow=false;
}
const cliffs=Array.from({length:6},()=>grove(g=>mesh(g,peak(0,0,-14,rand(16,29),rand(30,61),33,20,true),peakBase,0,0,0,false),192,82));
for(let s=-94;s<1970;s+=rand(19,34))for(const k of [-1,1]){
 let cl=pick(cliffs),cs=s+rand(-9,9),cx=k*rand(41,91),cy=rand(-14,-5),cr=rand(0,TAU),sc=rand(.75,1.35);
 if(!(k>0&&abs(s)<66))cl.add(cs,cx,cy,cr,sc,0,0,0xffffff,true);
}
const rockMat=rough(0x797778,tex.crag,{normalMap:tex.cragN,roughness:.94,side:T.DoubleSide});
function crag(detail){
 const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,uv=g.attributes.uv;
 let n=rand(0,50);
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.78+.32*simplex(x*1.35+n,y*1.19-z);
  x*=f;y*=f;z*=f; p.setXYZ(i,x+.21*y,y>0?sqrt(y):y,z);uv.setXY(i,(x+z*.38)*.53,y*.75-z*.31);
 }g.computeVertexNormals();
 // 按主要法线方向投射岩面纹理，避免陡坡上把石纹拉成长条。
 const no=g.attributes.normal;
 for(let i=0;i<p.count;i+=3){
  let a=abs(no.getX(i)),b=abs(no.getY(i)),c=abs(no.getZ(i));
  for(let j=i;j<i+3;j++)uv.setXY(j,(a>c&&a>b?p.getZ(j):p.getX(j))*.8,(b>a&&b>c?p.getZ(j):p.getY(j))*.8);
 }
 return g;
}
const boulders=[0,1,2,3].map(i=>grove(g=>mesh(g,crag(i<2?1:3),rockMat),i<2?39:105));
for(let s=-96;s<1910;s+=rand(.7,1.78)){
 const k=random()<.5?-1:1,x=k*rand(5.76,16);
 if(s<bridgeStart){
  if(k===1&&abs(s)<9)continue;const a=rand(.37,2.74);boulders[2+(s>0&&random()>.54?1:0)].add(s,x,sideH(s,x)-.42*a,rand(0,TAU),[a,a*rand(.52,1.13),a*rand(.77,2.25)],.08,rand(-.14,.14));
 }else if(s<townStart){
  if(random()<.29)boulders[2].add(s,k*rand(15,42),waterLevel-.8,rand(0,TAU),[rand(1,4.65),rand(1,3.87),rand(1,5.76)],0,0,0xffffff,true);
 }
 if(s>=bridgeStart)continue;
 for(let i=0;i<4;i++){
  const a=rand(.032,.15),xx=k*rand(2.55,5.38);
  boulders[i%2].add(s+rand(-.7,.7),xx,-.015,rand(0,TAU),[a,a*rand(.2,.66),a*1.2],0,0,random()>.5?0xa59b89:0xffffff);
 }
}
// 枫木由分叉枝干和不同朝向的叶簇组成，枝梢按世界坐标摆动。
function bendByWind(m,factor,leaves=false){
 m.onBeforeCompile=shader=>{
  shader.uniforms.uSeconds=timeUniform;
  shader.vertexShader='uniform float uSeconds;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+
   'vec3 wp = (instanceMatrix*vec4(transformed,1.)).xyz; float gust=sin(wp.z*.46+uSeconds*2.1+wp.x*.63)+.48*sin(wp.x*2.4-uSeconds*3.7+wp.y*.6);'+
   'transformed.x+=gust*'+factor.toFixed(4)+'*uv.y;transformed.z+=gust*'+(factor*.43).toFixed(4)+'*uv.y;');
  if(m.userData.doubleText){
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace(/\bvMapUv\b/g,'vec2(gl_FrontFacing ? 1.-vMapUv.x : vMapUv.x,vMapUv.y)'));
  }
  if(leaves){
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
    'vec3 baseLeaf=diffuseColor.rgb; vec3 amber=vec3(baseLeaf.r,baseLeaf.r*.45+baseLeaf.g*.36,baseLeaf.r*.06);'+
    'diffuseColor.rgb=mix(baseLeaf,amber,clamp(vColor.b-vColor.r*.7,0.,1.));');
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight+=diffuseColor.rgb*.19;\n#include <opaque_fragment>');
  }
 };
 m.customProgramCacheKey=()=>String(factor)+String(leaves);
}
const bark=rough(0x9d8e7e,tex.trunk,{roughness:.94}),maple=rough(0xffffff,tex.spray,{side:T.DoubleSide,alphaTest:.38,roughness:.84});
bendByWind(maple,.083,true);
function mapleTree(index){
 const root=group(),big=index%2===0, h=big?9.3:6.9;
 const bend=rand(-1.17,1.46),r=rand(.22,.435),b1=rand(-.48,.63);
 const treeTrunk=[];
 for(let j=0;j<11;j++){
  const v=j/10;treeTrunk.push([h*v-.3,r*(1-.89*v)*(j===0?1.86:1),r*(1-.88*v)*(j===0?1.82:1),b1*v+.096*sin(j),bend*v+.132*sin(j*1.41),.047]);
 }
 loft(root,bark,treeTrunk,12,(p,a,j)=>{p[4]=j*.41;return p});
 for(let j=0;j<5;j++){
  let a=j*TAU/5;segment(root,bark,V(.1,.61,.075),V(1.15*cos(a),-.15,1.1*sin(a)),r*.63,r*.22,6);
 }
 const geo=new T.PlaneGeometry(1,1,2,2),pa=geo.attributes.position;
 for(let i=0;i<pa.count;i++)pa.setZ(i,.34*pa.getX(i)**2+.21*pa.getY(i)**2+.074*pa.getY(i));
 geo.computeVertexNormals();
 function cluster(a,b,sz){
  const o=mesh(root,geo,maple);o.position.copy(a).lerp(b,.83);
  const dir=b.clone().sub(a).normalize();o.quaternion.setFromUnitVectors(axisY,dir);o.rotateY(rand(-PI,PI));
  o.scale.set(sz*1.42,sz,sz);o.receiveShadow=true;
 }
 for(let j=0;j<11;j++){
  const a=j*2.397+index,b=(j+rand(0,.7))/11,bh=.32+.62*b;
  const pt=V(bend*bh+.08,bh*h-.26,b1*bh),rad=(3.25-b*1.24)*rand(.85,1.36);
  const bendPt=pt.clone().add(V(rad*.43*cos(a),rand(.66,1.55),rad*.43*sin(a)));
  const end=pt.clone().add(V(rad*cos(a),rand(1.03,2.43),rad*sin(a)));
  segment(root,bark,pt,bendPt,(.49-b*.17)*r,.069,7,true);
  segment(root,bark,bendPt,end,.079,.012,6,true);
  for(let k=0;k<5;k++){
   const base=bendPt.clone().lerp(end,k/5);
   const az=a+rand(-1.34,1.34),len=rand(.95,1.95);
   const tip=base.clone().add(V(cos(az)*len,rand(-.29,1.7),sin(az)*len));
   segment(root,bark,base,tip,.035,.004,4,true);
   cluster(base,tip,rand(1.45,2.48));
   if(k%2===0)cluster(tip.clone().lerp(base,.45),tip.clone().add(V(rand(-.8,.8),rand(.25,.71),rand(-.68,.78))),rand(1.2,2.04));
  }
 }
 const m=bake(root);
 for(const o of m.children)if(o.material===maple){
  const n=o.geometry.attributes.normal;
  for(let j=0;j<n.count;j++)n.setXYZ(j,n.getX(j)*.74,.69+abs(n.getY(j))*.28,n.getZ(j)*.65);
 }
 return new Grove(m,93,25);
}
const mapleTypes=[0,1,2,3].map(mapleTree);
const treeColors=[0xc78e77,0xefbeab,0xdf854b,0x967664,0xcf9df0,0xeaaeff,0x9348ff,0x96664d];
function placeMaple(s,x,k=1,index=floor(random()*4),tint=pick(treeColors)){
 mapleTypes[index].add(s,x,sideH(s,x)-.19,rand(-PI,PI),[k,k*rand(.86,1.18),k],rand(-.052,.052),rand(-.16,.16),tint);
}
for(let k of [-1,1]){
 for(let s=-99;s<bridgeStart-3;s+=rand(4.5,9)){
  if(s>-9&&s<(k===1?12:8))continue;
  placeMaple(s,rand(5.68,11.9)*k,rand(.77,1.51));
  if(random()<.56)placeMaple(s+1,k*rand(12,24),rand(.94,1.74));
 }
 for(let s=townStart+6;s<1910;s+=rand(13,23)){
  if((s-townStart)%31>22)placeMaple(s,6.64*k,rand(.68,.88));
  placeMaple(s,rand(13,21)*k,rand(.95,1.73));
 }
}
placeMaple(-5.4,-6.21,1.13,0,0xf8baaf);placeMaple(5.2,7.06,1.13,3,0xffffff);placeMaple(7,-6.47,.97,1,0xe8c5ff);
const grassMat=std(0xeddda5,{vertexColors:true,side:T.DoubleSide,roughness:.87});
bendByWind(grassMat,.091);
function grasses(reed){
 const a=[];
 for(let i=0;i<(reed?23:37);i++){
  let x=rand(-.64,.64),z=rand(-.6,.6),ang=rand(0,TAU),th=rand(.015,.043),length=rand(.22,.77)*(reed?1.48:.74);
  let bend=rand(.07,.4),c=C(pick(reed?[0xeac37a,0xf1dfa9,0xb99a55]:[0x7d803b,0xb17b35,0x6d7536,0xb79f51,0x787438]));
  a.push(gridGeo(1,3,(u,v)=>{
   const w=th*(u-.5)*(1-v*.963);
   return [x+cos(ang)*w+sin(ang)*v*v*bend,v*length,z+sin(ang)*w-cos(ang)*v*v*bend,u,v,c.clone().multiplyScalar(.18+v*.87)];
  },false,true));
  if(reed&&i%2===0){
   const p=V(x+sin(ang)*bend,length,z-cos(ang)*bend);
   a.push(gridGeo(1,3,(u,v)=>[p.x+.146*sin(ang)*v+(u-.5)*.061*sin(PI*v),p.y+v*.174,p.z-.146*cos(ang)*v+(u-.5)*.048*sin(PI*v),u,v,C(0xffefd0)],false,true));
  }
 }
 return grove(g=>mesh(g,BG.mergeGeometries(a),grassMat,0,0,0,false),46);
}
const grassesA=grasses(false),reeds=grasses(true);
for(let k of [-1,1])for(let s=-50;s<bridgeStart;s+=rand(.25,.43)){
 const x=k*rand(4.56,7.17);if(k<0&&abs(s-1)<4.4)continue;
 (random()<.19?reeds:grassesA).add(s,x,sideH(s,x)-.079,rand(0,TAU),rand(.39,1.21),0,0,pick([0xfff3d3,0xccdaaa,0xcc9989,0xffffff]));
 if(random()<.8)grassesA.add(s+1,k*rand(6.24,10),.03,rand(0,TAU),rand(.61,2));
}
// 草丛的交叉弧面让从侧面接近时仍能看清细小叶片。
const wildMat=rough(0xdacb9b,tex.reed,{side:T.DoubleSide,alphaTest:.41,roughness:.95});
bendByWind(wildMat,.057);
const wild=grove(g=>{
 for(let k of [-1,1]){
  const o=mesh(g,gridGeo(6,3,(u,v)=>[(u-.5)*1.82,v*1.17,.25*sin(u*PI)+.146*v*v,u,v]),wildMat,0,0,0,false);
  o.rotation.y=k*.76;
 }
},53,15);
const plantsRng=rng(153);
for(const k of [-1,1])for(let d=-32;d<bridgeStart;d+=.71+plantsRng()*1.27){
 if(k<0&&abs(d-1)<6)continue;
 const x=k*(4.62+plantsRng()*2.5);
 wild.add(d,x,sideH(d,x)-.085,plantsRng()*TAU,.54+plantsRng()*.8,0,0,plantsRng()>.52?0xe0d9b1:0xb5a482);
}
const carpetMat=std(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.87});
const carpet=grove(g=>{
 const buf=[];for(let j=0;j<31;j++){
  const x=rand(-1.36,1.36),z=rand(-.69,.69),a=rand(0,TAU),r=rand(.024,.09),c=C(pick([0x99411b,0x7e2012,0xdaa042,0xc35111,0x5b4224,0x9b3521]));
  buf.push(gridGeo(1,2,(u,v)=>[x+r*(sin(a)*v*2+cos(a)*(u-.5)*(.5+.78*sin(v*PI))),.012+.02*v+rand(0,.02),z+r*(cos(a)*v*2-sin(a)*(u-.5)*1.23),u,v,c],false,true));
 }mesh(g,BG.mergeGeometries(buf),carpetMat,0,0,0,false);
},38);
for(let s=-33;s<1827;s+=rand(.51,1.21)){
 if(s>bridgeStart&&s<townStart&&random()<.84)continue;
 const k=random()<.5?-1:1;
 carpet.add(s,k*rand(2.34,4.81),.007,rand(0,PI),rand(.69,1.49));
 if(random()<.46)carpet.add(s,rand(-2.38,2.38),.008,rand(0,PI),rand(.57,1.09));
}
await loadStep(68,'丹枫成林');
// 关城木构。把大面屋坡、瓦垄、脊线和檐角分开塑形，靠镜头一侧保留斗拱与悬灯。
const timber=rough(0x72432e,tex.wood),cherry=rough(0xba4528,tex.wood),
 pillars=rough(0x9e2814,tex.trunk),beamPaint=rough(0x345959,tex.wood),
 slate=rough(0x4d5353,tex.slate,{side:T.DoubleSide,roughness:.66}),
 stone=rough(0x858584,tex.pave),brickwork=rough(0xb0a99d,tex.brick),
 ridge=metal(0x292d2c,.12,.62),railMetal=metal(0x846143,.47,.54),
 darkWood=rough(0x483026,tex.wood), lime=rough(0xffecc3,tex.pave);
const lanternTex=painting(256,256,(c,w,h)=>{
 const gen=rng(359);const grd=c.createLinearGradient(0,0,0,h);
 for(let [f,col] of [[0,'#49140a'],[.075,'#a1320e'],[.32,'#f98048'],[.5,'#ffac71'],[.68,'#ef7131'],[.85,'#bf4216'],[1,'#551b0d']])grd.addColorStop(f,col);
 c.fillStyle=grd;c.fillRect(0,0,w,h);
 for(let i=0;i<4600;i++){c.fillStyle=gen()>.5?'#3b080817':'#ffd08628';c.fillRect(gen()*w,gen()*h,.53+4*gen(),1)}
 for(let i=5;i<256;i+=11){c.fillStyle='#77251099';c.fillRect(0,i,w,1.5);c.fillStyle='#ffc25188';c.fillRect(0,i+2,w,.84)}
 for(let i=0;i<256;i+=16){c.fillStyle='#62100480';c.fillRect(i,0,1,h)}
});
const paneTex=painting(256,256,(c,w,h)=>{
 const gen=rng(8140),gr=c.createRadialGradient(142,159,14,126,122,182);
 gr.addColorStop(0,'#ffe8ae');gr.addColorStop(.55,'#e7bc89');gr.addColorStop(1,'#bc8850');c.fillStyle=gr;c.fillRect(0,0,w,h);
 for(let i=0;i<3800;i++){c.fillStyle=gen()>.6?'#713c2715':'#fffacc22';c.fillRect(gen()*w,gen()*h,3,1)}
 for(let i=0;i<14;i++){c.fillStyle='#652d151b';c.fillRect(0,h/14*i,w,2)}
});
const lightPaper=std(0xf3dbba,{map:paneTex,emissiveMap:paneTex,emissive:0xffc074,emissiveIntensity:.49}),
 lamp=std(0xc84116,{map:lanternTex,emissiveMap:lanternTex,emissive:0xffbd71,emissiveIntensity:.94,roughness:.85});
function tileBlock(g,m,x,y,z,w,h,d,sz=2.36){
 const b=new T.BoxGeometry(w,h,d),uv=b.attributes.uv;
 for(let i=0;i<uv.count;i++){
  let side=floor(i/4);uv.setXY(i,uv.getX(i)*(side<2?d:w)/sz,uv.getY(i)*(side===2||side===3?d:h)/sz);
 }
 return mesh(g,b,m,x,y,z);
}
function lantern(g,x,y,z,size=1,big=true){
 const o=group(g,x,y,z);o.scale.setScalar(size);
 segment(o,darkWood,V(0,.35,0),V(0,.68,0),.013,.013,6);
 for(let k of [-1,1])segment(o,ridge,V(0,k*.295,0),V(0,k*.35,0),.153,.149,10);
 const globe=loft(o,lamp,[[-.301,.142,.142],[-.253,.218,.218],[-.162,.249,.249],[0,.262,.262],[.16,.249,.249],[.254,.22,.22],[.301,.145,.145]],big?18:9);globe.castShadow=false;
 if(big){
  for(let i=0;i<10;i++){
   const a=TAU*i/10,r=sin(a),s=cos(a);path(o,ox,[[.15*r,-.3,.15*s],[.235*r,-.224,.235*s],[.266*r,0,.266*s],[.235*r,.224,.235*s],[.15*r,.3,.15*s]],.006,8,3);
  }
  for(const k of [-1,1])ring(o,railMetal,0,k*.278,0,.194,.008,PI/2);
 }
 segment(o,red,V(0,-.359,0),V(0,-.624,0),.025,.049,6);
 segment(o,railMetal,V(0,-.341,0),V(0,-.416,0),.044,.043,6);
}
function roof(g,x,y,z,w,d,height,quality=1){
 const node=group(g,x,y,z);let half=w/2,dep=d/2,top=max(.16,half-dep*.82);
 function tile(u,v,k){
  const a=u*2-1,rise=pow(abs(a),4.38);
  return [a*mix(half,top,v),height*(.68*v*v+.32*v+.275*rise*(1-v)+.049*pow(abs(a),10)*v),k*dep*(1-v),u*w*.42,v*d*.24];
 }
 for(let k of [-1,1]){
  const wseg=quality>0?20:10,seg=quality?8:4;
  mesh(node,gridGeo(wseg,seg,(u,v)=>tile(u,v,k),k<0),slate);
  mesh(node,gridGeo(wseg,1,(u,v)=>{const p=tile(u,0,k);p[1]-=v*.165;return p}),timber);
  // 瓦垄和向上收翘的翼角。
  const count=round(w/.254);
  if(quality>0)for(let i=1;i<count;i++){
   const a=i/count,pts=[0,.24,.53,.82,1].map(v=>tile(a,v,k).slice(0,3));
   path(node,ridge,pts,quality===2?.049:.032,quality===2?7:4,4);
   if(quality===2)segment(node,railMetal,V(...pts[0]),V(pts[0][0],pts[0][1],pts[0][2]+k*.063),.057,.064,6);
  }
  for(const sign of [0,1]){
   const p=[-.074,0,.25,.58,.85,1].map(v=>tile(sign,v,k).slice(0,3));
   p[0][1]+=.34;p[1][1]+=.14;
   path(node,ridge,p,.117,12,7);
   if(quality)path(node,railMetal,p.map(([a,b,c])=>[a,b+.109,c]),.027,11,4);
   if(quality===2)for(let j=0;j<3;j++){
    const t=tile(sign,.061+j*.079,k);
    oval(node,railMetal,t[0],t[1]+.169,t[2],.072,.104,.066,true);
   }
  }
  mesh(node,gridGeo(10,6,(u,v)=>{
   const a=2*u-1,pt=tile(k===1?1:0,v,1);
   return [pt[0],pt[1]-.17*(1-a*a)*(1-v),dep*a*(1-v),u*d*.4,v*d*.36];
  }),slate);
 }
 tileBlock(node,darkWood,0,-.088,0,w*.84,.22,d*.83,2.4);
 const pts=[[-top-.3,height+.43,0],[-top,height+.14,0],[0,height+.065,0],[top,height+.14,0],[top+.3,height+.43,0]];
 path(node,ridge,pts,.143,16,7);
 if(quality>0)path(node,railMetal,pts.map(([a,b,c])=>[a,b+.133,c]),.024,16,5);
}
function corbel(g,x,y,z){
 for(let i=0;i<3;i++)block(g,i===1?beamPaint:cherry,x,y+i*.128,z,.39+i*.284,.124,.43+i*.193);
 for(let k of [-1,1])beam(g,cherry,V(x,y-.03,z),V(x+k*.42,y+.4,z),.1,.17);
}
function signboard(p,x,y,z,w,h,txt){
 const signTex=painting(768,224,(q,W,H)=>{
  q.fillStyle='#211917';q.fillRect(0,0,W,H);q.strokeStyle='#ae8045';q.lineWidth=9;
  q.strokeRect(7,7,W-14,H-14);q.lineWidth=2;q.strokeRect(18,18,W-36,H-36);
  q.fillStyle='#eac183';q.font='144px Brush, serif';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,W/2,H*.515,W-36);
 });
 const mat=std(0xffffff,{map:signTex,roughness:.72,emissiveMap:signTex,emissive:0x483725});
 tex['board'+txt]=signTex;
 block(p,darkWood,x,y,z,w+.16,h+.15,.147);
 let o=mesh(p,planeGeo,mat,x,y,z+.081);o.scale.set(w,h,1);
}
function gate(g,label,walled=false){
 for(const k of [-1,1]){
  const x=4.78*k;
  for(const z of [-1.09,1.09]){
   segment(g,pillars,V(x,0,z),V(x,6.47,z),.302,.236,14);
   tileBlock(g,stone,x,.445,z,.882,1.02,.9);
   for(const y of [.14,.88,1.04,4.28,5.04,5.86])segment(g,y<.9?stone:railMetal,V(x,y,z),V(x,y+.096,z),y<1.1?.489:.32,y<1.1?.47:.31,12);
   corbel(g,x,5.91,z);beam(g,cherry,V(x,4.34,z),V(3.45*k,5.67,z),.22,.24);
   beam(g,cherry,V(x,4.34,z),V(6.08*k,5.67,z),.22,.23);
   for(let j=0;j<3;j++)corbel(g,k*(.74+j*1.33),5.88,z);
  }
  lantern(g,k*3.56,4.538,1.41,1.43);
  lantern(g,k*5.96,4.785,1.08,1.21);
  if(walled){
   for(let z of [-1,1])tileBlock(g,brickwork,k*12,3.11,z*1.15,13.94,6.43,.76);
   tileBlock(g,stone,k*12,6.36,0,14.63,.22,3.57);
   for(let i=0;i<10;i++)tileBlock(g,brickwork,k*(5.65+1.46*i),6.91,1.43,.946,.979,.56);
  }
 }
 for(let z of [-1.09,1.09]){
  tileBlock(g,cherry,0,5.29,z,12.93,.39,.39);
  tileBlock(g,beamPaint,0,5.69,z,12.18,.44,.29);
  tileBlock(g,timber,0,6.29,z,13.66,.28,.42);
  for(let j=-9;j<=9;j++)block(g,railMetal,j*.61,5.71,z+.15,.219,.208,.04).rotation.z=PI*.25;
 }
 if(label)signboard(g,0,5.65,1.39,3.21,.99,label);
 roof(g,0,6.49,0,15.54,5.6,2.34,2);
 if(walled){
  tileBlock(g,cherry,0,8.32,0,8.9,3.25,2.91);
  for(let i=-3;i<=3;i++)lattice(g,1.12*i,9,1.478,.92,1.55,true);
  for(let k of [-1,1])for(let i=0;i<3;i++)corbel(g,k*(.7+i*1.64),9.85,1.37);
  roof(g,0,10.43,0,12.1,5.91,2.46,1);
 }
}
function lattice(g,x,y,z,w,h,bright){
 block(g,bright?lightPaper:darkWood,x,y,z,w,h,.073);
 for(let j=0;j<=4;j++)block(g,darkWood,x+w*(j*.25-.5),y,z+.054,j===0||j===4?.084:.034,h+.079,.077);
 for(let k of [-1,1])for(let t of [.32,.5])block(g,darkWood,x,y+k*h*t,z+.067,w+.089,.063,.076);
}
const plainGate=grove(g=>gate(g,''),154,31),bridgeGate=grove(g=>gate(g,'栖云长桥'),162,33),
 passGate=grove(g=>gate(g,'雁回关',true),185,38);
for(const s of [32,297,993,1517])plainGate.add(s,0,0,roadYaw(s));
bridgeGate.add(bridgeStart,0,0,roadYaw(bridgeStart));
for(const s of [townStart,1800])passGate.add(s,0,0,roadYaw(s));
function temple(g,n=5,scale=1){
 const p=group(g);p.scale.setScalar(scale);
 tileBlock(p,brickwork,0,.66,0,7.51,1.53,7.51);
 for(let i=0;i<n;i++){
  const y=1.45+i*3.39,a=6.75-i*.59;
  tileBlock(p,cherry,0,y+1.65,0,a,3.44,a);
  tileBlock(p,beamPaint,0,y+1.93,0,a+.44,.45,a+.44);
  for(let k=0;k<4;k++){
   let side=group(p);side.rotation.y=k*PI*.5;
   for(let j=-1;j<=1;j++){
    block(side,lightPaper,j*a*.296,y+1.07,a*.5+.028,a*.202,1.18,.078);
    block(side,timber,j*a*.296,y+1.07,a*.5+.069,.094,1.26,.081);
   }
  }
  roof(p,0,y+2.28,0,a+3.3,a+3.3,i===n-1?3.1:1.69,0);
 }
 let y=n*3.39+3.14;
 segment(p,railMetal,V(0,y,0),V(0,y+3.76,0),.29,.031,10);
 for(let i=0;i<5;i++)segment(p,ridge,V(0,y+.46*i,0),V(0,y+.46*i+.2,0),.736-i*.091,.61-i*.091,8);
}
const tower=grove(g=>temple(g,5),194,58), platform=grove(g=>{tileBlock(g,brickwork,0,-4,0,11.8,8.1,11.8);tileBlock(g,stone,0,-.1,0,12.6,.6,12.6)},185,56);
for(const [s,x,size] of [[-3.6,56,.62],[162,-32,.8],[453,25,.67],[699,21,1.2],[790,-39,.89],[896,31,.8],[1073,-20,1.21],[1227,-23,.88],[1495,28,1.14],[1679,-26,1],[1839,22,1.8]]){
 const over=s>bridgeStart&&s<townStart,y=over?-1.87:s===-3.6?-1.5:sideH(s,x)-.26;
 platform.add(s,x,y,.53,size);tower.add(s,x,y,.53,size);
}
function house(g,tall,variant){
 const w=9.74,d=5.67,extra=tall?3.16:0;
 tileBlock(g,brickwork,0,.23,0,w+.48,.53,d+.72);
 tileBlock(g,lime,0,1.81+extra*.5,0,w-1.17,3.41+extra,d-1.49);
 for(let y of [.52,3.47]){
  tileBlock(g,darkWood,0,y,0,w,.29,d-.075);
  for(let i=-2;i<=2;i++)block(g,cherry,i*2.27,y+.18,2.36,.239,.286,.37);
 }
 for(let i=-2;i<=2;i++){
  let x=i*2.23;
  for(let z of [-2.07,2.43])segment(g,cherry,V(x,.34,z),V(x,3.46+extra,z),.139,.117,8);
  corbel(g,x,3.19,2.42);
  if(tall)corbel(g,x,6.38,2.42);
  if(!i)continue;
  const x2=x-Math.sign(i)*1.14;
  if(abs(i)===1){tileBlock(g,timber,x2,1.72,2.16,2,2.73,.14,.96);lattice(g,x2,2.31,2.25,1.67,.94,(i+variant)%2===0)}
  else lattice(g,x2,1.83,2.19,1.88,2.09,variant!==1);
  if(tall)lattice(g,x2,5.28,2.19,1.84,1.83,variant===1||i===1);
 }
 if(tall){
  tileBlock(g,darkWood,0,3.82,2.64,9.63,.18,1.3);
  for(let i=-13;i<=13;i++)block(g,cherry,i*.343,4.19,3.24,.064,.73,.07);
  block(g,timber,0,4.55,3.24,9.48,.116,.114);
  roof(g,0,3.42,1.34,w+1,4.32,.85,0);
 }
 roof(g,0,3.68+extra,0,w+1.04,d+1.8,1.72,1);
 for(const k of [-1,1]){
  lantern(g,k*2.22,2.849,2.93,.98,false);
  if(tall)lantern(g,k*4.41,5.98,2.61,.96,false);
  for(let i=0;i<3;i++)tileBlock(g,stone,k*1.04,.087+i*.12,3.68-i*.31,2.06,.169,.35);
 }
 if(variant===2)signboard(g,0,3.01,2.91,2.42,.76,'过江客');
}
const inns=[0,1,2].map(i=>grove(g=>house(g,!!i,i),122));
for(let k of [-1,1]){
 for(let s=townStart+11;s<1791;s+=10.72){
  if(abs(s-1517)<6||abs(s-1800)<9)continue;
  pick(inns).add(s,k*rand(9.65,10.75),-.046,roadYaw(s)-k*PI*.5,rand(.915,1.018));
 }
 for(const s of [151,163,409,542,555])if(k>0||s===409)pick(inns).add(s,k*9.88,0,roadYaw(s)-k*PI*.5);
}
// 桥梁石栏与拱下的墩、灯龛
const deck=grove(g=>{
 tileBlock(g,brickwork,0,-.86,0,10.29,1.54,4.17);
 for(let k of [-1,1]){
  const x=4.72*k;
  tileBlock(g,stone,x,.095,0,.479,.23,4.17);
  tileBlock(g,stone,x,.832,0,.244,.166,4.17);
  tileBlock(g,brickwork,x,.452,0,.173,.307,4.11);
  tileBlock(g,stone,x,.673,-1.97,.413,1.39,.413);
  block(g,ridge,x,1.217,-1.97,.463,.116,.463);
  oval(g,stone,x,1.393,-1.97,.197,.193,.197,true);
  for(let i=-4;i<=4;i++)block(g,stone,x,.515,i*.396,.136,.556,.108);
 }
},149,28);
const pier=grove(g=>{
 for(let k of [-1,1]){
  const x=k*3.75;
  tileBlock(g,brickwork,x,-4.41,0,1.64,6.8,2.78);
  tileBlock(g,stone,x,-1.82,0,2.06,.425,3.26);
  beam(g,timber,V(x,-3.76,0),V(x,-1.25,k*4.84),.42,.49);
  beam(g,timber,V(x,-3.76,0),V(x,-1.25,-k*4.84),.42,.49);
 }
},124,31);
const stoneLamp=grove(g=>{
 tileBlock(g,stone,0,.343,0,.395,1.74,.395);
 tileBlock(g,stone,0,1.204,0,.677,.163,.677);
 block(g,lightPaper,0,1.583,0,.491,.623,.491);
 for(let k of [-1,1])for(let b of [-1,1])block(g,ridge,.229*k,1.55,b*.229,.076,.625,.076);
 const r=segment(g,ridge,V(0,1.863,0),V(0,2.268,0),.628,.082,4);r.rotation.y=.7854;
 oval(g,railMetal,0,2.28,0,.085,.102,.085,true);
},92,24);
for(let s=bridgeStart;s<townStart;s+=4){
 const d=s+2,zScale=1/max(.9,cos(roadYaw(d)));
 deck.add(d,0,0,roadYaw(d),[1,1,zScale]);
 if((s-bridgeStart)%16===0){
  pier.add(s,0,0,roadYaw(s));for(let k of [-1,1])stoneLamp.add(s,k*4.72,0,roadYaw(s));
 }
}
const hang=grove(g=>{
 segment(g,timber,V(0,-.25,0),V(0,3.95,0),.101,.073,10);
 tileBlock(g,stone,0,.287,0,.365,.725,.364);
 block(g,darkWood,.48,3.649,0,1.69,.125,.125);
 beam(g,timber,V(.042,2.97,0),V(.76,3.609,0),.077);
 for(let y of [.67,2.942,3.416,3.837])segment(g,railMetal,V(0,y,0),V(0,y+.056,0),.111,.105,10);
 lantern(g,1.06,2.811,0,1.25);
},99,18);
const flagMat=std(0xffffff,{side:T.DoubleSide,map:painting(256,640,(q,w,h)=>{
 q.fillStyle='#841b10';q.fillRect(0,0,w,h);q.strokeStyle='#c38b46';q.lineWidth=5;
 q.strokeRect(11,12,w-22,h-26);q.strokeRect(23,24,w-46,h-50);
 q.save();q.translate(128,134);q.rotate(PI/4);q.strokeRect(-59,-59,118,118);
 q.restore();q.font='97px Brush, serif';q.textAlign='center';q.fillStyle='#e0ad66';
 for(let [t,y] of [['雁',365],['回',482],['关',599]])q.fillText(t,128,y);
}),roughness:.89});
flagMat.userData.doubleText=true;bendByWind(flagMat,.145);
const streamer=grove(g=>{
 segment(g,timber,V(0,-.15,0),V(0,5.33,0),.092,.059,10);
 for(const y of [1.13,4.86,5.25])segment(g,railMetal,V(0,y,0),V(0,y+.123,0),.099,.093,10);
 block(g,timber,.575,5.011,0,1.673,.081,.083);oval(g,gilt,0,5.36,0,.123,.131,.123,true);
 mesh(g,gridGeo(9,19,(u,v)=>[.126+1.111*u+.17*v*v,4.972-v*(2.99-.22*abs(u-.5)),.083*sin(u*13+v*3)+.104*sin(v*8+u*2)*v,u,1-v]),flagMat);
},118,28);
for(let k of [-1,1]){
 for(let s=-26;s<1801;s+=(s<bridgeStart?23.5:s<townStart?47:20)){
  let x=k*(s>bridgeStart&&s<townStart?4.82:5.32);
  if(s<bridgeStart&&s>0||s>townStart)hang.add(s,x,0,roadYaw(s)+(k>0?PI:0));
  if((s>bridgeStart-30&&s<townStart+18)||s>townStart||s>10&&random()>.66)streamer.add(s+6,x,-.15,roadYaw(s)+(k>0?PI:0),rand(.87,1.04));
 }
}
hang.add(-5.1,5.13,0,-2.96,1.1);hang.add(10,-5.09,0,.06);
streamer.add(-6.84,6.13,-.06,2.3,1.1);
for(let i=0;i<4;i++)for(let k of [-1,1])streamer.add(1794-i*4,k*4.51,-.085,k>0?PI:0);
// 水面单独渲染一遍倒影。只反射山、天和塔，不重复绘制骑手和近处物件。
const reflection=new T.WebGLRenderTarget(544,312,{type:hdr?T.HalfFloatType:T.UnsignedByteType}),
 mirrorCamera=new T.PerspectiveCamera(),mirrorMatrix=new T.Matrix4();
mirrorCamera.layers.set(2);
const waterMat=new T.ShaderMaterial({
 uniforms:{uReflection:{value:reflection.texture},uMirror:{value:mirrorMatrix},uTime:timeUniform,uSun:sunUniform,uDusk:phaseUniform,haze:fogUniform},
 vertexShader:'varying vec3 w;varying vec4 proj;uniform mat4 uMirror;void main(){w=(modelMatrix*vec4(position,1.)).xyz;proj=uMirror*vec4(w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'varying vec3 w;varying vec4 proj;uniform sampler2D uReflection;uniform float uTime,uDusk;uniform vec3 uSun,haze;'+noiseGLSL+
 'void main(){vec2 pos=w.xz;float t=uTime*.31;vec3 v=normalize(cameraPosition-w);'+
 'float tx=noise2(pos*vec2(2.1,7.)+vec2(t,t*.41))*.072+noise2(pos*.93-t*.21)*.098;'+
 'float tz=noise2(pos*vec2(1.48,12.7)-vec2(t*.47,t*.28))*.125+noise2(pos*.176+t*.21)*.095;'+
 'vec3 n=normalize(vec3(tx-.085,1.,tz-.11));vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),.0),3.8);'+
 'vec2 uv=proj.xy/proj.w*.5+.5;vec3 reflection=texture2D(uReflection,clamp(uv+n.xz*vec2(.088,.225),.002,.998)).rgb;'+
 'vec3 water=mix(vec3(.024,.127,.14),vec3(.075,.08,.087),uDusk);'+
 'vec3 c=mix(water,reflection*vec3(.89,.91,.98),.37+.55*f);'+
 'float glare=max(dot(r,uSun),0.);c+=vec3(1.2,.68,.27)*(pow(glare,130.)*.96+pow(glare,1460.)*5.);'+
 'float d=distance(cameraPosition,w);gl_FragColor=vec4(mix(c,haze,smoothstep(63.,214.,d)),1.);}'
});
const lake=mesh(scene,new T.PlaneGeometry(360,615),waterMat,0,waterLevel,-(bridgeStart+townStart)/2,false);lake.rotation.x=-PI/2;lake.receiveShadow=false;
function reflectLake(){
 if(!lake.visible)return;
 const a=mirrorCamera,b=camera,d=b.getWorldDirection(V());
 a.position.copy(b.position);a.position.y=2*waterLevel-b.position.y;d.y*=-1;
 a.lookAt(a.position.clone().add(d));a.projectionMatrix.copy(b.projectionMatrix);a.updateMatrixWorld(true);
 mirrorMatrix.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse);
 const last=renderer.shadowMap.autoUpdate;
 renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(reflection);renderer.render(scene,a);
 renderer.shadowMap.autoUpdate=last;
}
// 天空层远处飞鸟、河谷薄雾和空中飘落的枫叶
const birdMat=basic(0x332920,{side:T.DoubleSide,fog:true});
const geese=Array.from({length:13},(_,i)=>{
 let g=group(scene),parts=[];
 for(const k of [-1,1]){
  const v=gridGeo(3,1,(u,b)=>[k*.74*u,sin(u*PI*1.54)*.129,.17*sin(u*1.6)+b*.202*(1-u*u)]);
  parts.push(mesh(g,v,birdMat,0,0,0,false));
 }
 return {g,parts,i};
});
const wispMat=basic(0xffffef,{map:tex.haze,opacity:.19,depthWrite:false,fog:false,transparent:true,side:T.DoubleSide});
const wisps=Array.from({length:26},(_,j)=>{
 const o=mesh(scene,planeGeo,wispMat,0,0,0,false);o.scale.set(rand(39,93),rand(6,15),1);
 return {o,seed:rand(0,TAU),x:rand(30,71)*(j%2===1?1:-1),z:rand(0,TAU),h:rand(1,13)};
});
let leafGeo=gridGeo(6,3,(u,v)=>{
 const a=(u-.5)*PI*1.43;
 const scale=v*(.76+.26*cos(a*5));
 return [scale*sin(a),scale*cos(a),(.25+.153*sin(a*4))*v];
});
const floatMat=std(0xffffff,{roughness:.84,side:T.DoubleSide}),leafCount=168,foliage=new T.InstancedMesh(leafGeo,floatMat,leafCount);
foliage.frustumCulled=false;foliage.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(foliage);
const drifting=Array.from({length:leafCount},(_,i)=>{
 foliage.setColorAt(i,C(pick([0x9d240c,0xff6321,0xa42309,0xc45013,0xf3a51a,0xd53c0b])));
 return {phase:rand(0,TAU),x:rand(-9,9),y:rand(0,11),z:rand(0,50),r:rand(.032,.091),v:rand(.34,1.43)};
});
// 远近山壁的常绿松林，前景用枫树枝叶，远景用多层针叶树剪影保留山脊的细节。
const alpine=rng(6215),al=(a,b)=>mix(a,b,alpine());
const pineSpec=painting(512,768,(q,w,h)=>{
 q.lineCap='round';q.lineJoin='round';
 function line(x,y,m,n,l,c){
  q.strokeStyle=c;q.lineWidth=l;q.beginPath();q.moveTo(x,y);q.lineTo(m,n);q.stroke();
 }
 function pine(x,y,ht,wide){
  const green=['#617057','#64715b','#5a6750','#687151','#7d8567','#404e36','#475846','#465241'];
  let step=ht/35;
  line(x,y,x+6,y-ht,ht*.017,'#534a3a');
  for(let i=0;i<31;i++){
   let u=i/31,px=x+(1-u)*6,py=y-ht+step*i;
   for(let k of [-1,1]){
    if(alpine()<.16)continue;
    const len=(.12+.92*pow(u,.78))*al(.42,1.14)*wide*k,dy=al(-.021,.039)*ht;
    line(px,py,px+len,py+dy,max(.8,step*.183),'#3b3d2d');
    for(let j=0;j<27;j++){
     let v=(j+alpine())/28,f=sin(v*PI),leaf=al(1.6,3.4)*step*(.52+.36*u)*(1-v*.48);
     let a=px+v*len,b=py+v*dy+f*step*1.13;
     const c=green[floor(alpine()*green.length)];
     const ratio=alpine()*2-1;
     line(a,b,a+ratio*leaf,b-leaf,step*.23,c);
     for(let n=0;n<10;n++){
      let l=alpine(),lx=a+ratio*l*leaf,ly=b-l*leaf;
      line(lx,ly,lx+k*al(-.47,.47)*leaf,ly-leaf*al(.13,.44),al(1.29,3.68),c);
     }
    }
   }
  }
 }
 pine(249,766,714,187);pine(88,767,392,83);pine(418,768,439,96);
});
const pinemat=rough(0x738061,pineSpec,{side:T.DoubleSide,alphaTest:.37,roughness:.96});
const firs=grove(g=>{
 for(let k of [-1,1]){
  const o=mesh(g,planeGeo,pinemat,0,.48,0,false);o.rotation.y=.786*k;o.scale.set(.717,1,1);
 }
},134,44);
for(let k of [-1,1])for(let d=-80;d<1910;d+=al(1.64,5.2)){
 if(d>bridgeStart-7&&d<townStart+7)continue;
 const x=k*al(d>townStart?16:9,37);
 if(abs(d)<25&&k===1)continue;
 firs.add(d,x,sideH(d,x)-.56,al(-PI,PI),al(4,17),0,0,alpine()>.65?0xffe8cb:0x9db2a6);
}
for(const c of cliffs)for(const rock of c.place){
 const pts=c.cache[0].geo.attributes.position;
 for(let j=0;j<39;j++){
  const i=floor(al(.12,.997)*pts.count);
  const pos=V().fromBufferAttribute(pts,i).applyMatrix4(rock.m);
  if(pos.y<.05||abs(pos.x-routeX(-pos.z))>95)continue;
  firs.add(-pos.z,pos.x-routeX(-pos.z),pos.y-.73,al(0,TAU),al(2.05,7.36),0,0,alpine()>.44?0xd5d8bd:0xa49e87,true);
 }
}
// 山瀑采用有深度起伏的竖向曲面，水纹随时间从崖顶往下加速。
const cascadeMat=new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,
 uniforms:{uTime:timeUniform,uFog:fogUniform,dusk:phaseUniform},
 vertexShader:'varying vec2 v; varying float d;void main(){v=uv;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec2 v;varying float d;uniform float uTime,dusk;uniform vec3 uFog;'+noiseGLSL+
 'void main(){float t=uTime*.93;float k=sqrt(max(.002,1.-v.y));vec2 p=vec2(v.x*71.,k*7.8-t*2.31);float ribbon=noise2(p)+.37*noise2(p*3.6-t*.15);float span=abs(v.x-.5)*2.;'+
 'float a=(1.-smoothstep(.52,1.,span+.2*noise2(p*.32)+.08*sin(k*34.)))*smoothstep(.11,.67,ribbon)*smoothstep(-.05,.07,v.y);'+
 'vec3 c=mix(vec3(.598,.774,.872),vec3(.97,.794,.631),dusk)*(.88+ribbon*.4);'+
 'gl_FragColor=vec4(mix(c,uFog,smoothstep(20.,116.,d)),a*.79*(1.-smoothstep(73.,138.,d)));}'
});
const falls=grove(g=>{
 for(let j=0;j<3;j++){
  const o=mesh(g,gridGeo(12,22,(u,v)=>[
   (u-.5)*[3.46,1.51,.89][j]*(1+v*.21)+[0,1.96,-2.06][j],
   (1-v*v)*11.67-.02,
   .35+1.12*v+.19*sin(23*u+v*5+j)+v*v*.98+.027*j,u,1-v*v
  ]),cascadeMat,0,0,0,false);o.receiveShadow=false;
 }
},139,33);
const waterfallStone=grove(g=>{
 const go=gridGeo(46,21,(u,v)=>{
  const x=(u-.5)*21,edge=abs(u-.5)*2,z=.35*simplex(17*u,v*3)-.71+edge*(.58+.84*sin(27*u))+edge*v*4*simplex(u*11,v*.8);
  const y=11.5-15.5*v+smooth(.12,.264,abs(.5-u))*(4.27+simplex(3*u,v+1.4)*3.63)*(1-v);
  return [x,y,z,u*3.1,v*2.8];
 },true);
 mesh(g,go,rockMat,0,0,0,false);
 for(let sign of [-1,1])for(let j=0;j<3;j++){
  const p=mesh(g,crag(4),rockMat,sign*(5.76+j*3.1),4.44,-2.42,false);
  p.scale.set(4.9,12.47+j*2.06,4.72);p.rotation.y=j+sign;
 }
},138,36);
const foamy=grove(g=>{
 for(let i=0;i<13;i++){
  const o=mesh(g,planeGeo,wispMat,al(-2.42,2.42),al(.04,1.47),al(1.24,3.54),false);
  o.scale.set(al(2.6,5.93),al(1.9,3.4),1);o.rotation.y=al(-.94,.94);
 }
},117,26);
for(let [d,k,sz] of [[733,-1,1.17],[858,1,.96],[1088,-1,1.47]]){
 const x=k*26,ang=-k*.89;
 for(let p of [falls,waterfallStone,foamy])p.add(d,x,waterLevel,ang,sz,0,0,0xffffff,true);
 for(let i=0;i<20;i++){
  const u=(i%2===0?-1:1)*al(3.61,11.35)*sz;
  const offset=k*1.21;
  firs.add(d+u*sin(ang),x+u*cos(ang)+offset,waterLevel+sz*al(11.16,16),al(-PI,PI),sz*al(3.95,9.73),0,0,0xdce3c4,true);
 }
}
function sampan(g){
 const hull=gridGeo(12,7,(u,v)=>{
  const z=2*u-1,a=v*PI;
  return [cos(a)*(.24+.83*(1-z*z)),.55+.51*pow(z,4)-sin(a)*.85,z*4.31,u*2,v];
 });const boatwood=darkWood.clone();boatwood.side=T.DoubleSide;
 mesh(g,hull,boatwood);tileBlock(g,timber,0,.39,.03,1.63,.166,5.43);
 for(let j=0;j<=6;j++){
  const pts=[];
  for(let n=0;n<=10;n++){let a=n/10*PI;pts.push([.943*cos(a),.53+1.19*sin(a),.52*j-2.36])}
  path(g,timber,pts,.045,10,4);
 }
 const hood=gridGeo(18,9,(u,v)=>[.929*cos(u*PI),.509+1.18*sin(u*PI),-2.36+v*3.11,u,v]);
 mesh(g,hood,deep);
 segment(g,timber,V(.66,.38,2.39),V(.66,2.35,2.39),.063,.042,7);
 block(g,timber,.431,2.299,2.391,.82,.07,.07);lantern(g,.136,1.87,2.39,.731,false);
 for(let k of [-1,1])path(g,hide,[[.231*k,1.02,4.26],[.707*k,.61,2.79],[1.04*k,.536,0],[.701*k,.598,-2.88],[.211*k,1.04,-4.28]],.071,15);
}
const sampans=grove(sampan,109,19);
for(let d of [657,701,775,828,915,964,1047,1115,1142]){
 const x=(alpine()>.46?-1:1)*al(10.9,19.7);
 sampans.add(d,x,waterLevel-.09,al(-1.61,1.84),al(.77,1.21),0,0,0xffffff,true);
}

// 城内商铺和旅人的木车把近景填到路沿，通行带仍留在中央。
const crock=metal(0x51291b,.08,.4),umber=metal(0x2a302c,.19,.37);
function jar(g,x,y,z,k=.8){
 const a=group(g,x,y,z);a.scale.setScalar(k);
 loft(a,crock,[[.012,.224,.224],[.04,.251,.251],[.212,.323,.323],[.454,.351,.351],[.54,.301,.301],[.606,.173,.173],[.653,.159,.159]],15);
 segment(a,ox,V(0,.624,0),V(0,.681,0),.203,.211,13);
 segment(a,hide,V(0,.652,0),V(0,.681,0),.218,.219,13);
}
function wheel(g,x,y,z,r){
 for(let i=0;i<9;i++)beam(g,timber,V(x,y,z),V(x+cos(i*TAU/9)*r,y+sin(i*TAU/9)*r,z),.039,.045);
 ring(g,darkWood,x,y,z,r,.048);ring(g,umber,x,y,z,r+.038,.017);
 segment(g,timber,V(x,y,z-.133),V(x,y,z+.134),.106,.082,8);
}
const wagon=grove(g=>{
 for(let k of [-1,1]){
  for(let j=0;j<3;j++)tileBlock(g,timber,0,.63+.143*j,.472*k,2.02,.121,.058,.87);
  for(let x of [-.87,.88])block(g,darkWood,x,.774,.529*k,.076,.579,.071);
  wheel(g,.16,.482,.639*k,.446);
  beam(g,timber,V(1.07,.686,.38*k),V(-2.41,.091,.42*k),.083,.068);
 }
 tileBlock(g,timber,0,.571,0,1.99,.136,1.01);
 for(let i=0;i<3;i++)jar(g,.631*(i-1),.597,0,.89+.12*(i%2));
 jar(g,.89,0,.896,.821);jar(g,1.43,0,.743,.701);
},62);
const vendor=grove(g=>{
 for(let k of [-1,1]){
  for(let j of [-1,1])block(g,timber,1.304*k,1.23,.589*j,.076,2.76,.086);
  beam(g,timber,V(k*1.32,2.72,-.875),V(k*1.32,2.28,.932),.069,.071);
  block(g,timber,0,2.51,.645*k,2.82,.089,.08);
 }
 const awning=gridGeo(23,6,(u,v)=>[(u-.5)*3.24,2.79-.476*v-.213*sin(u*PI)-.112*sin(PI*v)+.028*sin(u*44.),v*2.1-.95,u,v],true);
 mesh(g,awning,deep);
 for(let j=0;j<10;j++){
  const a=j/10,b=(j+1)/10;
  mesh(g,gridGeo(3,2,(u,v)=>[(mix(a,b,u)-.5)*3.234,2.33-.213*sin(mix(a,b,u)*PI)-v*(.222+.048*sin(PI*u)),1.127+v*.111,u,v]),j%3===0?ox:deep);
 }
 tileBlock(g,timber,0,.88,0,2.89,.16,1.25);
 tileBlock(g,darkWood,0,.413,0,2.47,.847,.854);
 for(let i=-2;i<=2;i++){jar(g,i*.481,.962,-.017,.467+.197*abs(sin(i*1.12)))}
 lantern(g,1.18,1.887,.653,.639,false);
},69);
const hangingRow=grove(g=>{
 for(const k of [-1,1]){
  path(g,strap,[[-5.87,6.31,.14*k],[-3.42,5.51,.092*k],[0,5.177,0],[3.42,5.51,.092*k],[5.87,6.31,.14*k]],.016,19,4);
 }
 for(let i=-3;i<=3;i++)lantern(g,i*1.535,4.647+.073*i*i,0,.739,false);
},89);
for(let j=0;j<55;j++){
 const a=1201.6+j*10.72,k=j%2===0?1:-1;
 if(a>1776||abs(1517-a)<10)continue;
 if(j%4===3)wagon.add(a,-k*5.9,0,roadYaw(a)+PI*k*.496,.846);
 else if(j%4===0||j%5===1)vendor.add(a,5.998*k,0,roadYaw(a)-k*PI*.5,.986);
}
for(let d of [1255,1379,1462,1584,1701,1751])hangingRow.add(d,0,.52,roadYaw(d));
for(let k of [-1,1]){
 hang.add(1803,5.55*k,0,roadYaw(1803)+(k>0?PI:0),1.32);
 hang.add(1818,4.96*k,0,roadYaw(1818)+(k>0?PI:0),1.26);
 streamer.add(1812,5.89*k,0,roadYaw(1812)+(k>0?PI:0),1.18);
}

for(const p of pools)p.seal();
for(const p of [...cliffs,tower,platform,firs,falls,waterfallStone,foamy,sampans])for(const b of p.batches)b.layers.enable(2);
sky.layers.enable(2);skyline.traverse(o=>o.layers.enable(2));
let lastVisible=-100;
function updateRoad(s,home){
 const t=worldClock.t;
 skyline.position.set(camera.position.x*.887,-.5+.42*camera.position.y,camera.position.z*.987);
 lake.visible=s>bridgeStart-128&&s<townStart+59;
 if(abs(s-lastVisible)>2.4){
  lastVisible=s;
  for(const p of pools)p.refresh(s);
  for(const {o,s0,s1} of chunkMeshes)o.visible=s0<s+203&&s1>s-49;
 }
 lamp.emissiveIntensity=.36+dayTime*1.43+sin(t*4.72)*.052;
 lightPaper.emissiveIntensity=.056+dayTime*.89;
 wispMat.color.copy(fogUniform.value).multiplyScalar(1.28);
 for(const {o,seed,x,z,h} of wisps){
  const d=((z*22-s-t*.18+15)%139+139)%139-15;
  o.position.set(x+sin(seed+t*.17)*6,h,-s-d);o.quaternion.copy(camera.quaternion);
  o.visible=d>0||home>.1;
 }
 for(const {g,parts,i} of geese){
  const k=(i%2?1:-1)*i;const x=sin(t*.073+.9)*42+k*1.65;
  g.position.copy(at(s+66-i*1.44,x,12+.19*k+sin(t*.94+i)*.8));
  g.rotation.y=-.63+.53*sin(t*.119);
  parts[0].rotation.z=-.6*sin(t*6.4+i*2);parts[1].rotation.z=-parts[0].rotation.z;
 }
 let obj=scratchObj;foliage.count=s<bridgeStart?leafCount:s<townStart?12:52;
 for(let i=0;i<foliage.count;i++){
  const {phase,x,y,z,r,v}=drifting[i],offset=((z-s+t*v*.41)%50+50)%50-9,h=((y-t*v)%11+11)%11;
  const d=s+offset;obj.position.copy(at(d,x+1.72*sin(t*.73+phase)+.36*sin(phase+t*2),h));
  obj.position.x+=.32*sin(d*.51+t*1.9);obj.rotation.set(t*2.5+phase,t*v+phase,phase+sin(t*3.44),'XYZ');
  const size=r*smooth(0,.4,h)*smooth(11,9.64,h)*smooth(.7,2.72,camera.position.distanceTo(obj.position));
  obj.scale.setScalar(size);obj.updateMatrix();foliage.setMatrixAt(i,obj.matrix);
 }foliage.instanceMatrix.needsUpdate=true;
}
await loadStep(81,'点亮关城');
