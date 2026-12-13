// 三类骑战动作共享连段计时，在第三段前换式保留连段并强化下一击。
const schools=[
 {name:'归鸿',role:'远袭',color:0x86e6ed,ink:'#a7edf0',steps:['掠水','折返','双雁回'],ult:'万羽归巢',pace:.425,damage:[12,14,24],range:19},
 {name:'饮霞',role:'近攻回血',color:0xff432e,ink:'#ff927c',steps:['残霞','分月','染江红'],ult:'长夜饮霞',pace:.347,damage:[19,21,35],range:6.8},
 {name:'破阵',role:'突进护体',color:0xffac3c,ink:'#ffcc79',steps:['踏山','裂地','崩云'],ult:'万骑破阵',pace:.57,damage:[22,26,49],range:11.4}
];
const opponents=[
 {name:'绯衣客',title:'枫道巡骑',color:0xb32c1c,coat:0xf7c697,gate:607,at:133,life:359,cadence:3.62,warning:1.46,damage:16},
 {name:'沉江使',title:'桥上镇守',color:0x205d68,coat:0xa1b5ce,gate:1184,at:667,life:510,cadence:3.24,warning:1.35,damage:19},
 {name:'金阙主',title:'雁回关主',color:0x946228,coat:0xfcd698,gate:1796,at:1244,life:665,cadence:2.93,warning:1.24,damage:22}
];
let firstStyle=0,combat={},duel=null,rally=null;
const onGlass=()=>touch||innerWidth<=820;
const roman=['一','二','三'];
function initCombat(){
 combat={style:firstStyle,hp:100,focus:34,cool:0,airCool:0,ward:0,air:null,ult:null,waiting:0,poise:0,
  swingTime:0,swingSpan:0,swingSide:1,move:0,beat:0,sequence:0,link:0,swap:0,shiftLock:0,
  perfect:0,duels:0,ultCount:0,airHits:0,rivalHits:0,won:0,tip:0,lastStyle:-1,miss:0,lastCast:-1,pulse:0};
 duel=null;rally={stage:0,score:0,knocks:0,timer:0,high:0,top:0,air:0,ults:0,hits:0};
 if(typeof clearArts==='function')clearArts();
 rival.root.visible=false;rival.shadow.visible=false;
 $('fail').hidden=true;$('duelbar').hidden=true;$('skillword').className='';
}
function checkpoint(i){
 rally={stage:i,score,knocks,timer,high:highChain,top:topSpeed,air:combat.airHits,ults:combat.ultCount,hits:combat.rivalHits};
 combat.hp=min(100,combat.hp+27);combat.focus=min(100,combat.focus+21);
}
function resumeCheckpoint(){
 const cp={...rally},style=combat.style;
 startRun(true);rally=cp;stage=cp.stage;combat.duels=stage;combat.style=style;
 score=cp.score;knocks=cp.knocks;timer=cp.timer;highChain=cp.high;topSpeed=cp.top;
 combat.airHits=cp.air;combat.ultCount=cp.ults;combat.rivalHits=cp.hits;
 s=[0,bridgeStart,townStart][stage];for(const e of course)if(e.s<s)e.done=true;
 updateSchool();chapter(stage);toast('本关重试 · 气血已恢复',2.15);redraw=true;snap=true;
}
function loseRound(reason){
 if(state!=='ride')return;
 changeState('lost');keys.clear();clearTouch();jumpBuffer=0;dashing=false;
 $('fail').hidden=false;put('lostWhy',reason);put('lostAt',stages[stage]+'　·　'+scoreFmt(score)+' 分');
 put('lostAdvice',combat.hp<=0?'红光蓄满前移出红带，或用离鞍闪避。饮霞命中可以回血。':'追近时换饮霞或破阵。攒满绝技后立刻释放，别让敌骑先过关。');
 tone(122,32,.32,1.2);noise(227,.34,.65);
}
function word(label,hint,color){
 const el=$('skillword');el.style.color=color||schools[combat.style].ink;
 put('artName',label);put('artSub',hint||'');el.className='';void el.offsetWidth;el.className='speak';
}
function switchSchool(index){
 if(!['ride','home','intro'].includes(state))return;
 if(state==='home'){firstStyle=index;combat.style=index;updateSchool();playEvent('tap');return}
 if(combat.shiftLock>0||combat.ult||combat.style===index)return;
 const cancel=combat.link>0&&combat.beat!==0;
 combat.style=index;combat.shiftLock=.19;combat.swap=cancel?.76:0;combat.cool=min(combat.cool,.117);
 if(!cancel)combat.beat=0;
 word(schools[index].name, cancel?'换式 · 下一击强化':schools[index].role);
 updateSchool();stringNote([14,7,3][index],.074);
}
function updateSchool(){
 const spec=schools[combat.style];
 ui.style.setProperty('--school',spec.ink);
 for(const el of document.querySelectorAll('[data-school]'))el.setAttribute('aria-pressed',String(+el.dataset.school===combat.style));
 put('styleTitle',spec.name);put('styleTip',spec.role);
 put('ultimateName',spec.ult);
 const sample=['远程连袭 · 第三式穿透敌阵','近身追击 · 命中恢复气血','强势突进 · 出招短暂护体'];
 put('choiceText',sample[firstStyle]);
}
function beginDuel(i){
 const def=opponents[i];
 duel={i,def,hp:def.life,age:0,range:21,x:i===1?-2.66:2.66,dir:1,wind:0,until:2.8,attacks:0,
  lanes:[],counter:0,hurt:0,stagger:0,swoop:0,defeat:0,escape:0,opening:0,shield:false,lean:0,boost:0,braced:0,read:-1,same:0,answer:false};
 setRivalLook(i);word(def.name,def.title,'#ffe4af');
 tone(106,38,.41,.95);stringNote(3,.12,.17);stringNote(10,.119,.37);
 toast(onGlass()?'按住连招追击敌骑':'按住 J 连招 · 靠近后按 E 换式',2.8);
}
function resolve(dmg){
 if(duel?.defeat>0||stun>.31)return;
 combat.hp=max(0,combat.hp-dmg);combat.ward=.55;
 chain=0;comboLife=0;power=0;combat.beat=0;combat.link=0;slam=.83;stun=.79;kick=.33;
 playEvent('wood');word('受创','气血 −'+dmg,'#ff8068');
}
function gainFocus(amount){
 const old=combat.focus;combat.focus=clamp(old+amount,0,100);
 if(old<100&&combat.focus>=100){stringNote(19,.12);stringNote(24,.128,.14);toast(onGlass()?'绝技已满 · 点按绝技':'绝技已满 · 按 L 释放',2.3)}
}
function tickRival(d){
 const i=combat.duels;
 if(!duel&&i<3&&s>=opponents[i].at)beginDuel(i);
 if(!duel)return;
 const a=duel,b=a.def;
 a.age+=d;a.hurt=max(0,a.hurt-d);a.counter=max(0,a.counter-d);a.stagger=max(0,a.stagger-d);a.swoop=max(0,a.swoop-d);
 a.opening=max(0,a.opening-d);a.boost=max(0,a.boost-d);
 if(a.defeat>0){
  a.defeat+=d;a.range-=d*7.4;a.x=damp(a.x,a.x<0?-4.65:4.65,2.7,d);
  if(a.defeat>2.08){duel=null;rival.root.visible=false;rival.shadow.visible=false}
  return;
 }
 if(s>=b.gate){loseRound(b.name+' 抢先过关');return}
 const phase=a.age*(1+.12*a.i),side=sin(phase*.94+a.i);
 const hunt=a.wind>0||a.swoop>0,exposed=a.opening>0;
 let offset=hunt?3.83:exposed?4.78:7.82+3.76*sin(phase*1.2+a.i+.28);
 if(dashing)offset-=2.43;
 if(combat.poise>0)offset-=4.26;
 if(combat.ult?.index===2)offset=2.98;
 a.range=damp(a.range,clamp(offset,2.72,13),2.2,d);
 const oldX=a.x;
 let wantX=side*2.82;
 if(a.i===1)wantX=2.73*Math.tanh(2.02*side);
 if(a.i===2)wantX=clamp(2.91*side+.92*sin(phase*2.91),-3.35,3.35);
 if(hunt){
  const lane=a.lanes[0]??x;
  wantX=clamp(lane+(lane< -1.81?1:-1)*1.47,-3.26,3.26);
 }else if(exposed||a.range<5.8)wantX=mix(wantX,x+(x< -1.81?1:-1)*1.3,.64);
 a.x=damp(a.x,wantX,a.i===2?2.85:2.24,d);
 a.lean=damp(a.lean,clamp((a.x-oldX)/max(.0001,d)*.18,-.92,.92),9,d);
 // 铁甲压低远程伤害，破阵、换式与精准闪避会制造强攻窗口。
 a.shield=a.i>0&&!exposed&&!hunt&&a.stagger<=0&&sin(phase*1.03)>(a.i===1?.21:-.43);
 if(a.stagger>0)return;
 if(a.wind>0){
  a.wind-=d;
  if(a.wind<=0){
   a.wind=0;a.swoop=.49;a.opening=1.63;
   const inLane=a.lanes.some(l=>abs(l-x)<laneWidth(a));
   const avoid=alt>.405||!!combat.air||combat.ward>0||combat.poise>0||!!combat.ult;
   ripple(a.lanes[0],1.16,2.1,0xf3401b,1.64,.36,'blast',1);
   if(inLane&&!avoid){resolve(b.damage);hitSide=a.x>x?-1:1}
   else{
    const perfect=inLane||abs(vx)>2.75;
    if(!inLane||alt>.405||combat.air||combat.ult){a.braced=0;a.same=0;a.read=-1;a.answer=true}
    gainFocus(perfect?18:9);a.counter=1.58;combat.perfect++;
    if(perfect){word('闪身','反击增伤 · 绝技 +18','#ffe3a4');slow=max(slow,.109);stringNote(24,.086)}
    else toast('避开敌袭 · 趁机反击',1.13);
   }
   a.attacks++;a.until=b.cadence-.36*(a.hp<b.life*.39?1:0);
  }
  return;
 }
 a.until-=d;
 if(a.until<=0){
  a.wind=b.warning;a.lanes=[clamp(x,-3.17,3.17)];
  if(a.i===1&&a.attacks%2===1)a.lanes.push(x>0?-2.42:2.42);
  if(a.i===2&&a.attacks%3!==0)a.lanes.push(x>0?max(-3.23,x-3.15):min(3.23,x+3.15));
  tone(228,86,.156,.47);tone(124,103,.15,.39,.25);
 }
}
function laneWidth(a){return a.i===0?1.48:a.i===1?1.56:1.72}
function closeGuard(radius,all=false){
 let chosen=null,least=1e4;
 for(const e of course){
  if(e.s>s+radius)break;
  if(e.kind!=='enemy'||e.done||e.s<s-1)continue;
  const delta=e.s-s,dx=abs(e.x-x);
  if(!all&&dx>2.18)continue;
  const price=delta+dx*1.42;
  if(price<least){chosen=e;least=price}
 }return chosen;
}
function battleHit(amount,index,type,charged=false){
 if(!duel||duel.defeat)return;
 const a=duel,critical=charged||a.counter>0||type==='fly';
 // 守将见过数次相同招式就会架住它。换招、踏云、绝技或主动闪身都能打破架势。
 if(a.i>0){
  if(a.read!==index||type!=='basic'||combat.air||charged){
   a.braced=0;a.same=0;a.read=index;
  }
  if(a.braced){
   floatingText('格挡',a.x,a.range,'',false);sparkAt(a.x,2,a.range,0xe6ecff,4);
   tone(478,198,.104,.118);
   if(++a.same%5===0)word('识破','换式或离鞍','#ffce91');
   return;
  }
  if(type==='basic'&&!combat.air&&++a.same>=(a.i===1?9:7))a.braced=1;
 }
 const shield=a.shield&&index===0&&type==='basic'&&!critical;
 const damage=max(1,round(amount*(critical?1.46:1)*(shield?.42:1)));
 const old=a.hp;
 a.hp=max(0,a.hp-damage);a.hurt=.226;
 if((index===2&&type==='basic'&&combat.move===2)||charged||type==='fly')a.opening=1.52;
 if(type==='ult'){a.wind=0;a.stagger=.66;a.opening=1.9;a.until=max(a.until,1.72)}
 chain++;comboLife=4.4;highChain=max(highChain,chain);combat.rivalHits++;score+=round(min(damage,old)*(chain>5?1.34:1));
 if(type!=='ult')gainFocus(charged?12:8);
 if(index===1)combat.hp=min(100,combat.hp+(type==='ult'?8:3));
 energy=min(100,energy+3);
 kick=max(kick,critical?.34:.13);
 hitSide=a.x>x?1:-1;
 if(critical){slow=max(slow,.058);flash=max(flash,.21)}
 noise(1190,.23,.144);tone(118,51,.19,.136);
 sparkAt(a.x,2.24,a.range,schools[index].color,critical?14:7);
 floatingText(damage,a.x,a.range,shield?'挡':index===1?'＋':'',critical);
 if(a.hp<=0){
  a.defeat=.001;a.wind=0;combat.duels++;a.shield=false;
  combat.hp=min(100,combat.hp+12);gainFocus(24);score+=625+175*a.i;
  slow=.243;flash=.65;kick=.62;hitSide=a.x>x?1:-1;
  word('破阵',a.def.name+' 已败　+'+(625+175*a.i),'#ffe3ae');
  burst(at(s+a.range,a.x,2.18),false);playEvent('stage');
 }
}
function targetFor(index,special=false){
 if(duel&&!duel.defeat){
  const reach=schools[index].range+(dashing?1.92:0)+(combat.air?9:0);
  if(special||Math.hypot(duel.range,(duel.x-x)*.67)<=reach)return {boss:true,x:duel.x,z:duel.range,y:2.28};
 }
 const guard=closeGuard(special?21:schools[index].range,index===0||special);
 if(guard)return {guard,x:guard.x,z:max(0,guard.s-s),y:1.27};
 return null;
}
function fireStrike(){
 const c=combat,index=c.style,spec=schools[index],step=c.beat;
 c.move=step;c.swingSide=(step===1?1:-1);c.beat=(step+1)%3;
 c.link=1.16;c.swingSpan=spec.pace*(step===2?1.31:1);c.cool=c.swingSpan;c.swingTime=c.swingSpan;
 c.waiting=0;c.sequence++;c.lastStyle=index;
 if(index===2){c.poise=step===2?.365:.231;c.ward=max(c.ward,c.poise);power=min(6,power+.47)}
 const cBoost=c.swap>0||c.air,cTarget=targetFor(index);
 const sign=c.swingSide;
 flashStrike(index,step,sign,cTarget);
 if(cTarget?.boss){
  battleHit(spec.damage[step],index,'basic',Boolean(cBoost));c.miss=0;
 }else if(!cTarget&&duel&&!duel.defeat){
  c.miss++;
  if(c.miss===2||c.miss%6===0)toast(onGlass()?'距离过远 · 换归鸿或离鞍':'距离过远 · 按 1 归鸿或 K 离鞍',1.48);
 }
 if(cTarget?.guard){strikeGuard(cTarget.guard,index);c.miss=0}
 if(step===2||cBoost){
  for(const g of course){
   if(g.s>s+spec.range)break;
   if(g.kind==='enemy'&&!g.done&&g.s>s&&abs(g.x-x)<(index===0?1.86:3.55))strikeGuard(g,index);
  }
 }
 if((step===2||cBoost||c.sequence===1)&&!duel?.defeat&&!duel?.braced)word(spec.steps[step],c.swap>0?'换式追击':spec.name+' · 第'+roman[step]+'式');
 c.swap=0;
 noise([1510,701,390][index],.11+step*.045,.26);tone([492,231,150][index],95,.052,.224);
}
function strikeGuard(guard,index){
 if(guard.done)return;
 smack(guard,true);gainFocus(8);
 if(index===1)combat.hp=min(100,combat.hp+5);
}
function leapOut(){
 const c=combat;
 if(c.air){
  if(!c.air.back&&c.air.t>.36&&c.air.t<.96){c.air.back=true;c.air.recall=c.air.t;word('归鞍','战马接应','#ffe6ac')}
  return;
 }
 if(c.airCool>0||c.ult||state!=='ride')return;
 const t=targetFor(c.style,true);
 c.air={t:0,mark:t,back:false,side:t&&t.x<x?-1:1,dist:clamp(t?.z||3.5,1.93,10.6),first:false,second:false};
 c.airCool=4.5;c.ward=1.38;stun=0;
 word('踏云','离鞍 · 再按可回马');noise(1700,.16,.69);stringNote(17,.12);stringNote(24,.088,.173);
}
function releaseArt(){
 const c=combat;
 if(c.ult||state!=='ride')return;
 if(c.focus<99.99){toast('命中敌人或闪避 · 蓄满绝技',1.44);return}
 c.focus=0;c.ult={t:0,index:c.style,n:0};c.ultCount++;c.cool=.1;c.ward=1.65;stun=0;
 slow=.16;kick=.37;flash=.53;
 word(schools[c.style].ult,'绝 技');tone(93,31,.47,1.12);
 [0,7,12,14,19,24].forEach((n,i)=>stringNote(n,.118,.062*i));
 if(c.style===2){power=min(10.6,power+6);energy=100}
}
function tickSpecial(d){
 const c=combat;
 if(c.air){
  const a=c.air;a.t+=d*(a.back?1.89:1);
  if(a.t>=.396&&!a.first||a.t>=.816&&!a.second&&!a.back){
   a.first?a.second=true:a.first=true;
   const mark=targetFor(c.style,true);
   flashStrike(c.style,a.second?2:1,a.second?1:-1,mark,true);
   if(mark?.boss){battleHit(24,c.style,'fly');c.airHits++}
   if(mark?.guard){strikeGuard(mark.guard,c.style);c.airHits++}
   stringNote(a.second?14:10,.086);
  }
  if(a.t>=1.4){c.air=null;kick=max(kick,.18);c.cool=min(c.cool,.18);tone(136,66,.088,.19)}
 }
 if(c.ult){
  const a=c.ult;a.t+=d;
  const count=[7,4,3][a.index],points=[16,32,49][a.index];
  if(a.n<count&&a.t>=.114+a.n*.993/count){
   let o=targetFor(a.index,true);
   flashStrike(a.index,a.n%3,a.n%2?1:-1,o,true);
   if(o?.boss)battleHit(points,a.index,'ult');
   for(const e of course){
    if(e.s>s+25)break;
    if(e.done||e.s<s)continue;
    if(e.kind==='enemy')strikeGuard(e,a.index);
    else if(a.index===2){e.done=e.hit=true;burst(at(e.s,e.x,.74),true)}
   }
   if(a.index===1)combat.hp=min(100,combat.hp+3);
   a.n++;a.n===count&&(kick=.58,flash=.53,slow=.152);
   noise(490+a.n*113,.36,.28);
  }
  if(a.t>=1.33){c.ult=null;c.cool=0;c.beat=0}
 }
}
function combatTick(d){
 const c=combat;
 for(const k of ['ward','airCool','cool','swingTime','link','swap','shiftLock','poise','pulse'])c[k]=max(0,c[k]-d);
 if(c.link<=0)c.beat=0;
 tickRival(d);
 if(state!=='ride')return;
 tickSpecial(d);
 if(!c.ult&&c.cool<=0&&(keys.has('KeyJ')||c.waiting>0))fireStrike();
 c.waiting=max(0,c.waiting-d);
 if(c.hp<=0)loseRound('气血耗尽');
}
function actionInput(code){
 if(code==='KeyJ')combat.waiting=.31;
 if(code==='KeyK')leapOut();
 if(code==='KeyL')releaseArt();
 if(code==='KeyE')switchSchool((combat.style+1)%3);
 if(['Digit1','Digit2','Digit3'].includes(code))switchSchool(Number(code.at(-1))-1);
}
