// 造型基础。曲面按横截面控制，不用游戏截图或预录视频充当角色。
const std=(color,extra={})=>new T.MeshStandardMaterial({color,...extra});
const basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
const rough=(color,map,extra={})=>std(color,{map,roughness:.89,...extra});
const metal=(color,met=.66,r=.36)=>std(color,{metalness:met,roughness:r});
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g};
const axisY=V(0,1,0), axisX=V(1,0,0), axisZ=V(0,0,1);
function mesh(parent,geo,mat,x=0,y=0,z=0,cast=true){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=!mat.isMeshBasicMaterial;parent.add(m);return m;
}
const sphereGeo=new T.SphereGeometry(1,18,14), smallGeo=new T.SphereGeometry(1,10,7), boxGeo=new T.BoxGeometry(1,1,1), planeGeo=new T.PlaneGeometry(1,1);
function oval(p,m,x,y,z,a,b,c,small=false){
 let o=mesh(p,small?smallGeo:sphereGeo,m,x,y,z);o.scale.set(a,b,c);return o;
}
function block(p,m,x,y,z,a,b,c){let o=mesh(p,boxGeo,m,x,y,z);o.scale.set(a,b,c);return o}
function beam(p,m,a,b,w,h=w){
 const d=b.clone().sub(a),mid=a.clone().lerp(b,.5),o=block(p,m,mid.x,mid.y,mid.z,w,d.length(),h);
 o.quaternion.setFromUnitVectors(axisY,d.normalize());return o;
}
function segment(p,m,a,b,r0,r1=r0,n=12,open=false){
 const d=b.clone().sub(a),mid=a.clone().lerp(b,.5);
 const o=mesh(p,new T.CylinderGeometry(r1,r0,d.length(),n,1,open),m,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(axisY,d.normalize());return o;
}
function path(p,m,pts,r=.01,n=14,sides=6,loop=false){
 const c=new T.CatmullRomCurve3(pts.map(pt=>pt.isVector3?pt:V(...pt)),loop,'centripetal');
 return mesh(p,new T.TubeGeometry(c,n,r,sides,loop),m);
}
function ring(p,m,x,y,z,r,t=.006,rx=0,ry=0){
 const o=mesh(p,new T.TorusGeometry(r,t,6,24),m,x,y,z);o.rotation.set(rx,ry,0);return o;
}
// 三角曲面网格，支持动态修改并重新计算法线。
function gridGeo(nx,ny,fn,flip=false,colors=false){
 const pos=[],uv=[],idx=[],rgb=[];const geo=new T.BufferGeometry();
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,p=fn(u,v,i,j);
  pos.push(p[0],p[1],p[2]);uv.push(p[3]??u,p[4]??(1-v));
  if(colors){const c=p[5]||C(0xffffff);rgb.push(c.r,c.g,c.b)}
  if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;if(flip)idx.push(a,d,b,b,d,e);else idx.push(a,b,d,b,e,d)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeVertexNormals();return geo;
}
// 截面从下向上排列，每项为 高、半宽、半深、前移、横移、褶皱。
function loft(p,m,profiles,n=26,fn=null){
 const g=gridGeo(n,profiles.length-1,(u,v,i,j)=>{
  const [h,rx,rz,z=0,x=0,flute=0]=profiles[j],a=u*TAU-PI,d=1+flute*(sin(a*11+h*8)+.57*sin(a*17-h*15)+.3*sin(a*23+h*7));
  const pt=[x+sin(a)*rx*d,h,z+cos(a)*rz*d,u,v];return fn?fn(pt,a,j):pt;
 });
 const no=g.attributes.normal;
 for(let j=0;j<profiles.length;j++){
  const a=j*(n+1),b=a+n,v=V().fromBufferAttribute(no,a).add(V().fromBufferAttribute(no,b)).normalize();
  no.setXYZ(a,v.x,v.y,v.z);no.setXYZ(b,v.x,v.y,v.z);
 }
 return mesh(p,g,m);
}
function sleeve(p,m,from,to,vals,n=24){
 const d=to.clone().sub(from),l=d.length(),o=loft(p,m,vals.map(([t,r,b=1,f=.016,x=0])=>[l*t,r,r*b,0,x,f]),n);
 o.position.copy(from);o.quaternion.setFromUnitVectors(axisY,d.normalize());return o;
}
function trim(p,m,from,to,t,r,w=.016){
 let dir=to.clone().sub(from).normalize(),a=from.clone().lerp(to,t).addScaledVector(dir,-w*.5);
 return segment(p,m,a,a.clone().addScaledVector(dir,w),r,r,18,true);
}
function bake(obj){
 // 在模板内合并同材质的静态部件，减少大量小零件的绘制开销。
 const buckets=new Map(),out=group();obj.updateMatrixWorld(true);
 obj.traverse(o=>{if(!o.isMesh)return;
  const mat=o.material,key=mat.uuid+'/'+o.castShadow+'/'+o.receiveShadow;
  if(!buckets.has(key))buckets.set(key,{mat,cast:o.castShadow,receive:o.receiveShadow,items:[]});
  const geom=o.geometry.clone();geom.applyMatrix4(o.matrixWorld);
  for(const name of Object.keys(geom.attributes))if(!['position','uv','normal','color'].includes(name))geom.deleteAttribute(name);
  if(!geom.index)geom.setIndex(Array.from({length:geom.attributes.position.count},(_,i)=>i));
  if(!geom.attributes.uv)geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(geom.attributes.position.count*2),2));
  buckets.get(key).items.push(geom);
 });
 buckets.forEach(b=>{const g=b.items.length===1?b.items[0]:BG.mergeGeometries(b.items,false);
  if(!g)throw Error('模型合批失败');const o=mesh(out,g,b.mat,0,0,0,b.cast);o.receiveShadow=b.receive;
 });
 return out;
}
function build(parent,func){const tmp=group();func(tmp);const m=bake(tmp);if(parent)parent.add(m);return m}
const fabric=painting(256,256,(q,w,h)=>{
 const img=q.createImageData(w,h),gen=rng(23);
 for(let i=0;i<w*h;i++){
  let x=i%w,y=i>>8;let l=207+15*sin((x+y)*PI/2)+11*cos((x-y)*PI/3)+18*gen()+8*sin(y*1.5+.4*sin(x));
  img.data.set([l,l,l,255],4*i);
 }
 q.putImageData(img,0,0);
},true);
fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.repeat.set(2,2);
const textile=c=>std(c,{roughness:.82,bumpMap:fabric,bumpScale:.004,side:T.DoubleSide});
const ink=textile(0x1d2429), deep=textile(0x203437), ox=textile(0x771718),red=textile(0xaf2219), scarf=textile(0xbd2d19),
 hide=metal(0x392219,.1,.61), strap=metal(0x211815,.1,.64), lam=metal(0x253033,.65,.36), rim=metal(0x554537,.64,.38),
 gilt=metal(0xba8140,.73,.34), lightGold=metal(0xd7a961,.74,.28), iron=metal(0x46484a), lacquer=metal(0x171a1b,.4,.28),
 hair=metal(0x121114,.18,.45), strand=metal(0x272526,.18,.43),
 silk=rough(0xffffff,tex.weave,{roughness:.6,bumpMap:fabric,bumpScale:.005,side:T.DoubleSide}),
 blackPaint=std(0x151310,{roughness:.94}), bone=metal(0xb7a080,.22,.6);
