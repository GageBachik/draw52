'use strict';
const $ = (selector, node = document) => node.querySelector(selector);
const $$ = (selector, node = document) => Array.from(node.querySelectorAll(selector));
const suits = { S: 'Spades', H: 'Hearts', C: 'Clubs', D: 'Diamonds' };
const names = ['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Jack','Queen','King'];
const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const cards = Object.keys(suits).flatMap(s => ranks.map(r => r+s));
const codeSuit = code => code.slice(-1);
const rank = code => code.slice(0,-1);
const workingName = code => names[ranks.indexOf(rank(code))]+' '+suits[codeSuit(code)];
const color = code => 'HD'.includes(codeSuit(code)) ? 'red' : '';
const fmt = n => String(n).padStart(2,'0');
const book = new Map();
let filter = 'all';
const panel = $('#card-panel'), movie = $('#movie');
const el = (tag, cls='', value='') => {
  const n = document.createElement(tag);
  n.className = cls; n.textContent = value; return n;
};
function link(url, cls, text) {
  const a=el('a',cls,text); a.href=url; return a;
}
function safeUrl(s) {
  try { const u=new URL(s); return ['https:','http:'].includes(u.protocol) ? u.href : ''; }
  catch { return ''; }
}
function face(code) {
  const elem=el('div','face '+color(code));
  const sym = '<use href="#s'+codeSuit(code)+'"/>';
  const pip = rank(code)+'<svg>'+sym+'</svg>';
  elem.setAttribute('aria-hidden','true');
  elem.innerHTML = '<span class="pip">'+pip+'</span><svg class="center">'+sym+'</svg><span class="pip end">'+pip+'</span>';
  return elem;
}
function displayStatus(item) {return !item ? 'In the deck' : item.status==='launched' ? 'Launched' : 'Building';}
function renderGrid() {
  const grid=$('#grid');
  grid.replaceChildren();
  for (const code of cards) {
    const s=codeSuit(code);
    if (filter!=='all' && s!==filter) continue;
    const item=book.get(code);
    const b=el('button','slot '+color(code)+' '+(item?.status || ''));
    b.innerHTML='<b>'+rank(code)+'</b><svg aria-hidden="true"><use href="#s'+s+'"/></svg>';
    b.setAttribute('aria-label',workingName(code)+' · '+displayStatus(item));
    b.onclick=()=>showCard(code,false);
    grid.append(b);
  }
}
function thumb(item) {
  const container=el('div','cover');
  container.append(face(item.card));
  if (safeUrl(item.cover)) {
    const img=el('img'); img.alt=''; img.loading='lazy'; img.referrerPolicy='no-referrer';
    img.onerror=()=>img.remove(); img.src=safeUrl(item.cover); container.append(img);
  }
  return container;
}
const projectLink = item => '?project='+item.card;
function indexProjects() {
  const items=Array.from(book.values()).sort((a,b)=>b.week-a.week);
  const portfolio = $('#portfolio');
  portfolio.replaceChildren();
  $('#prelaunch').hidden=items.length>0;
  $('#count').textContent = fmt(items.filter(item=>item.status==='launched').length)+' / 52';
  $('.track').replaceChildren(...Array.from({length:52},(_,i)=>{
    const record=items.find(item=>item.week===i+1);
    return el('i',!record?'':record.status==='launched'?'shipped':'building');
  }));
  for(const item of items) {
    const row=link(projectLink(item),'project-row','');
    const copy=el('div');
    copy.append(el('span','label','Week '+fmt(item.week)+' · '+workingName(item.card)+' · '+displayStatus(item)),
      el('h3','',item.title||workingName(item.card)),el('p','',item.summary),
      el('span','uline',item.story?'Read the story':'View project'));
    row.append(copy,thumb(item)); portfolio.append(row);
  }
  renderGrid();
}
function inline(text,node) {
  const pat=/\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let i=0;
  for (const match of text.matchAll(pat)) {
    node.append(text.slice(i,match.index));
    node.append(match[1] ? el('strong','',match[1]) : safeUrl(match[3]) ? link(safeUrl(match[3]),'',match[2]) : match[2]);
    i=match.index+match[0].length;
  }
  node.append(text.slice(i));
}
function copyBlocks(content) {
  const body=el('div','prose');
  let group=null,para=null;
  for (const raw of content.split(/\r?\n/)) {
    const line=raw.trim();
    if (!line) {group=null; para=null; continue;}
    if (line.startsWith('- ')) {
      para=null;
      if (!group) {group=el('ul'); body.append(group);}
      const li=el('li'); inline(line.slice(2),li); group.append(li);
    } else if (line.startsWith('## ')) {
      group=null; para=null; body.append(el('h2','',line.slice(3)));
    } else {
      group=null;
      if (!para) {para=el('p'); body.append(para);} else para.append(' ');
      inline(line,para);
    }
  }
  return body;
}
function renderStory(code) {
  const story=$('#story'), item=book.get(code);
  story.hidden=false; $('#main').hidden=true;
  const back=link('./#projects','uline','All projects');
  story.replaceChildren(back);
  for (const a of $$('nav a, .skip')) a.setAttribute('href','./'+a.hash);
  if(!item) {
    story.append(el('p','meta','Draw 52'),el('h1','','Still in the deck.'),el('p','summary','This project hasn’t been published yet.'));
    return;
  }
  const title=item.title||workingName(item.card);
  document.title=title+' — Draw 52';
  const when=item.date ? ' · '+new Date(item.date+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}) : '';
  story.append(el('p','meta','Week '+fmt(item.week)+' · '+workingName(code)+' · '+displayStatus(item)+when),
    el('h1','',title),el('p','summary',item.summary));
  if(safeUrl(item.url)) story.append(link(safeUrl(item.url),'action','Visit project'));
  story.append(thumb(item),copyBlocks(item.story));
}
function showCard(code,isSample) {
  const item=book.get(code);
  $('.draw-art').replaceChildren(face(code));
  const body=$('.card-copy');
  body.replaceChildren(
    el('span','label',isSample?'Your draw · '+pile.length+' left':item?'Week '+fmt(item.week)+' · '+displayStatus(item):'In the deck'),
    el('h3','',workingName(code)));
  if(isSample) {
    body.append(el('p','','That’s your working name. You choose what to build. This draw is just for you and won’t change the official deck.'));
    const again=el('button','action',pile.length?'Draw again':'Shuffle and draw');
    again.onclick=draw;
    body.append(again);
    if (panel.open) again.focus({preventScroll:true});
  } else if (item) {
    body.append(el('p','',item.summary||'This project is in progress.'),link(projectLink(item),'uline',item.title?'View '+item.title:'View project'));
  } else {
    body.append(el('p','','This card hasn’t been drawn for a project yet. When it is, its launch and story will appear here.'));
  }
  if(!panel.open) panel.showModal();
}
let pile=[];
function draw() {
  if (!pile.length) pile=cards.slice();
  const i=Math.floor(Math.random()*pile.length);
  showCard(pile.splice(i,1)[0],true);
}
function menu(open) {
  $('.menu').setAttribute('aria-expanded',String(open)); $('#nav').classList.toggle('open',open);
}
$('.menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{ if(!e.target.closest('.menu')) menu(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') menu(false); });
for(const node of $$('[data-draw]')) node.onclick=draw;
for(const node of $$('[data-reel]')) node.onclick=()=>{
  movie.showModal(); const vid=$('video'); vid.currentTime=0; vid.play().catch(()=>{});
};
movie.onclose=()=>$('video').pause();
for(const dialog of [movie,panel]) {
  $('[data-close]',dialog).onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
  };
}
for(const b of $$('[data-suit]')) b.onclick=()=>{
  filter=b.dataset.suit;
  for (const x of $$('[data-suit]')) x.setAttribute('aria-pressed',String(b===x));
  renderGrid();
};
function addRecords(rows) {
  const weeks=new Set();
  for (const obj of rows) {
    if (!obj || !cards.includes(obj.card) || book.has(obj.card) || weeks.has(obj.week) || !Number.isInteger(obj.week) || obj.week<1 || obj.week>52 || !['launched','building'].includes(obj.status)) continue;
    const item={card:obj.card,week:obj.week,status:obj.status};
    for(const key of ['title','date','summary','story','url','cover']) item[key]=typeof obj[key]==='string' ? obj[key].trim() : '';
    if(item.date && !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) item.date='';
    weeks.add(item.week); book.set(item.card,item);
  }
}
async function readJSON(url) {
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),4200);
  try {
    const res=await fetch(url,{cache:'no-cache',signal:abort.signal,referrerPolicy:'no-referrer'});
    if(!res.ok) throw Error('Content unavailable');
    const value=await res.json();
    if(!Array.isArray(value)) throw Error('Invalid list');
    return value;
  } finally {clearTimeout(timer);}
}
async function start() {
  const chosen=new URLSearchParams(location.search).get('project')?.toUpperCase();
  if(chosen){$('#main').hidden=true; $('#story').hidden=false;$('#story').append(el('p','meta','Opening project…'));}
  // Keep the previous visit's archive visible while checking for a new launch.
  const remote='https://raw.githubusercontent.com/GageBachik/draw52/main/projects.json';
  const key='draw52-public-v1';
  let previous;
  try { previous=JSON.parse(localStorage.getItem(key)); } catch {}
  if (Array.isArray(previous)) {
    addRecords(previous);
    indexProjects();
  } else {
    $('#prelaunch').hidden=true;
    $('#portfolio').append(el('p','label','Opening the deck…'));
    $('#count').textContent='— / 52';
    renderGrid();
  }
  let records;
  try {
    records=await readJSON(remote);
    try {localStorage.setItem(key,JSON.stringify(records));} catch {}
  } catch {
    records=previous;
    if (!Array.isArray(records)) records=await readJSON('projects.json').catch(()=>[]);
  }
  book.clear();
  addRecords(records);
  if(!Array.isArray(previous) || JSON.stringify(previous)!==JSON.stringify(records)) indexProjects();
  if(chosen) renderStory(chosen);
}
start();
