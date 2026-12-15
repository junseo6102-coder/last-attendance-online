'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Engine = require('./engine.cjs');
const ROOT = path.join(__dirname, 'public');
const rooms = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const now = () => Date.now();
function code(){ let s; do { s=''; for(let i=0;i<6;i++) s+=CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]; } while(rooms.has(s)); return s; }
function json(res,status,obj){ const body=JSON.stringify(obj); res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});res.end(body); }
function fail(res,msg,status=400){ return json(res,status,{error:msg}); }
function cleanName(v){ return String(v||'').trim().slice(0,10); }
function safeGame(g,viewer){
  const out=structuredClone(g);
  for(const p of out.p){ if(p.i!==viewer){p.priv=[];p.book={};p.used=false;if(g.s!=='end' && (p.live||!g.opt.show))p.r=-1;} }
  for(const d of out.days){ if(g.s==='end') continue; d.m=(g.s==='alibi' && d===out.days[out.days.length-1] ? (d.m[viewer] ? {[viewer]:d.m[viewer]} : {}) : {}); }
  return out;
}
function snapshot(r,i,extra={}){const base={version:r.version,chat:r.chat.slice(-80),time:r.g?.time||0,...extra};if(!r.g){base.room=r.players.map(p=>p.name);return base;}base.g=safeGame(r.g,i);return base;}
function touch(r){r.version++;r.updated=now();}
function roomFor(b){const r=rooms.get(String(b.code||'').toUpperCase());if(!r)throw Error('방을 찾을 수 없습니다. 방 코드를 확인하세요.');const i=Number(b.i);if(!Number.isInteger(i)||!r.players[i]||r.players[i].token!==b.token)throw Error('접속 정보가 올바르지 않습니다. 방을 다시 입장하세요.');return [r,i];}
function tick(){const t=now();for(const [c,r] of rooms){if(t-r.updated>3*60*60*1000){rooms.delete(c);continue;}if(r.g&&['talk','defense'].includes(r.g.s)&&r.g.time>0&&t-r.lastTick>=1000){const n=Math.floor((t-r.lastTick)/1000);r.lastTick+=n*1000;r.g.time=Math.max(0,r.g.time-n);if(r.g.time===0){try{Engine.advance(r.g);}catch(e){console.error('timer advance',e);}touch(r);}}else r.lastTick=t;}}
setInterval(tick,250).unref();
function api(b,res){const type=String(b.type||'');try{
 if(type==='host'){const name=cleanName(b.n);if(!name||name==='윤해온')return fail(res,'사용할 수 없는 이름입니다.');const c=code(),token=crypto.randomUUID(),o=b.opt||{};const r={code:c,players:[{name,token}],opt:{size:[3,4,5].includes(+o.size)?+o.size:3,show:o.show!==false,ext:Array.isArray(o.ext)?o.ext.filter(x=>[3,4,5,6,7].includes(+x)).map(Number):[]},g:null,chat:[],version:1,updated:now(),lastTick:now()};rooms.set(c,r);return json(res,200,{code:c,token,i:0});}
 if(type==='join'){const c=String(b.code||'').toUpperCase(),r=rooms.get(c),name=cleanName(b.n);if(!r)return fail(res,'방을 찾을 수 없습니다.');if(!name||name==='윤해온')return fail(res,'사용할 수 없는 이름입니다.');if(r.g)return fail(res,'이미 게임이 시작된 방입니다.');if(r.players.length>=7)return fail(res,'방이 가득 찼습니다.');if(r.players.some(p=>p.name===name))return fail(res,'이미 사용 중인 이름입니다.');const i=r.players.length,token=crypto.randomUUID();r.players.push({name,token});touch(r);return json(res,200,{code:c,token,i});}
 const [r,i]=roomFor(b);
 if(type==='poll'){r.updated=now();if(!r.g)return json(res,200,snapshot(r,i));if(Number(b.version)===r.version)return json(res,200,{version:r.version,time:r.g.time});return json(res,200,snapshot(r,i));}
 if(type==='launch'){if(i!==0)return fail(res,'방장만 시작할 수 있습니다.',403);if(r.players.length!==7)return fail(res,'7명이 모두 입장해야 시작할 수 있습니다.');if(r.g)return json(res,200,snapshot(r,i));r.g=Engine.create('net',r.players.map(p=>p.name),r.opt,-1);r.chat=[];r.lastTick=now();touch(r);return json(res,200,snapshot(r,i));}
 if(!r.g)return fail(res,'아직 방장이 게임을 시작하지 않았습니다.');if(Number.isFinite(+b.seq)&&+b.seq!==r.g.seq)return fail(res,'게임 화면이 갱신되었습니다. 잠시 후 다시 시도하세요.');
 if(type==='chat'){const t=String(b.a?.t||'').trim().slice(0,240),ch=String(b.a?.ch||'교실');if(!t)return fail(res,'메시지를 입력하세요.');const p=r.g.p[i];if(!p.live)return fail(res,'관전자는 채팅할 수 없습니다.');const allowed=Engine.fake(p)?['교실','가짜 전용']:['교실'];if(!allowed.includes(ch))return fail(res,'채팅 채널을 사용할 수 없습니다.');r.chat.push({i,ch,t});if(r.chat.length>100)r.chat.shift();touch(r);return json(res,200,snapshot(r,i,{chatOnly:true}));}
 if(type==='submit')Engine.submit(r.g,i,b.a||{});
 else if(type==='next'){if(Engine.secret.includes(r.g.s))return fail(res,'모든 참가자의 비공개 선택이 끝나야 합니다.');Engine.advance(r.g);}
 else if(type==='speak')Engine.discuss(r.g,i,b.a||{});
 else if(type==='tape'){if(r.g.s!=='morning')return fail(res,'지금은 녹음을 복원할 수 없습니다.');const d=Engine.last(r.g);if(!d.restored){d.restored=true;r.g.tapes++;}}
 else if(type==='extend'){if(!['talk','defense'].includes(r.g.s))return fail(res,'지금은 시간을 연장할 수 없습니다.');if(i!==0)return fail(res,'방장만 시간을 연장할 수 있습니다.',403);r.g.time=Math.min(180,r.g.time+30);}
 else return fail(res,'지원하지 않는 요청입니다.');
 touch(r);return json(res,200,snapshot(r,i));
 }catch(e){return fail(res,e.message||'요청을 처리하지 못했습니다.');}}
