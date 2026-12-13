// 发布包与页面同源，免登录加载。坐标单位为米，前进方向为 -Z。
const T=THREE, $=id=>document.getElementById(id), ui=$('ui'), PI=Math.PI, TAU=PI*2;
const {sin,cos,atan2,abs,exp,pow,sqrt,min,max,floor,round}=Math;
const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>max(a,min(b,v)), smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const damp=(a,b,k,dt)=>mix(a,b,1-exp(-dt*k)), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=c=>new T.Color(c);
const hash=k=>{let n=sin(k*168.27+3.712)*107412.814;return n-floor(n)};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const random=rng(31274), rand=(a,b)=>mix(a,b,random()), pick=a=>a[floor(random()*a.length)];
const loadStep=async(p,txt)=>{$('loadpct').style.width=p+'%';$('loadText').textContent=txt;await new Promise(r=>requestAnimationFrame(r))};
const canvas=$('view'), touch=matchMedia('(pointer:coarse)').matches;
await loadStep(12,'正在整装');
const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false,stencil:false});
const gl=renderer.getContext(), hdr=renderer.extensions.has('EXT_color_buffer_float');
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.07,720);
let width=0,height=0,pixel=1,baseResolution=touch?1.15:1.45;
const worldClock={t:0,dt:0}, tex={}, palette={}, groundMats=[];
const fontReady=new FontFace('Brush','url(./assets/fonts/brush.font) format("truetype")').load().then(f=>document.fonts.add(f)).catch(()=>null);
const loader=new T.TextureLoader(), maps=['dirt','dirtN','leaves','pave','paveN','trunk','rock','rockN','brick','wood','day','evening','spray','weave','crag','cragN','slate','reed','armor'];
let loadedFiles=0;
function trackFile(){loadedFiles++;$('loadpct').style.width=(12+loadedFiles*1.27)+'%';$('loadText').textContent='装载山河  '+loadedFiles+' / '+(maps.length+1)}
const [gltf]=await Promise.all([
 new GLTFLoader().loadAsync('./assets/models/steed.glb').then(g=>{trackFile();return g}),
 Promise.all(maps.map(async k=>{
  const t=tex[k]=await loader.loadAsync('./assets/textures/'+k+'.webp');trackFile();
  if(!k.endsWith('N'))t.colorSpace=T.SRGBColorSpace;
  if(!['day','evening','spray','weave'].includes(k)){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(6,renderer.capabilities.getMaxAnisotropy())}
  else if(k!=='spray'&&k!=='weave'){t.wrapS=T.RepeatWrapping}
  else t.anisotropy=4;
 })),fontReady]);
$('loading').querySelector('.brand').style.fontFamily='var(--brush)';
await loadStep(38,'山岚初起');
function painting(w,h,draw,raw=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');draw(q,w,h);
 const t=new T.CanvasTexture(c);if(!raw)t.colorSpace=T.SRGBColorSpace;return t;
}
function fadeMap(falloff){
 return painting(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);for(const [x,a] of falloff)g.addColorStop(x,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,w,h)});
}
tex.contact=fadeMap([[0,.97],[.38,.67],[.68,.22],[1,0]]);
tex.halo=fadeMap([[0,1],[.05,.84],[.14,.32],[.38,.088],[.74,.022],[1,0]]);
tex.haze=fadeMap([[0,.86],[.28,.69],[.64,.25],[1,0]]);
// 四块材质都在同一张纹理图中，渲染时分别使用对应的 UV 区域。
function atlas(x,y){
 const a=tex.armor.clone();a.repeat.set(.49,.49);a.offset.set(x*.5+.005,y*.5+.005);
 a.wrapS=a.wrapT=T.ClampToEdgeWrapping;a.needsUpdate=true;return a;
}
tex.scaleMail=atlas(0,1);tex.brocade=atlas(1,1);tex.cowhide=atlas(0,0);tex.brass=atlas(1,0);
const pathLength=1800, bridgeStart=612, townStart=1188;
function routeX(s){
 const u=max(0,s-12);return (7.8*sin(u*.022)+4.4*sin(u*.039+1.1)-3.92+9*sin(u*.0101))*smooth(0,62,u);
}
function roadYaw(s){return -Math.atan((routeX(s+.7)-routeX(s-.7))/1.4)}
function roadY(s){
 const m=smooth(0,45,s),v=(1-smooth(bridgeStart-85,bridgeStart,s)+smooth(townStart,townStart+90,s));
 return m*(.68*sin(s*.034)+1.3*sin(s*.012)+1.35)*v+1.9*smooth(410,590,s)-1.1*smooth(1325,1585,s);
}
const at=(s,x=0,y=0)=>V(routeX(s)+x,roadY(s)+y,-s);
const timeUniform={value:0}, sunUniform={value:V()}, phaseUniform={value:1}, fogUniform={value:C(0xc8ad86)};
let dayTime=1, targetTime=1;
const hemi=new T.HemisphereLight(0xfff6db,0x978579,1.42),
 sun=new T.DirectionalLight(0xffd086,3.4), edge=new T.DirectionalLight(0xc6dcff,1.1);
