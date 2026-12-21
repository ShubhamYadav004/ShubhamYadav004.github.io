'use strict';
const getPref=k=>{try{return localStorage.getItem('sy-'+k)}catch{return null}};
const pref=(k,v)=>{try{localStorage.setItem('sy-'+k,v)}catch{}};
const options=$('#options'), appearance=$('#appearance'), chat=$('#chat');
function showOptions(show){
  options.hidden=!show;appearance.setAttribute('aria-expanded',show);
  if(show){showChat(false);closeMenu()}
}
appearance.onclick=()=>showOptions(options.hidden);
$('#preferences').onclick=()=>{showOptions(true);$('#pref-close').focus({preventScroll:true})};
$('#pref-close').onclick=()=>{showOptions(false);appearance.focus()};
document.addEventListener('click',e=>{
  if(!e.target.closest('#options,#appearance,#preferences'))showOptions(false);
  if(!e.composedPath().some(el=>el===chat||el===$('#chat-open'))&&!chat.hidden)showChat(false);
});
function setMode(mode){
  root.classList.toggle('light',mode==='light');root.classList.toggle('dark',mode==='dark');
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  appearance.innerHTML=icon(mode==='dark'?'sun':'moon');
  $('meta[name=theme-color]').content=mode==='dark'?'#09090a':'#ffffff';
  pref('mode',mode);
}
function setAccent(name){
  root.dataset.accent=name;pref('accent',name);
  $$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===name));
}
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$('[data-color]').forEach(b=>b.onclick=()=>setAccent(b.dataset.color));
setMode(root.classList.contains('light')?'light':'dark');setAccent(root.dataset.accent||'maroon');
function setPicture(picture){
  root.dataset.visual=picture;
  pref('visual',picture);
  $$('[data-picture]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.picture===picture));
  window.dispatchEvent(new Event('motionchange'));
}
$$('[data-picture]').forEach(b=>b.onclick=()=>setPicture(b.dataset.picture));
setPicture(root.dataset.visual||'portrait');
const portraitPhoto=$('.portrait img');
function useFallback(){setPicture('loop');$('[data-picture="portrait"]').disabled=true}
portraitPhoto.addEventListener('error',useFallback);
if(portraitPhoto.complete&&!portraitPhoto.naturalWidth)useFallback();
const roles=['QA Automation Engineer','Framework Architect','Test Strategist','Lead Testing Engineer','SDET & CI/CD Engineer'];
let typingTimer,tiltTime=0;
function effects(){
  const active=motion()&&$('#extra').checked;
  root.classList.toggle('extra',active);clearTimeout(typingTimer);
  const role=$('#role');role.textContent=roles[0];
  $('#extra').disabled=!motion();
  if(!active)return;
  let ri=0;
  function next(){
    ri=(ri+1)%roles.length;let pos=1;
    function write(){
      role.textContent=roles[ri].slice(0,pos++);
      typingTimer=pos>roles[ri].length?setTimeout(next,3200):setTimeout(write,60);
    }write()
  }
  let scramble=0;
  function reveal(){
    role.textContent=roles[0].split('').map((c,i)=>i<scramble||c===' '?c:'ABC013%*#'[Math.floor(Math.random()*9)]).join('');
    typingTimer=++scramble<=roles[0].length?setTimeout(reveal,36):setTimeout(next,3000)
  }reveal();
  const skills=domains.flatMap(d=>d.tools).join('     ·     ')+'     ·     ';
  $$('#ticker span').length||[0,1].forEach(()=>{const el=document.createElement('span');el.textContent=skills;$('#ticker').append(el)});
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(on){
  root.classList.toggle('still',!on);root.classList.toggle('allow',on);
  $('#motion').checked=on;effects();window.dispatchEvent(new Event('motionchange'));
}
$('#extra').checked=getPref('extra')==='on';
setMotion(motion());reduced.addEventListener('change',()=>setMotion(!reduced.matches&&getPref('motion')!=='off'));
$('#motion').onchange=e=>{const on=e.target.checked;pref('motion',on?'on':'off');setMotion(on)};
$('#extra').onchange=e=>{pref('extra',e.target.checked?'on':'off');effects()};
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!root.classList.contains('extra')||performance.now()-tiltTime<32)return;
  tiltTime=performance.now();
  const p=document.createElement('span');p.className='trail';p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';document.body.append(p);
  p.animate([{opacity:.6},{opacity:0,transform:'scale(.2)'}],{duration:285}).onfinish=()=>p.remove()
});
$$('.job-row,.tab-list button,.actions .button').forEach(el=>{
  el.onpointermove=e=>{
    if(e.pointerType!=='mouse'||!root.classList.contains('extra'))return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.transform='perspective(600px) rotateY('+x*8+'deg) rotateX('+(-y*8)+'deg) translate('+x*6+'px,'+y*6+'px)'
  };el.onpointerleave=()=>el.style.removeProperty('transform');
});
let soundCtx;
$('#sound').onchange=async e=>{
  const sw=e.target;
  try{
    if(sw.checked){
      soundCtx=new AudioContext();const volume=soundCtx.createGain();
      volume.connect(soundCtx.destination);volume.gain.value=0;
      [110,164.81,220.32,329.63].forEach(f=>{const o=soundCtx.createOscillator();o.frequency.value=f;o.connect(volume);o.start()});
      volume.gain.linearRampToValueAtTime(.016,soundCtx.currentTime+.9);await soundCtx.resume();
    }else{await soundCtx?.close();soundCtx=null}
  }catch{sw.checked=false;sw.closest('label').firstChild.nodeValue='Audio unavailable'}
};
document.addEventListener('visibilitychange',()=>{if(soundCtx)document.hidden?soundCtx.suspend():soundCtx.resume()});

