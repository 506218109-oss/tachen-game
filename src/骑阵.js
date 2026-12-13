// 并骑争先。每名骑手都跑自己的路程，画面、名次、碰撞和冲线共用同一份状态。
// 放在纯逻辑函数里，浏览器与无画面回归测试可以使用完全相同的物理步进。
function makeRace(length=1800, seed=42){
 const {abs,min,max,sin,cos,sign,PI}=Math;
 const limit=(v,a,b)=>max(a,min(b,v)),ease=(a,b,k,d)=>a+(b-a)*(1-Math.exp(-k*d));
 const line=3.85,reach=1.68,along=1.18,clearance=1.08,bodyLength=2.18;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const entries=[
 // 名号、起跑横向位置、纵向位置、巡航速度、冲刺相位、偏好车道、衣色、马色
 ['你',0,0,18.3,0,0,0x283137,0x222222],
 ['砚青',-2.82,4.75,19.73,2.28,-2.56,0x247771,0xc3a18c],
 ['赤羽',2.68,4.47,19.88,5.28,2.43,0xae291b,0xfebd76],
 ['秋声',-1.36,.55,19.46,4.3,-1.19,0xc49236,0xf2f0e6],
 ['飞栖',1.45,.57,19.42,1.72,1.57,0x516589,0xfeae78],
 ['霁川',-2.41,-4.16,19.44,6.04,-1.33,0x673159,0xdad6c6],
 ['惊雷',2.25,-4.9,19.98,3.51,.45,0x953e20,0xfce6b8]
 ];
 const riders=entries.map(([name,x,s,pace,phase,lane,color,coat],id)=>({
  id,name,x,s,pace,phase,lane,color,coat,speed:0,dx:0,tilt:0,vx:0,drift:0,height:0,vz:0,
  stamina:70,balance:3,hurt:0,cool:id?1.15+rand()*1.6:0,shove:0,inv:0,attack:null,arm:0,evade:0,
  rest:0,lastSide:0,link:0,combo:0,recover:0,hitSide:0,wobble:0,boost:0,down:0,wind:0,
  lastContact:-10,rank:id+1,finish:null,jumpWait:0,by:0,wasHit:0,burst:0,
  brake:false,sprinting:false,tired:false,attackQ:0,queued:0,draft:false,guardWait:0,
  next:0,aim:x,look:0,skill:.56+id*.051,choice:rand(),turn:0,passSide:id%2?1:-1
 }));
 const player=riders[0],order=riders.slice(),events=[];
 const stats={score:0,hits:0,outs:0,falls:0,blocks:0,checks:0,passes:0,misses:0,jumps:0,chain:0,maxChain:0,peak:0};
 const race={riders,player,order,events,stats,reach,along,length,time:0,finished:false,started:false,chainLife:0};
 // 仅留可跳过、可绕行的木障。每根障碍都同时作用于玩家和同行骑手。
 const gates=[],posts=[];
 for(const [s,...xs] of [
  [124,2.74],[196,-2.74,0],[284,0],[369,0,2.74],[457,-2.74],[544,-2.74,0,2.74],
  [654,0],[728,-2.74,0],[815,2.74],[878,-2.74],[967,0,2.74],[1080,-2.74,0,2.74],[1159,2.74],
  [1258,0],[1338,-2.74,0],[1416,0,2.74],[1505,-2.74,2.74],[1592,-2.74,0,2.74],[1690,0]
 ]){
  const g={s,xs,posts:[]};
  for(const x of xs){const p={x,s,broken:false,kind:'barrier'};posts.push(p);g.posts.push(p)}
  gates.push(g);
 }
 Object.assign(race,{gates,posts});
 function rank(){
  order.sort((a,b)=>a.finish!==null||b.finish!==null?(a.finish??Infinity)-(b.finish??Infinity):b.s-a.s||a.id-b.id);
  order.forEach((r,i)=>{r.rank=i+1});
 }
 function note(type,a,b,side=0,value=0){events.push({type,a,b,side,value})}
 function valid(r){return !r.down&&!r.inv&&!r.finish&&!r.evade&&r.height<.52}
 // 两侧各有独立的短接触区。动作起手能看见对手，到触及瞬间须再验一次距离。
 function nearby(a,side,extra=0){
  let closest=null,metric=Infinity;
  for(const b of riders){
   if(a===b||!valid(b)||abs(a.height-b.height)>.5)continue;
   const dx=(b.x-a.x)*side,ds=abs(b.s-a.s);
   if(dx<.57||dx>reach+extra||ds>along+extra||dx*dx+ds*ds*1.26>(reach+extra)**2)continue;
   const k=ds+.31*dx;if(k<metric){closest=b;metric=k}
  }
  return closest;
 }
 function move(side){
  if(player.down||player.finish!==null)return;
  player.queued=side;player.attackQ=.285;
 }
 function jump(){
  if(!player.down&&!player.evade)player.jumpWait=.176;
 }
 function guard(){
  if(player.guardWait>0||player.evade||player.down||player.height>.25||player.finish!==null)return;
  player.attack=null;player.attackQ=0;player.evade=.61;player.guardWait=1.48;player.cool=.26;
  note('duck',player);
 }
 function start(){
  race.started=true;for(const r of riders)r.speed=15.4;
 }
 function swing(r,side,target){
  if(!side||r.cool>0||r.down||r.evade||r.height>.52||r.hurt>.17||r.attack||r.finish!==null)return;
  let count=r.link>0&&side===r.lastSide?(r.combo+1)%3:0;
  const prep=r.id===0?[.146,.175,.214][count]:target===player?.598:.55;
  if(target&&abs(target.x-r.x)>1.23)r.drift=side*min(2.26,(abs(target.x-r.x)-1.16)*(r.id?4.62:7.23));
  r.lastSide=side;r.combo=count;r.link=1.19;
  r.attack={t:0,side,count,prep,total:prep+(r.id?.37:.272),fired:false,target:target?.id};
  r.cool=r.id?1.95+rand()*1.95:prep+[.288,.278,.374][count];r.attackQ=0;
  if(!r.id||target===player)note('swing',r,target,side);
 }
 function credit(b,side,kind,down){
  stats.chain++;stats.maxChain=max(stats.chain,stats.maxChain);race.chainLife=4.1;
  const amount=(down?340:kind==='bump'?95:65)+15*min(stats.chain-1,6);
  stats.score+=amount;stats.hits++;
  if(kind==='bump')stats.checks++;
  if(down)stats.outs++;
  player.stamina=min(100,player.stamina+(down?28:9));
  player.boost=max(player.boost,down?1.27:kind==='bump'?.69:.24);
  player.speed=min(30,player.speed+(down?2.18:.39));
  note(down?'knock':kind==='bump'?'shoulder':'connect',player,b,side,amount);
 }
 function injure(b,a,side,kind,amount){
  if(!valid(b))return;
  b.hitSide=side;b.hurt=.37;b.lastContact=race.time;b.attack=null;b.wobble=kind==='bump'?.41:.29;
  b.balance=max(0,b.balance-amount);b.inv=.235;
  const kick=kind==='bump'?6.05:kind==='finisher'?6.4:1.29;
  b.drift=side*kick;b.vx*=.46;
  b.speed=max(9,b.speed-(kind==='bump'?1.14:.34));
  if(a){b.by=a.id;b.wasHit=1.48}
  if(!b.balance){
   b.down=2.76;b.attack=null;b.stamina=max(28,b.stamina-16);b.boost=0;
   b.drift=side*3.3;b.inv=3.38;b.sprinting=false;b.hitSide=side||1;
   if(!b.id)stats.falls++;
  }
  if(a===player)credit(b,side,kind,!b.balance);
  if(!b.id){
   stats.chain=0;race.chainLife=0;
   note(b.down?'fall':'hurt',b,a,side,amount);
  }else if(b.down&&a!==player)note('tumble',b,a,side);
 }
 function strike(a,m){
  m.fired=true;
  if(a.down||a.evade||a.height>.52)return;
  const target=nearby(a,m.side);
  if(target){
   injure(target,a,m.side,m.count===2?'finisher':'strike',m.count===2?2:1);
  }else if(!a.id){
   stats.misses++;note('miss',a,null,m.side);
  }else if(m.target===0&&player.evade&&abs(player.s-a.s)<1.64&&abs(player.x-a.x)<2.1){
   stats.blocks++;stats.score+=75;player.stamina=min(100,player.stamina+13);player.cool=0;
   note('avoid',player,a,-m.side,75);
  }
 }

 // 对手按自己的巡航、体力、木障和周围空位选路线，不读取玩家进度来锁定距离。
 function choose(r){
  const gate=gates[r.next],away=(gate?.s??Infinity)-r.s;
  let ahead=null,sideBy=null;
  for(const b of riders){
   if(b===r||b.down||b.finish!==null)continue;
   const f=b.s-r.s,w=abs(b.x-r.x);
   if(f>0&&f<8.8&&w<1.24&&(!ahead||b.s<ahead.s))ahead=b;
   if(abs(f)<2.7&&w<3.5&&(!sideBy||!b.id||w<abs(sideBy.x-r.x)))sideBy=b;
  }
  const t=race.time,first=t<2.42;
  let target=r.lane+1.69*sin(t*.44+r.phase)+.59*cos(t*.914+r.id*2.4);
  if(first)target=r.aim;
  if(ahead&&!first){
   if(ahead.x>1.69)r.passSide=-1;
   if(ahead.x< -1.69)r.passSide=1;
   target=ahead.x+r.passSide*1.55;
  }
  if(sideBy&&!first&&(r.cool<1.65||r.attack||r.link>0||r.hurt>0)){
   target=sideBy.x+sign(r.x-sideBy.x)*1.24;
  }
  if(away<max(27,r.speed*1.6)&&away>0){
   const blocked=gate.posts.filter(p=>!p.broken);
   if(blocked.length){
    let best=Infinity,slot=null;
    for(const k of [-3.21,-2.28,-.53,.53,2.28,3.21]){
     if(blocked.some(p=>abs(k-p.x)<1.6))continue;
     let cost=abs(k-r.x)+abs(k-target)*.24;
     for(const b of riders)if(b!==r&&abs(b.s-r.s)<3.16&&abs(k-b.x)<1.2)cost+=2.3;
     if(cost<best){best=cost;slot=k}
    }
    if(slot!==null&&r.choice>.15)target=slot;
   }
  }
  r.aim=limit(target,-3.52,3.52);r.look=.103+.069*rand();
  if(sideBy&&valid(sideBy)&&!r.cool&&abs(sideBy.x-r.x)<=reach+.18&&abs(r.s-sideBy.s)<1.17&&r.height<.01){
   // 追逐中的出手有蓄势；即使已瞄准，落点也不会改到另一侧。
   const dir=sign(sideBy.x-r.x);
   if(sideBy.id||!riders.some(b=>b!==r&&b.attack?.target===0&&!b.attack.fired))swing(r,dir,sideBy);
  }
  if(!r.burst&&r.rest<=0&&t>2.94&&r.stamina>41&&away>23){
   r.burst=1.22+rand()*2.17;r.rest=r.burst+5.1+rand()*4;
  }
 }
 function integrate(r,d,key){
  const isPlayer=!r.id;
  r.oldS=r.s;
  if(r.finish!==null){r.speed=ease(r.speed,6,1.7,d);r.s+=d*r.speed;return}
  for(const k of ['hurt','shove','inv','cool','wobble','burst','guardWait','look','rest','boost','evade','jumpWait','link','wasHit','recover'])r[k]=max(0,r[k]-d);
  if(r.balance<3&&r.balance>0&&race.time-r.lastContact>4.8){r.balance++;r.lastContact=race.time-3.22}
  if(r.down){
   r.down=max(0,r.down-d);
   if(r.down===0){r.balance=3;r.cool=.27;r.recover=.24;r.link=0}
  }
  const gate=gates[r.next],away=(gate?.s??1e6)-r.s;
  let lateral=0,pace=r.pace,boost=false;
  r.brake=false;
  if(isPlayer){
   lateral=(Number(!!key.right)-Number(!!key.left))*7.75;
   r.brake=!!key.brake&&!r.down;
   if(!key.sprint&&r.stamina>8||r.stamina>36)r.tired=false;
   boost=key.sprint&&!r.tired&&!r.brake;
   if(!r.cool&&!r.attack&&r.hurt<=.17){
    let k=r.attackQ>0?r.queued:0;
    if(!k&&key.leftHit&&nearby(r,-1,.3))k=-1;
    if(!k&&key.rightHit&&nearby(r,1,.3))k=1;
    if(k)swing(r,k,nearby(r,k,.54));
   }
   r.attackQ=max(0,r.attackQ-d);
  }else{
   if(!r.look&&!r.down)choose(r);
   lateral=limit((r.aim-r.x)*3.04,-5.3,5.3);
   if(r.wobble)lateral*=.05;
   pace+=sin(race.time*.91+r.phase)*.81+sin(race.time*.335+r.id)*1.71;
   boost=r.burst>0||r.s>length-124;
   if(away>0&&away<r.speed*.47&&gate.posts.some(p=>!p.broken&&abs(p.x-r.x)<1.73)&&r.choice<r.skill&&!r.wobble)r.jumpWait=.12;
  }
  if(r.height>.08)lateral*=.47;
  if(r.down){lateral=0;boost=false}
  r.draft=!r.down&&riders.some(b=>b!==r&&b.finish===null&&!b.down&&b.s-r.s>2.25&&b.s-r.s<8.9&&abs(b.x-r.x)<1.02);
  r.sprinting=!!boost&&r.stamina>0&&r.wobble<.1&&!r.evade&&!r.down;
  r.stamina=limit(r.stamina+d*(r.sprinting?-19.5:r.draft?19:r.brake?11:6.36),0,100);
  if(r.stamina<=0){r.tired=true;r.burst=0}
  if(r.draft)pace+=1.19;
  if(r.sprinting)pace+=isPlayer?7.39:4.37;
  if(r.boost)pace+=min(3.4,.54+r.boost*1.84);
  if(r.evade)pace-=1.18;
  if(r.brake)pace=11.4;
  if(r.down)pace=r.down>1.48?4.8:r.down>.42?1.8:9;
  if(r.wobble>.1)pace*=.85;
  r.speed=ease(r.speed,pace,r.down||r.brake?5.32:r.sprinting?3.27:1.99,d);
  r.vx=ease(r.vx,lateral,abs(lateral)>0?10.6:14,d);
  r.drift=ease(r.drift,0,4.87,d);
  r.dx=r.vx+r.drift;
  r.x=limit(r.x+r.dx*d,-line,line);
  if(abs(r.x)>=line){r.dx=r.vx=r.drift=0}
  if(r.jumpWait>0&&!r.height&&r.vz<=0&&!r.down&&!r.evade){
   r.vz=7.36;r.jumpWait=0;if(isPlayer)note('jump',r);
  }
  if(r.height>0||r.vz>0){
   r.vz-=17.88*d;r.height+=r.vz*d;
   if(r.height<=0){r.height=r.vz=0;if(isPlayer)note('land',r)}
  }
  r.s+=r.speed*d;
  r.turn=ease(r.turn,Math.atan2(r.dx,max(10,r.speed))*.83,10,d);
  r.tilt=ease(r.tilt,limit(r.dx*.129,-1,1),8.2,d);
  if(r.s>=length){
   r.finish=race.time-d+d*limit((length-r.oldS)/max(.0001,r.s-r.oldS),0,1);
   r.attack=null;return;
  }
  if(gate&&away<r.speed*d+.83){
   r.next++;r.choice=rand();r.passSide*=-1;
   const p=gate.posts.filter(p=>!p.broken&&abs(p.x-r.x)<1.51).sort((p,q)=>abs(p.x-r.x)-abs(q.x-r.x))[0];
   if(p&&r.height<.47){
    p.broken=true;
    r.speed=max(5.2,r.speed*.47);r.stamina=max(0,r.stamina-12);r.boost=0;r.wobble=.64;
    if(!r.down){
     const cause=r.wasHit>0&&r.by===0&&r.id?player:null;
     r.inv=0;r.evade=0;
     injure(r,cause,r.x<p.x?-1:1,'wood',1);
    }
    note('wood',r,p);
   }else if(p&&isPlayer){
    stats.jumps++;stats.score+=55;note('cleared',r,p);
   }
  }
 }

 function contact(a,b){
  if(a.finish!==null||b.finish!==null)return;
  const gap=b.s-a.s,width=b.x-a.x,dx=abs(width),ds=abs(gap);
  if(dx>=clearance||ds>=bodyLength)return;
  const side=sign(width)||1;
  // 正后追尾减速，不能隔着马身打人。两侧碰撞只按相对横向速度结算一次。
  if(ds>1.61&&dx<.9||ds>1.18&&dx<.49){
   const back=gap>0?a:b,front=gap>0?b:a;
   back.speed=min(back.speed,max(3,front.speed-.29));
   back.s=max(back.oldS,front.s-bodyLength);
   if(back.id)back.look=0;
   return;
  }
  const pressA=side*a.vx,pressB=-side*b.vx,rammer=pressA>pressB?a:b;
  const other=rammer===a?b:a;
  if(!a.shove&&!b.shove&&max(pressA,pressB)>3.22&&pressA+pressB>3.25&&
     abs(gap)<1.36&&valid(other)&&!rammer.down&&!rammer.evade&&rammer.height<.34){
   const dir=rammer===a?side:-side;
   injure(other,rammer,dir,'bump',rammer.sprinting?2:1);
   a.shove=b.shove=1.05;rammer.drift=-dir*1.85;
  }
  let spread=clearance-dx;
  let left=side===1?a:b,right=side===1?b:a;
  const fromLeft=min(line+left.x,spread*.5);
  right.x=min(line,right.x+spread-fromLeft);
  left.x=max(-line,right.x-clearance);
  left.vx=min(left.vx,1);right.vx=max(right.vx,-1);
  if(!a.id||!b.id){
   const ai=a.id?a:b;
   if(!ai.shove&&ai.cool>0)ai.aim=limit(ai.x+(ai.x>player.x?.34:-.34),-3.51,3.51);
  }
 }
 function step(d,key={}){
  if(!race.started||race.finished)return;
  race.time+=d;
  race.chainLife=max(0,race.chainLife-d);
  if(!race.chainLife)stats.chain=0;
  const before=player.rank;
  for(const r of riders)integrate(r,d,key);
  for(let pass=0;pass<2;pass++)for(let i=0;i<riders.length;i++)for(let j=i+1;j<riders.length;j++)contact(riders[i],riders[j]);
  for(const a of riders)if(a.attack){
   const m=a.attack;
   m.t+=d;
   if(!m.fired&&m.t>=m.prep)strike(a,m);
   if(m.t>=m.total)a.attack=null;
  }
  rank();
  if(before>player.rank&&race.time>.43)stats.passes+=before-player.rank;
  stats.peak=max(stats.peak,player.speed*3.6);
  if(player.finish!==null)race.finished=true;
 }
 rank();return Object.assign(race,{start,step,move,jump,guard,nearby});
}