const fill=new T.DirectionalLight(0xffe6cf,1.21);
scene.add(hemi,sun,sun.target,edge,edge.target,fill,fill.target);
sun.castShadow=true;
const shadow=sun.shadow;shadow.mapSize.set(touch?1536:2048,touch?1536:2048);
Object.assign(shadow.camera,{near:2,far:120,left:-17,right:17,top:17,bottom:-17});shadow.camera.updateProjectionMatrix();
shadow.bias=-.00023;shadow.normalBias=.019;shadow.radius=1.6;
scene.fog=new T.FogExp2(fogUniform.value, .0088);
// 照片天空与同方向的直射光同步。使用一张低分辨率环境贴图提供金属和皮革的反射。
const env=painting(512,256,(c,w,h)=>{
 c.drawImage(tex.day.image,0,0,w,h);c.globalAlpha=.47;c.drawImage(tex.evening.image,0,0,w,h);
 c.fillStyle='#372c1d';c.globalAlpha=.75;c.fillRect(0,h*.51,w,h*.49);
});
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
const skyMat=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,uniforms:{uDay:{value:tex.day},uDusk:{value:tex.evening},uSun:sunUniform,uTime:phaseUniform,uFog:fogUniform},
 vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
 fragmentShader:'varying vec3 ray;uniform sampler2D uDay,uDusk;uniform float uTime;uniform vec3 uSun,uFog;void main(){'+
 'vec3 r=normalize(ray);float a=atan(r.x,-r.z)-atan(uSun.x,-uSun.z);float h=asin(clamp(r.y,-1.,1.))/3.141593;'+
 'vec3 day=texture2D(uDay,vec2(.6+a/6.283185,clamp(.5+h*1.05,.502,.995))).rgb;'+
 'vec3 eve=texture2D(uDusk,vec2(.6+a/6.283185,clamp(.51+h*.72,.504,.996))).rgb;'+
 'float d=length(r-uSun);day=day*vec3(.83,1.01,1.23)*1.45;eve*=mix(vec3(2.2,1.33,.87),vec3(1.09,.98,1.18),smoothstep(.04,.57,r.y));'+
 'vec3 c=mix(day,eve,uTime);c=mix(uFog*.98,c,smoothstep(-.035,.115,r.y));'+
 'vec3 g=mix(vec3(1.,.92,.68),vec3(1.,.55,.19),uTime);'+
 'c+=g*(exp(-d*3.7)*.55+exp(-d*15.)*.95+exp(-d*50.)*1.32+8.*(1.-smoothstep(.014,.0165,d)));'+
 'gl_FragColor=vec4(c,1.);}'
});
const sky=new T.Mesh(new T.SphereGeometry(510,48,32),skyMat);sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky);
const colorDuo=(a,b)=>{let x=C(a),y=C(b);return (to,t)=>to.copy(x).lerp(y,t)};
const setHaze=colorDuo(0xbbd4df,0xe0af84),setHemi=colorDuo(0xdbeeff,0xffe5c9),
 setSun=colorDuo(0xfff1d1,0xffb360),setEarth=colorDuo(0x988675,0x8c6760),setEdge=colorDuo(0xf1f5ff,0xa9cafa);
function lighting(dt,s,arc,onBridge){
 dayTime=damp(dayTime,targetTime,2.45,dt);if(abs(dayTime-targetTime)<.002)dayTime=targetTime;
 phaseUniform.value=dayTime;timeUniform.value=worldClock.t;
 const t=dayTime, az=.39+arc*1.37, el=mix(.55,.213,t);
 sunUniform.value.set(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
 setHaze(fogUniform.value,t);scene.fog.color.copy(fogUniform.value);scene.fog.density=mix(.0086,.0098,t)-.002*onBridge;
 scene.environmentIntensity=mix(.64,.49,t);
 setSun(sun.color,t);sun.intensity=mix(3.35,4.35,t);
 setHemi(hemi.color,t);setEarth(hemi.groundColor,t);hemi.intensity=mix(1.68,1.64,t);
 setEdge(edge.color,t);edge.intensity=mix(.85,1.14,t);
 sun.target.position.copy(at(s+mix(7,0,arc),0,1.0));
 sun.position.copy(sun.target.position).addScaledVector(sunUniform.value,63);
 edge.target.position.copy(sun.target.position);edge.position.copy(edge.target.position).add(V(-5,3,6));
 fill.target.position.copy(at(s,0,1.6));fill.position.copy(fill.target.position).add(V(-5.5,2,mix(3.4,-3.7,arc)));fill.intensity=mix(.45,1.37,arc);
 sky.position.copy(camera.position);
}