// Keep floating controls clear of text and form fields at narrow widths.
const compact=matchMedia('(max-width:950px)');
const chatButton=$('#chat-open'), terminalButton=$('.utilities [data-modal="shell"]'),jump=$('#jump');
function placeButtons(){
  closeMenu();
  if(compact.matches){
    appearance.before(chatButton);
    terminalButton.innerHTML=icon('code')+' Terminal';
    terminalButton.classList.remove('ico');
    $('#menu').append(terminalButton,jump);
  }else{
    chat.before(chatButton,jump);appearance.before(terminalButton);
    terminalButton.innerHTML=icon('code');terminalButton.classList.add('ico');
  }
}
placeButtons();compact.addEventListener('change',placeButtons);
function showChat(show){
  chat.hidden=!show;$('#chat-open').setAttribute('aria-expanded',show);
  $('#chat-open use').setAttribute('href', show?'#i-close':'#i-chat');onScroll();
  if(show){closeMenu();showOptions(false);$('#chat-form input').focus({preventScroll:true})}
}
function openModal(id){
  showOptions(false);showChat(false);closeMenu();
  const dlg=$('#'+id);
  if(!dlg.open)dlg.showModal();
  if(id==='shell')$('#cli').focus();
}
$$('[data-modal]').forEach(b=>b.onclick=()=>openModal(b.dataset.modal));
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()});
});
document.addEventListener('keydown',e=>{
  if($('dialog[open]'))return;
  if(e.key==='Escape'){
    if(!options.hidden){showOptions(false);appearance.focus()}
    if(!chat.hidden){showChat(false);$('#chat-open').focus()}
    closeMenu()
  }
  if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,[contenteditable]')){e.preventDefault();openModal('shell')}
});
const summary='Shubham Yadav is Lead Testing Engineer at UST in Pune. He has 5+ years of QA experience at UST, Infosys, and Capgemini, and a B.Tech in Computer Science from AKTU (2020).';
const career=jobs.map(d=>d.role+' at '+d.name+' · '+d.dates).join('\n');
const stack=domains.map(d=>d.name+' — '+d.tools.join(', ')).join('\n');
const certs='Advance Automation Engineer and API Automation Tester, both internal Capgemini certifications.';
const hire='Open to senior QA, automation lead, SDET, test architect, and consulting opportunities. Email '+email+'.';
const contact=[email,phone,linkedin,github].join('\n');
const stats='5+ years · 3 employers · 1,200+ test cases · 2 certifications\n60% faster setup · 15+ browsers · Release validation under two hours, down from eight.';
const focusTech={
  selenium:'Selenium WebDriver · 96% · Page objects, Selenium Grid, shadow DOM, and parallel runs.',
  java:'Java · 94% · Object-oriented design, Maven, lambdas, and streams.',
  cucumber:'Cucumber BDD · 90% · Gherkin, step definitions, hooks, and parallel runners.',
  testng:'TestNG · 92% · Parallel execution, data providers, listeners, and retries.',
  jenkins:'Jenkins · 88% · Declarative pipelines, nightly regression, and Allure reports.',
  appium:'Appium · 78% · Android, iOS, hybrid, native, and web views.',
  restassured:'REST Assured · 92% · OAuth 2.0, JSON and XML paths, schema validation.',
  postman:'Postman · 90% · Collections, Newman, pre-request scripts, and CI.',
  docker:'Docker · 68% · Containerized Selenium Grid and multi-node Docker Compose.',
  browserstack:'BrowserStack · 84% · Real devices, parallel runs, App Automate, and network logs.',
  sql:'SQL · 80% · JDBC, joins, stored procedures, and backend validation.',
  playwright:'Playwright · TypeScript migration from Java and Selenium. Execution time fell from 45 to 15 minutes.'
};
const jobSummary=d=>d.role+' at '+d.name+' · '+d.dates+'\n'+d.work.join(' ');
function answer(q){
  let text=q.toLowerCase().replace('rest assured','restassured');
  if(/certif|certs/.test(text))return certs;
  if(/test lab|playground|architecture|ai testing/.test(text))return "Open Test lab in the menu to run five sample browser checks, explore the Playwright pipeline or edit a sample API response.";
  if(/recruiter mode/.test(text))return "Select Recruiter mode beside Pune, India on the home screen for a short profile with résumé and contact links.";
  if(/hir|recruit|open to|availab|opportunit|looking/.test(text))return hire;
  if(/contact|email|phone|linkedin|reach/.test(text))return contact;
  if(/educat|degree|college|location|where|based/.test(text))return 'Shubham is based in Pune, Maharashtra, India. He received a B.Tech in Computer Science from AKTU in 2020.';
  if(/project|github|repo/.test(text))return projects.map(p=>p.title+'\n'+github+'/'+p.repo).join('\n\n');
  for(const j of jobs)if(text.split(/[^a-z]+/).includes(j.name.split(' ')[0].toLowerCase()))return jobSummary(j);
  for(const key of Object.keys(focusTech))if(text.includes(key))return focusTech[key];
  if(/career|experience|work history|employ/.test(text))return career;
  if(/stats|impact|numbers|achiev/.test(text))return stats;
  let domain=[/\bui\b|web|browser/,/\bapi|postman/,/ci.?cd|pipeline|devops/,/mobile|database|android/].findIndex(regex=>regex.test(text));
  if(domain>=0)return domains[domain].tools.join(', ')+'. '+domains[domain].work.join(' ');
  if(/skill|tool|tech|stack|automation|framework/.test(text))return stack;
  if(/shubham|about|who|role|job|resume/.test(text))return summary;
  if(/^(hi|hello|hey)\b/.test(text))return 'Hello! What would you like to know about Shubham?';
  return 'I can answer questions about Shubham’s work. Try “What did he build at UST?” or choose a topic below.';
}
function message(t,mine=false){
  const box=$('#messages'),p=document.createElement('p');p.className=mine?'mine':'reply';p.textContent=t;p.title=new Date().toLocaleTimeString();
  if(!mine){
    const destinations=new Map([[email,['mailto:'+email,email]],[phone,['tel:+918173859934',phone]],[linkedin,[linkedin,'LinkedIn']],[github,[github,'GitHub']]]);
    projects.forEach(d=>{const url=github+'/'+d.repo;destinations.set(url,[url,'View repository'])});
    p.replaceChildren();
    t.split('\n').forEach((line,i)=>{
      if(i)p.append(document.createTextNode('\n'));
      if(!destinations.has(line)){p.append(document.createTextNode(line));return}
      const [url,text]=destinations.get(line),a=document.createElement('a');
      a.textContent=text;a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener'}p.append(a);
    });
  }
  box.append(p);
  if(mine)box.scrollTop=box.scrollHeight;
  else box.scrollTop=Math.min(box.scrollHeight-box.clientHeight,p.offsetTop-box.offsetTop);
}
function ask(q){if(!q.trim())return;message(q,true);message(answer(q))}
message('I can help you explore Shubham’s projects, skills, and experience. What would you like to know?');
for(const name of ['Skills','Experience','Projects','Certifications','Contact','Hiring']){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>ask(name);$('#topics').append(b)
}
$('#chat-open').onclick=()=>showChat(chat.hidden);
$('#chat-close').onclick=()=>{showChat(false);$('#chat-open').focus()};
$('#chat-form').onsubmit=e=>{e.preventDefault();const input=$('#chat-form input');ask(input.value.trim());input.value='';input.focus()};

