const roles=['일반 학생','방송부','가짜 학생','보건부','선도부','사진부','전학생','복제자'],
desc=['밤마다 한 곳으로 이동한다. 목격 기록과 진술을 대조해 가짜 학생 둘을 찾아라.','한 판에 한 번, 지정한 장소에 출입한 전원의 실명을 확인한다.','동료와 함께 정체를 숨겨라. 지목한 학생과 같은 장소에 있어야 사라지게 할 수 있다. 두 명이 성공해도 한 명만 사라진다.','매일 밤 한 명을 지킨다. 자신도 선택할 수 있다.','매일 밤 한 명의 실제 이동 장소를 확인한다.','지정한 장소에서 실제 방문자의 특징을 추가로 촬영한다.','학생 팀 소속. 학생 팀이 이기고 끝까지 살아남아 가짜에게 한 표 이상 던졌다면 개인 목표도 달성한다.','가짜 학생의 능력에 더해 다른 사람의 특징을 복사한 소품을 현장에 남긴다. 소품 기록과 실제 목격은 구분된다.'],
names=['나','김민준','이서윤','박도현','최하린','정지우','한수빈'],
places=['교실','복도','방송실','음악실','보건실','도서관','과학실','체육관','계단','화장실'],
events=['정전','CCTV 복구','교내 방송 오류','비상벨','잠긴 교실','익명의 쪽지','여덟 번째 학생'],
titles=['정상 탈출','가짜 학생 승리','시간 반복','숨겨진 진실','완벽한 탈출'],
epilogues=['출입문이 열렸다. 운동장에 닿아서야 누군가의 실내화 소리가 멎었다. 다음 날, 빈자리에는 국화 대신 젖은 출석부가 놓여 있었다.','교문 너머로 누군가 우리 얼굴을 하고 걸어 나간다. 스피커에서 내 목소리가 흘러나왔다. “선생님, 전 아직 여기 있어요.”','교문을 넘는 순간 종이 울렸다. 다시 교실이다. 칠판에는 방금 우리가 적은 이름들이 빼곡하다. 시계는 밤 10시 13분.','두 장의 테이프를 포개자 지워진 대답이 들린다. “저도 왔어요.” 오래전 혼자 갇힌 윤해온의 대답을 학교가 두 번 복사했다. 대답을 돌려주자 시계가 10시 14분을 가리켰다.','다섯 명이 손을 잡고 운동장으로 나왔다. 뒤에서 여덟 번째 목소리가 처음으로 출석 대신 작별을 고했다. “내일 봐.”'],
lore=['아무도 없는 교실에서 의자가 한 뼘 뒤로 밀렸다. 책상 밑에는 오래된 카세트가 붙어 있다.','방송이 거꾸로 흐른다. 비어 있는 자리에서 “대신 대답하지 마”라는 속삭임이 들렸다.','복도 끝 거울에 여덟 번째 그림자가 섰다. 거울 속 교실만 불이 켜져 있다.','출석부의 빈 줄에 윤해온이라는 이름이 번진다. 목소리가 똑같은 두 사람이 동시에 “네”라고 했다.','낡은 방송일지에는 정전 때 갇힌 학생의 대답을 두 번 복제했다는 기록이 남아 있다. 원본을 돌려줄 마지막 기회다.']
const pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=a.slice();for(let n=a.length-1;n>0;n--){let j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}return a},fake=p=>[2,7].includes(p.r),alive=g=>g.p.filter(p=>p.live).map(p=>p.i),last=g=>g.days.at(-1),nameOf=(g,i)=>g.p[i].n,arr=a=>a.map(p=>p.i),indices=g=>arr(g.p)
function create(mode,ns,opt,want=-1){
let rs=[1,2,opt.ext.includes(7)?7:2,...[3,4,5,6].map(i=>opt.ext.includes(i)?i:0)]
rs=shuffle(rs);if(rs.includes(want)){let k=rs.indexOf(want);[rs[0],rs[k]]=[rs[k],rs[0]]}
let attrs=[['교복','체육복','후드티'],['흰 운동화','검정 운동화','회색 운동화'],['남색 가방','검정 가방','적갈색 가방']].map(a=>shuffle([...a,...a,pick(a)])),nums=shuffle([1,2,3,4,5,6,7])
let g={mode,opt,p:ns.map((n,i)=>({i,n,r:rs[i],num:nums[i],a:attrs.map(a=>a[i]),live:true,priv:[],book:{},used:false})),days:[],rooms:[0,1,2,...shuffle([3,4,5,6,7,8,9]).slice(0,opt.size-3)],deck:shuffle(indicesOf(events)),end:-1,tapes:0}
phase(g,'role');return g}
function indicesOf(a){return a.map((_,i)=>i)}
function phase(g,s,t=0){g.s=s;g.done=[];g.time=t;g.seq=(g.seq||0)+1}
function night(g){
let e=g.deck.pop(),rooms=g.rooms.slice(),lock=-1
if(e===0||e===4){lock=e===4?0:pick(rooms);rooms[rooms.indexOf(lock)]=pick(indicesOf(places).filter(i=>!rooms.includes(i)))}
g.days.push({num:g.days.length+1,e,rooms,lock,m:{},claims:{},speech:[],sus:{},votes:[],clues:[],hits:[],dead:-1,out:-1,focus:-1,cand:[],counts:{},seen:[],proof:{}})
phase(g,'night')}
function entries(d,k){return Object.keys(d.m).map(Number).filter(i=>d.m[i].loc===k)}
function resolve(g){
let d=last(g),ids=alive(g),P=g.p,shield=ids.filter(i=>P[i].r===3).map(i=>d.m[i].target)
let killers=ids.filter(i=>fake(P[i])&&d.m[d.m[i].target]?.loc===d.m[i].loc&&!shield.includes(d.m[i].target))
let killer=pick(killers),spot=killer==null?pick(ids.map(i=>d.m[i].loc)):d.m[killer].loc
if(killer!=null){d.dead=d.m[killer].target;P[d.dead].live=false}
d.spot=spot
function count(k){d.counts[k]=entries(d,k).length;d.clues.push(places[k]+' 출입 인원 '+d.counts[k]+'명')}
count(spot);for(let k of shuffle(d.rooms.filter(x=>x!==spot)).slice(0,1+Number([1,3].includes(d.e))))count(k)
function trace(k,publicly=true){
let a=entries(d,k).filter(i=>i!==d.dead),b=shuffle(a.flatMap(i=>P[i].a)).find(v=>!publicly||alive(g).filter(i=>P[i].a.includes(v)).length>1)
if(!b)return places[k]+' · 출입 '+entries(d,k).length+'명'
if(publicly)d.seen.push([k,b])
return places[k]+' · '+b+' 목격'+(d.dead>=0?' (실종자 제외)':'')}
let line=trace(spot);if(line.includes('목격'))d.clues.push(line)
if(d.e===3){let v=trace(pick(d.rooms.filter(k=>k!==spot)));if(!d.clues.includes(v))d.clues.push(v)}
let note=pick(alive(g))
for(let i of ids){
let p=P[i],{target:k,loc,copy}=d.m[i],add=(txt,proof={})=>p.priv.push({day:d.num,txt,proof})
if(p.r===1&&k>=0){p.used=true;let a=entries(d,k);add('방송부 원본 · '+places[k]+' 출입 명단 / '+(a.map(j=>P[j].n).join(', ')||'없음'),Object.fromEntries(a.map(j=>[j,k])))}
if(p.r===4)add('선도부 · '+P[k].n+' → '+places[d.m[k].loc],{[k]:d.m[k].loc})
if(p.r===5)add('사진부 · '+trace(k,false))
if(p.r===7)d.clues.push(places[loc]+' · '+pick(P[copy].a)+' 모양의 소품 발견 (착용자 미확인)')
if(i===note&&d.e===5)add('익명 쪽지 · '+trace(pick(d.rooms),false))
let near=entries(d,loc).filter(x=>x!==i)
add(places[loc]+' · 나 외 '+near.length+'명의 발소리')
}
phase(g,'morning')}
function say(g,i,text){last(g).speech.push({i,text})}
function claim(g,i,k){
let d=last(g);(d.claims[i]??=[]).push(k);say(g,i,places[k]+'에 있었어. '+(['','출입 인원부터 맞춰 보자.','…그게 다야.','다들 어디 있었는데?','나만 거기 있었던 거 아니지?','더 말할 건 없어.','아까 한 말들 기억해 둬.'][g.mode==='solo'?i:0]))}
function expose(g,i,k){let p=g.p[i],a=p.priv[k];if(!a||a.open)return;a.open=true;let d=g.days[a.day-1];Object.assign(d.proof,a.proof);d.clues.push(p.n+' 공개 · '+a.txt);say(g,i,a.day+'일차 기록 공개 / '+a.txt)}
function issues(d,i){
let a=d.claims[i]||[],k=a.at(-1),r=[]
if(new Set(a).size>1)r.push('진술 변경')
if(k!=null&&d.proof[i]!=null&&d.proof[i]!==k)r.push('조사와 불일치')
if(k!=null&&d.counts[k]!=null&&Object.values(d.claims).filter(b=>b.at(-1)===k).length+Number(d.dead>=0&&k===d.spot)>d.counts[k])r.push('진술 인원 초과')
return r}
function rank(g,i,options){
let me=g.p[i],style=[0,1.55,1.2,.8,.55,.9,1.45][i],d=last(g)
return options.filter(j=>j!==i).map(j=>{
let p=g.p[j],score=Math.random()*(i===3?2:.8),reason='아직 말이 좀 애매해',weight=0
function plus(n,t){score+=n;if(n>weight){weight=n;reason=t}}
for(let h of g.days){
let f=h===d?1:.63,who=h.num+'일차 ',k=h.claims[j]?.at(-1),personal=me.priv.find(v=>v.day===h.num&&v.proof[j]!=null)?.proof[j],known=h.proof[j]??personal
if(h.dead>=0){
if((known??k)===h.spot)plus(f*1.7*style,who+'사건 장소에 있었다잖아')
if(known!=null&&known!==h.spot)score-=.9
if(h.seen.some(([room,v])=>room===h.spot&&p.a.includes(v)))plus(1.9*f*style,who+'목격된 차림이랑 겹쳐')}
for(let s of issues(h,j))plus((s==='진술 인원 초과'?1.6:4)*f*(i===6?2:style),who+s+' 기록이 있어')
if(known!=null&&k!=null&&k!==known)plus(5,who+'내가 본 기록이랑 말이 달라')
for(let [x,y] of Object.entries(h.sus))if(y===j&&+x!==i)plus((i===4?2.5:.72)*f*(+x===0?(issues(h,0).length?.3:2):1),g.p[x].n+'도 의심하고 있어')
for(let v of h.votes){if(h===d&&g.s==='vote'&&v===h.votes.at(-1))continue;let n=Object.values(v).filter(x=>x===j).length;if(n>1)plus(n*.32*f,who+'투표에서도 여러 표가 나왔어')}
if(h.out>=0&&h.sus[j]===h.out)score+=g.opt.show?(fake(g.p[h.out])?-1.6:1):.42
}
if(fake(me)&&fake(p)&&Object.values(d.sus).filter(x=>x===j).length<3)score-=9
let own=me.priv.find(x=>x.day===d.num&&x.txt.includes('나 외 ')),place=d.claims[j]?.at(-1)
if(own&&own.txt.includes('나 외 0명')&&own.txt.startsWith(places[place]+' ·'))plus(5,'거긴 나 혼자였어. 다른 발소리가 안 났어')
if(d.sus[j]===i)score+=i===3?2:.4
return {j,score,reason}
}).sort((a,b)=>b.score-a.score)}
function accuse(g,i,j){
let d=last(g);d.sus[i]=j
if(g.mode==='solo'&&i){
let why=rank(g,i,[j])[0].reason,n=g.p[j].n,h=g.days.find(x=>issues(x,j).includes('진술 변경')),k=d.claims[j]?.at(-1),count=d.counts[k]
let lines=['',n+' 쪽 기록부터 맞춰 보자. '+why+'.',n+'… 좀 걸리는데. '+why+'.',n+', 잠깐. '+why+'. 설명 좀 해 봐.',n+' 쪽인가…? '+why+'.',n+'한테 먼저 물어봐. '+why+'.',n+', 아까 한 말 기억나지? '+why+'.']
let text=lines[i]
if(h&&(i===6||i===1))text=n+', '+h.num+'일차에 처음엔 '+places[h.claims[j][0]]+'라고 했는데 왜 '+places[h.claims[j].at(-1)]+'로 바꿨어?'
else if(issues(d,j).includes('진술 인원 초과')&&[1,2,6].includes(i))text=places[k]+' 출입은 '+count+'명인데 말이 안 맞잖아. '+n+', 확실해?'
else if(i===4&&Object.values(d.sus).filter(x=>x===j).length>=2)text='다른 애들도 '+n+' 쪽을 보는 거지? 나도 좀 이상하긴 했어.'
else if(i===5&&fake(g.p[i])&&d.sus[i]!=null)text='내 동선은 이미 말했잖아. '+n+' 쪽은 왜 아무도 안 물어봐?'
if(d.speech.some(o=>o.i===i&&o.text===text))text=pick([n+' 얘기는 아직 안 끝났어.',n+' 쪽 기록 한 번만 더 보자.',n+', 그때 누구랑 있었는데?'])
say(g,i,text)}
else say(g,i,g.p[j].n+' 쪽이 의심돼.')}
function reply(g,j){let d=last(g),k=d.claims[j]?.at(-1);if(k==null)return
say(g,j,pick(['잠깐만. ','아니, ','다시 말할게. '])+places[k]+'에 있었어. '+(issues(d,j).length?'다른 애가 내 동선을 따라 말한 거 아냐?':pick(['옷만 보고 어떻게 확신해?','출입 기록이랑 비교해 봐.','나한테만 몰아가지 마.','발소리 들은 사람 없어?'])))}
function bot(g,i){
let p=g.p[i],d=last(g),ids=alive(g),other=ids.filter(j=>j!==i)
switch(g.s){
case 'role':return {}
case 'night':{let target=fake(p)?pick(ids.filter(j=>!fake(g.p[j]))):p.r===4?pick(other):p.r===3?pick(ids):p.r===1&&(p.used||Math.random()<.25)?-1:pick(d.rooms)
return {loc:pick(d.rooms),target,copy:pick(other)}}
case 'report':return {}
case 'alibi':{let k=d.m[i].loc
if(fake(p)&&(d.dead>=0&&k===d.spot||Math.random()<.33))k=pick(d.rooms.filter(x=>x!==k&&d.counts[x]!==0))??k
return {loc:k,share:p.priv.findIndex(a=>!a.open&&Object.keys(a.proof).length&&a.day===d.num)}}
case 'suspect':case 'vote':return {target:rank(g,i,g.s==='vote'?d.cand:ids)[0]?.j??-1}
}}
const secret=['role','night','report','alibi','suspect','vote']
function pending(g){return alive(g).filter(i=>!g.done.includes(i))}
function submit(g,i,a){
if(!secret.includes(g.s)||!pending(g).includes(i))throw Error('이미 처리된 차례입니다.')
let d=last(g),p=g.p[i],k=a.target,ids=alive(g),valid=ids.includes(k)&&k!==i
if(g.s==='night'){
if(!d.rooms.includes(a.loc)||fake(p)&&(!valid||fake(g.p[k]))||p.r===7&&(!ids.includes(a.copy)||a.copy===i)||p.r===1&&k!==-1&&(p.used||!d.rooms.includes(k))||p.r===3&&!ids.includes(k)||p.r===4&&!valid||p.r===5&&!d.rooms.includes(k))throw Error('대상을 다시 선택하세요.')
d.m[i]={loc:a.loc,target:k,copy:a.copy}}
if(g.s==='alibi'){if(!d.rooms.includes(a.loc))throw Error('장소를 선택하세요.');claim(g,i,a.loc);if(Number.isInteger(a.share)&&a.share>=0)expose(g,i,a.share)}
if(g.s==='suspect'){if(!valid)throw Error('지목 대상을 선택하세요.');accuse(g,i,k)}
if(g.s==='vote'){if(!valid||!d.cand.includes(k))throw Error('투표 대상을 선택하세요.');d.votes.at(-1)[i]=k}
g.done.push(i)
if(!pending(g).length)advance(g)}
function decide(g,after){
let ids=alive(g),f=ids.filter(i=>fake(g.p[i])).length
g.end=!f?ids.length===5?4:g.tapes>=2?3:0:f*2>=ids.length?1:after&&g.days.length===5?2:-1
if(g.end>=0)phase(g,'end')
return g.end>=0}
function leaders(v){let m={};for(let j of Object.values(v))m[j]=(m[j]||0)+1;return Object.keys(m).map(Number).filter(j=>m[j]===Math.max(...Object.values(m)))}
function vote(g,c){let d=last(g);d.cand=c;d.votes.push({});phase(g,'vote')}
function advance(g){
let d=last(g)
switch(g.s){
case 'role':phase(g,'story');break
case 'story':night(g);break
case 'night':resolve(g);break
case 'morning':if(!decide(g,false))phase(g,'report');break
case 'report':phase(g,'alibi');break
case 'alibi':phase(g,'talk',d.e===2?65:90);break
case 'talk':phase(g,'suspect');break
case 'suspect':d.focus=pick(leaders(d.sus));phase(g,'defense',20);if(g.mode==='solo'&&d.focus)reply(g,d.focus);break
case 'defense':vote(g,alive(g));break
case 'vote':{let a=leaders(d.votes.at(-1));d.tie=a.length>1&&d.votes.length===1
if(a.length===1){d.out=a[0];g.p[d.out].live=false}phase(g,'result');break}
case 'result':if(d.tie)vote(g,leaders(d.votes[0]));else if(!decide(g,true))night(g);break
}}
function auto(g){while(g.mode==='solo'&&secret.includes(g.s)){let a=pending(g).filter(i=>i);if(!a.length)return;let i=pick(a);submit(g,i,bot(g,i))}}
function discuss(g,i,a){
let d=last(g),j=a.target;if(!alive(g).includes(i)||!['talk','defense'].includes(g.s)||g.s==='defense'&&d.focus!==i)return
if(a.kind==='claim'&&d.rooms.includes(a.loc))claim(g,i,a.loc)
else if(a.kind==='share'&&Number.isInteger(a.share)&&a.share>=0)expose(g,i,a.share)
else if(j!==i&&alive(g).includes(j)){
let n=g.p[j].n
if(a.kind==='ask'){say(g,i,n+', 어제 어디 있었다고?');if(g.mode==='solo')reply(g,j)}
if(a.kind==='sus')accuse(g,i,j)
if(a.kind==='agree'){say(g,i,n+' 말에 동의해.');if(d.sus[j]!=null&&d.sus[j]!==i)d.sus[i]=d.sus[j]}
if(a.kind==='deny'){say(g,i,n+', 그건 추측이잖아. 출입 기록부터 다시 보자.');d.sus[i]=j;if(g.mode==='solo')reply(g,j)}
}}

if(typeof module!=='undefined'&&module.exports)module.exports={create,submit,advance,discuss,secret,fake,last,alive,pending,bot,entries,decide,phase,resolve,rank,issues}