const server=http.createServer((req,res)=>{
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();}
 const url=new URL(req.url,'http://localhost');
 if(req.method==='GET'&&url.pathname==='/health')return json(res,200,{ok:true,rooms:rooms.size});
 if(req.method==='POST'&&url.pathname==='/play'){let data='';req.on('data',c=>{data+=c;if(data.length>32768){fail(res,'요청이 너무 큽니다.',413);req.destroy();}});req.on('end',()=>{try{api(JSON.parse(data||'{}'),res);}catch{fail(res,'요청 형식이 올바르지 않습니다.');}});return;}
 if(req.method==='GET'){let pathname=decodeURIComponent(url.pathname);if(pathname==='/'||pathname.startsWith('/?'))pathname='/index.html';const file=path.resolve(ROOT,'.'+pathname);if(!file.startsWith(ROOT+path.sep)&&file!==path.join(ROOT,'index.html'))return fail(res,'Not found',404);fs.readFile(file,(err,buf)=>{if(err)return fail(res,'Not found',404);const ext=path.extname(file);const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':ext==='.html'?'no-cache':'public, max-age=3600'});res.end(buf);});return;}
 fail(res,'Not found',404);
});
const port=process.env.PORT||3000;server.listen(port,'0.0.0.0',()=>console.log(`Last Attendance listening on ${port}`));