// Local command interpreter. All output, including echoed input, is plain text.
const shell=$('#shell'),cli=$('#cli'),out=$('#output'),historyList=[];
let cursor=-1;
const commands=Object.create(null);
const register=(names,fn)=>names.split(' ').forEach(k=>commands[k]=fn);
function go(to){
  shell.close();
  if(to==='github-section')$('#github-section').open=true;
  const id=to==='radar'?'skills':to;location.hash=id;$('#'+id).scrollIntoView({block:'start'});
  return 'Opened '+to;
}
for(const [names,to] of Object.entries({'home top':'hero',about:'about','skill skills':'skills',radar:'radar','experience career history timeline exp':'experience','project projects':'projects','github repos':'github-section','contact hire':'contact'}))register(names,()=>go(to));
register('help h ?',()=>[
  'Navigation  home, about, skills, radar, projects, github, experience, contact, hire',
  'New views   lab, architecture, ai, impact, recruiter',
  'Profile     whoami, stack, resume, certs, stats, status, ust, infosys, capgemini',
  'Tools       '+Object.keys(focusTech).join(', '),
  'Contact     email, phone, linkedin, open, salary, notice',
  'Display     theme maroon, red, orange, teal, dark or light',
  'Shell       ls, cat README.md, pwd, uname, uptime, ps, date, grep, echo, man, git log, git status, mvn test',
  'Extras      joke, coffee, matrix, vim, sudo, ping',
  'Controls    clear, exit, Tab to complete, up/down for history'
].join('\n\n'));
register('whoami who bio info me',()=>summary+'\n'+email+'\n'+github);
register('stack tech tools',()=>stack+'\nReporting — Allure, Extent Reports, Log4j2\nData — JSON, XML, Apache POI, SQL');
register('resume cv summary',()=>career+'\n'+stats);
register('certs cert certifications',()=>certs);
register('stats numbers achievements',()=>stats);
register('status open available',()=>hire);
register('email',()=>email);register('phone',()=>phone);register('linkedin',()=>linkedin);
register('salary notice',()=> 'Please contact Shubham directly at '+email+'.');
register('ust',()=>jobSummary(jobs[0]));register('infosys',()=>jobSummary(jobs[1]));register('capgemini cap',()=>jobSummary(jobs[2]));
Object.entries(focusTech).forEach(([name,info])=>register(name,()=>info));
register('theme color livery',arg=>{
  const match={maroon:'maroon',fer:'red',ferrari:'red',red:'red',orange:'orange',mcl:'orange',mclaren:'orange',papaya:'orange',teal:'teal',mer:'teal',mercedes:'teal',green:'teal',petronas:'teal'};
  if(['light','dark'].includes(arg))setMode(arg);
  else if(Object.hasOwn(match,arg))setAccent(match[arg]);else return 'Choose maroon, red, teal, orange, dark, or light.';
  return 'Theme updated.';
});
register('ls',()=> 'about/  skills/  projects/  lab/  experience/  contact/  resume.pdf  README.md');
register('cat',arg=>arg.toLowerCase()==='readme.md'?summary:arg==='resume.pdf'?career:'Try cat README.md');
register('pwd',()=>'/home/shubham/portfolio');
register('uname',()=>'Shubham Yadav · Portfolio shell');
register('uptime',()=>'5+ years in quality engineering');
register('ps',()=>'Active · Lead Testing Engineer at UST\nOpen · New opportunities');
register('date',()=>new Date().toLocaleString());
register('echo',arg=>arg);
register('grep',arg=>arg?[...stack.split('\n'),...career.split('\n'),...projects.map(p=>p.title)].filter(t=>t.toLowerCase().includes(arg.toLowerCase())).join('\n')||'No matches.':'Try grep Java');
register('man',arg=>commands[arg]?'Try '+arg+' in this terminal. '+(arg==='theme'?'Options include dark, light, maroon, red, orange and teal.':''):commands.help());
register('git',arg=>arg==='log'?projects.map(p=>'Project · '+p.title).join('\n'):arg==='blame'?'Ask Shubham about the test suite.':arg==='status'?'Demo · Working tree clean.':'Try git log or git status.');
register('mvn',arg=>arg==='test'?'Sample run · 48 tests passed in 4m 32s':'Try mvn test');
register('joke',()=>['Why did the tester cross the road? To test the other side.','A tester walks into a bar and orders zero beers, then one, then minus one.','How many testers does it take to change a light bulb? They found 47 bugs in the original first.'][Math.floor(Math.random()*3)]);
register('coffee',()=>'Brewing coffee for the next test run.');
register('matrix',()=>'Wake up, Neo. The tests are failing.');
register('vim',()=>':q! to quit. If only every problem were that simple.');
register('sudo hack',()=>'Access limited to portfolio commands.');
register('ping',arg=>arg?'Pong from the portfolio terminal.':'Try ping shubham');
register('clear cls',()=>{out.replaceChildren()});
register('exit quit q',()=>shell.close());
function printLine(t,cls=''){
  if(t===undefined)return;
  const el=document.createElement('div');el.className=cls;el.textContent=t;out.append(el);out.scrollTop=out.scrollHeight;
}
$('#command').onsubmit=e=>{
  e.preventDefault();const raw=cli.value.trim();if(!raw)return;
  historyList.unshift(raw);if(historyList.length>50)historyList.pop();cursor=-1;
  cli.value='';printLine('$ '+raw,'entered');
  const [cmd,...rest]=raw.split(/\s+/);let key=cmd.toLowerCase();
  if(!commands[key]){
    const suggestions=Object.keys(commands).filter(c=>c.startsWith(key)||c.includes(key)||([...key].reduce((pos,l)=>pos===-1?-1:c.indexOf(l,pos+1),-2)>=0));
    if(suggestions.length===1&&suggestions[0].length>=3){key=suggestions[0];printLine('Matched '+key)}
    else return printLine(suggestions.length?'Try '+suggestions.slice(0,5).join(', '):'Unknown command. Type help for a list.');
  }
  printLine(commands[key](rest.join(' ')));
};
cli.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();cursor=Math.max(-1,Math.min(historyList.length-1,cursor+(e.key==='ArrowUp'?1:-1)));
    cli.value=historyList[cursor]||'';cli.setSelectionRange(cli.value.length,cli.value.length);
  }
  if(e.key==='Tab'&&cli.value&&!e.shiftKey){
    const possibilities=Object.keys(commands).filter(c=>c.startsWith(cli.value.toLowerCase()));
    if(possibilities.length&&!possibilities.includes(cli.value)){e.preventDefault();cli.value=possibilities[0]}
  }
};
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();const button=$('#install');button.hidden=false;
  button.onclick=async()=>{await e.prompt();button.hidden=true};
});