function surface(m,map,c,roughness,bumpScale){
 m.map=map;m.color.set(c);m.roughness=roughness;m.bumpMap=map;m.bumpScale=bumpScale;
}
surface(lam,tex.scaleMail,0xa0b1b6,.51,.006);
surface(hide,tex.cowhide,0xe1c7ab,.65,.003);
surface(strap,tex.cowhide,0x988575,.65,.003);
surface(ox,tex.brocade,0xd8bbaa,.79,.004);
surface(red,tex.brocade,0xffccc0,.68,.003);red.color.multiplyScalar(2.5);
surface(scarf,tex.brocade,0xffc7a3,.62,.002);scarf.color.multiplyScalar(3.0);
surface(rim,tex.brass,0xe9dcbd,.52,.008);
const contactMaterial=basic(0x170f0b,{map:tex.contact,transparent:true,depthWrite:false,opacity:.82,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function shadowBlob(parent,a,b,h=.025,material=contactMaterial){
 let o=mesh(parent,planeGeo,material,0,h,0,false);o.scale.set(a,b,1);o.rotation.x=-PI/2;o.renderOrder=1;return o;
}
function cloth(parent,mat,nx,ny,fn){
 const geo=gridGeo(nx,ny,(u,v)=>[0,0,0,u,1-v]);const o=mesh(parent,geo,mat);o.frustumCulled=false;
 const p=geo.attributes.position;p.setUsage(T.DynamicDrawUsage);
 const update=(t,q,r)=>{let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
  const v=fn(i/nx,j/ny,t,q,r);p.setXYZ(k,v[0],v[1],v[2]);
 }p.needsUpdate=true;geo.computeVertexNormals()};
 update(0,0,0);return update;
}
function dynamicLine(parent,mat,rad,sides=6,n=21){
 const pts=[V(),V(),V(),V()],curve=new T.CatmullRomCurve3(pts,false,'catmullrom',.54);
 const geo=gridGeo(sides,n,()=>[0,0,0]),o=mesh(parent,geo,mat);o.frustumCulled=false;
 const pos=geo.attributes.position,normal=geo.attributes.normal,rt=V(),up=V(),tan=V(),pt=V(),nv=V();
 return (a,b,c,d)=>{
  pts[0].copy(a);pts[1].copy(b);pts[2].copy(c);pts[3].copy(d);
  for(let i=0;i<=n;i++){
   curve.getPoint(i/n,pt);curve.getTangent(i/n,tan);rt.crossVectors(axisY,tan).normalize();up.crossVectors(tan,rt).normalize();
   for(let j=0;j<=sides;j++){
    const k=i*(sides+1)+j;nv.copy(rt).multiplyScalar(cos(TAU*j/sides)).addScaledVector(up,sin(TAU*j/sides));
    pos.setXYZ(k,pt.x+nv.x*rad,pt.y+nv.y*rad,pt.z+nv.z*rad);normal.setXYZ(k,nv.x,nv.y,nv.z);
   }
  }pos.needsUpdate=normal.needsUpdate=true;
 };
}
