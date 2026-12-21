'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q)), root=document.documentElement;
const email='contactstoshubham@gmail.com', phone='+91 81738 59934';
const github='https://github.com/ShubhamYadav004', linkedin='https://linkedin.com/in/contacttoshubham';
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const motion=()=>!root.classList.contains('still');
const tags=items=>'<div class="tags">'+items.map((a,i)=>'<span style="animation-delay:'+i*32+'ms">'+a+'</span>').join('')+'</div>';
const list=items=>'<ul>'+items.map(a=>'<li>'+a+'</li>').join('')+'</ul>';
const domains=[
  {name:'UI automation',percent:92,level:'Expert',tools:['Playwright','TypeScript','Java','Selenium WebDriver','TestNG','Page Object Model','Hybrid frameworks','Cucumber BDD','Cross-browser testing'],work:[
    'Migrated a Java and Selenium test suite to Playwright with TypeScript, cutting its runtime from 45 minutes to 15.',
    'Built reusable page objects for enterprise applications with over 1,200 test cases.',
    'Ran parallel TestNG suites across 15+ browsers and wrote Gherkin scenarios that business teams could review.']},
  {name:'API testing',percent:88,level:'Expert',tools:['REST Assured','Postman','Newman','Karate DSL','JSON Schema','OAuth 2.0','API contracts','Python'],work:[
    'Tested workflows that span multiple microservices with REST Assured.',
    'Ran Postman collections in CI with Newman and checked schemas and OAuth 2.0 flows.',
    'Built a Python script for AI-assisted API testing and reporting.']},
  {name:'CI/CD & tools',percent:84,level:'Advanced',tools:['Jenkins','GitHub Actions','Azure DevOps','Docker','Allure','Jira','Xray','Maven','Git'],work:[
    'Built Jenkins pipelines for nightly regression runs, pull request checks, and Allure reports.',
    'Connected GitHub Actions workflows to Xray and Google Chat for test results and notifications.',
    'Used Docker to isolate parallel Selenium Grid runs.']},
  {name:'Mobile & data',percent:76,level:'Advanced',tools:['Appium','BrowserStack','UIAutomator2','Apache POI','SQL','Android Studio'],work:[
    'Automated native, hybrid, and web views on Android and iOS with Appium.',
    'Ran mobile tests in parallel on real devices through BrowserStack App Automate.',
    'Checked database records with SQL and read Excel test data with Apache POI.']}
];
const projects=[
 {name:'Cucumber E2E',title:'End-to-end testing with Cucumber',repo:'CucumberE2E',desc:'I wrote 48 Gherkin scenarios that follow complete user journeys. Selenium drives the browser and TestNG runs the scenarios in parallel.',tools:['Java','Selenium','Cucumber','TestNG','Maven','Jenkins','Allure','Jira'],cmd:'mvn test -Dsuite=regression',out:'48 tests passed · 4m 32s',result:'Build successful'},
 {name:'REST API',title:'REST API automation framework',repo:'Api_RestFramework',desc:'I separated service calls from test logic so teams can reuse the same requests. Java objects define payloads and Log4j2 records each step for debugging.',tools:['REST Assured','Java','TestNG','Log4j2','GitHub Actions','Postman'],cmd:'mvn test -Dsuite=api-smoke',out:'36 tests passed · 1m 18s',result:'Build successful'},
 {name:'OpenAI tests',title:'AI-assisted test automation',repo:'OpenAiAutomation',desc:'I built an experimental Java project that uses the OpenAI API to suggest edge cases, generate test data, and draft assertions for review.',tools:['OpenAI API','Java','REST Assured','TestNG','JSON'],cmd:'mvn test -Dsuite=ai-assisted',out:'Candidate assertions generated',result:'Tests passed · Experimental'}
];
const jobs=[
 {name:'UST Global',role:'Lead Testing Engineer',dates:'Mar 2026 – Present',tools:['Playwright','TypeScript','Selenium','Java','REST Assured','BrowserStack','Jenkins','Azure DevOps','Allure','GitHub Actions'],work:[
  'Built a hybrid framework with Selenium page objects and REST Assured, cutting setup time by 60%.',
  'Reduced release validation from eight hours to under two by automating smoke and regression tests.',
  'Migrated the Selenium suite to Playwright and TypeScript, reducing execution time from 45 minutes to 15.',
  'Ran tests on more than 15 browsers with BrowserStack and managed CI pipelines and Allure reports.']},
 {name:'Infosys',role:'Technology Analyst',dates:'Jan 2025 – Feb 2026',tools:['Java','Selenium','REST Assured','SQL','Jenkins','Jira'],work:[
  'Designed Selenium WebDriver and REST Assured frameworks for reuse across teams.',
  'Added SQL checks for backend data to Jenkins pipelines.',
  'Worked with stakeholders to decide what to automate and estimate effort.',
  'Managed defects in Jira from triage through fixes and sprint reporting.']},
 {name:'Capgemini',role:'Senior Analyst',dates:'Jun 2021 – Dec 2024',tools:['Selenium','TestNG','Cucumber','REST Assured','SQL','Azure DevOps','Appium'],work:[
  'Developed UI automation for enterprise web applications using Selenium WebDriver, TestNG, and Cucumber BDD.',
  'Tested workflows across microservices with REST Assured.',
  'Earned the internal Advance Automation Engineer and API Automation Tester certifications.',
  'Led sprint planning, retrospectives, and stakeholder demos.']}
];

function closeMenu(){
  $('#menu').classList.remove('show');$('#hamburger').setAttribute('aria-expanded','false');
  $('#hamburger use').setAttribute('href','#i-menu');
}
$('#hamburger').onclick=()=>{
  const open=$('#menu').classList.toggle('show');
  $('#hamburger use').setAttribute('href',open?'#i-close':'#i-menu');
  $('#hamburger').setAttribute('aria-expanded',open);
};
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#hamburger'))&&$('#menu').classList.contains('show'))closeMenu()});
const navLinks=$$('nav a'),sections=navLinks.map(a=>$(a.hash));
function onScroll(){
  const end=document.documentElement.scrollHeight-innerHeight,progress=end>0?Math.min(1,Math.max(0,scrollY/end)):0;
  const active=progress>=.994?sections.length-1:Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.33+35));
  navLinks.forEach((link,i)=>{
    if(active===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')
  });
  $('#progress').style.transform='scaleX('+progress+')';
  $('#jump').hidden=progress<.055||!$('#chat').hidden;
  $('#jump').textContent=Math.round(progress*100)+'%';
}
$('#jump').onclick=()=>location.hash='hero';
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
const enters=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    if(e.target.classList.contains('numbers')){
      const nums=$$('[data-number]'),start=performance.now();
      function count(time){
        const k=motion()?Math.min(1,Math.max(0,(time-start)/850)):1;
        nums.forEach(n=>n.firstChild.nodeValue=Math.round(+n.dataset.number*(1-(1-k)**4)).toLocaleString('en-US'));
        if(k<1)requestAnimationFrame(count)
      }requestAnimationFrame(count)
    }else e.target.classList.add('seen');
    enters.unobserve(e.target);
  }
},{threshold:.06});
$$('.reveal,.numbers').forEach(el=>enters.observe(el));

// Shared keyboard behavior. Keep panel controls mounted while changing projects.
function tabs(prefix,items,render,label=d=>d.name){
  const group=$('#'+prefix+'-tabs'),panel=$('#'+prefix+'-panel');
  group.innerHTML=items.map((d,i)=>'<button id="'+prefix+i+'" role="tab" aria-label="'+d.name+'" aria-controls="'+panel.id+'">'+label(d,i)+'</button>').join('');
  const btns=Array.from(group.children);
  function select(i,focus=false){
    btns.forEach((btn,k)=>{btn.tabIndex=k===i?0:-1;btn.setAttribute('aria-selected',i===k)});
    panel.setAttribute('aria-labelledby',btns[i].id);
    if(focus)btns[i].focus({preventScroll:true});
    render(panel,items[i],i,select);
    if(prefix==='skill'&&motion())panel.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240});
  }
  btns.forEach((btn,i)=>{
    btn.onclick=()=>select(i);
    btn.onkeydown=e=>{
      const idx={ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:items.length-1}[e.key];
      if(idx===undefined)return;e.preventDefault();select((idx+items.length)%items.length,true);
    };
  });
  if(prefix==='project'){
    const mq=matchMedia('(max-width:820px)');
    const orientation=()=>group.setAttribute('aria-orientation',mq.matches?'horizontal':'vertical');
    mq.addEventListener('change',orientation);orientation();
  }
  select(0);
  return select;
}

// Tool self-ratings and their associated domain. Domain ratings are independent.
const ratings=[
  ['Selenium',96,0],['REST Assured',92,1],['CI/CD',84,2],['Mobile',76,3],
  ['SQL/DB',80,3],['Java',94,0],['BDD',90,0],['API design',85,1]
];
function buildRadar(){
  const coord=(i,r)=>[250+Math.sin(i*Math.PI/4)*r,230-Math.cos(i*Math.PI/4)*r];
  const polygon=p=>ratings.map((d,i)=>coord(i,1.64*(p||d[1])).join(',')).join(' ');
  const plot=$('.radar-plot');
  plot.innerHTML='<svg viewBox="0 0 500 460" aria-hidden="true">'+
    '<defs><radialGradient id="radar-fill"><stop offset="0" stop-color="var(--wine)" stop-opacity=".06"/><stop offset="1" stop-color="var(--mark)" stop-opacity=".32"/></radialGradient></defs>'+
    '<g class="radar-grid">'+[20,40,60,80,100].map(p=>'<polygon points="'+polygon(p)+'"/>').join('')+
    ratings.map((_,i)=>'<path d="M250 230L'+coord(i,164).join(' ')+'"/>').join('')+'</g>'+
    '<g class="radar-shape"><polygon class="radar-area" points="'+polygon()+'"/>'+
    ratings.map(([,val],i)=>{
      const [x,y]=coord(i,val*1.64);
      return '<g class="radar-node" transform="translate('+x+' '+y+')"><circle class="touch" r="23"/><circle class="halo" r="14"/><circle class="point" r="5.5"/></g>';
    }).join('')+'</g></svg>'+
    '<div class="radar-reading" aria-hidden="true"><strong></strong><span></span></div>'+
    ratings.map(([name,val],i)=>{
      const [x,y]=coord(i,i%2?197:204);
      return '<button class="radar-label" style="left:'+x/5+'%;top:'+y/4.6+'%" aria-controls="skill-panel" aria-label="'+name+' '+val+'%">'+name+'<b>'+val+'%</b></button>';
    }).join('');
  const nodes=$$('.radar-node'),labels=$$('.radar-label');
  let active=0;
  function highlight(i){
    nodes.forEach((n,j)=>{
      n.classList.toggle('lit',i===j);
      labels[j].classList.toggle('lit',i===j);
      labels[j].setAttribute('aria-pressed',active===j);
    });
    $('.radar-reading strong').textContent=ratings[i][1]+'%';
    $('.radar-reading span').textContent=ratings[i][0];
  }
  nodes.forEach((dot,i)=>[dot,labels[i]].forEach(el=>{
    el.onpointerenter=el.onfocus=()=>highlight(i);
    el.onpointerleave=el.onblur=()=>highlight(active);
    el.onclick=()=>{
      active=i;selectDomain(ratings[i][2]);highlight(i);
    };
  }));
  return domain=>{
    if(ratings[active][2]!==domain)active=ratings.findIndex(d=>d[2]===domain);
    highlight(active);
  };
}
const setRadarDomain=buildRadar();
const selectDomain=tabs('skill',domains,(el,d,i)=>{
  el.innerHTML='<div class="panel-heading"><h3>'+d.name+'</h3><span>'+d.level+' · '+d.percent+'%</span></div><div class="bar-track"><i style="width:'+d.percent+'%"></i></div>'+tags(d.tools)+list(d.work);
  setRadarDomain(i);
});

// Each demonstration is local. Only an explicit repository link opens GitHub.
const projectIcons=['window','api','spark'];
const projectSubtitles=['Browser testing','API automation','AI-assisted testing'];
const transcript=$('#transcript'),playback=$('#playback'),copyCommands=$('#copy');
let sessionFrame=0,copyTimer=0,currentProject,firstRun=true,copyVersion=0;
function finishSession(){
  cancelAnimationFrame(sessionFrame);sessionFrame=0;
  transcript.classList.remove('playing');
  transcript.querySelectorAll('.typing').forEach(line=>line.classList.remove('typing'));
  playback.innerHTML=icon('repeat')+'<span>Replay</span>';
  playback.setAttribute('aria-label','Replay terminal');
  playback.title='Replay terminal';
  playback.hidden=!motion();
}
function playSession(){
  firstRun=false;
  finishSession();
  if(!motion())return;
  const steps=Array.from(transcript.children).map(line=>{
    line.classList.remove('printed');
    const box=line.querySelector('.type-text');
    if(box)box.textContent='';
    return {line,box,cmd:line.querySelector('.full-text')?.textContent||''};
  });
  transcript.classList.add('playing');
  playback.innerHTML=icon('skip')+'<span>Skip</span>';
  playback.setAttribute('aria-label','Skip terminal animation');
  playback.title='Show the full output';
  let index=0,started=performance.now();
  function step(now){
    const {line,box,cmd}=steps[index],elapsed=Math.max(0,now-started);
    line.classList.add('printed');
    const duration=box?Math.min(530,cmd.length*19):Number(line.dataset.pause||160);
    if(box){
      line.classList.add('typing');
      box.textContent=cmd.slice(0,Math.ceil(cmd.length*Math.min(1,elapsed/duration)));
    }
    if(elapsed>=duration){
      line.classList.remove('typing');
      if(++index===steps.length){finishSession();return}
      started=now;
    }
    sessionFrame=requestAnimationFrame(step);
  }
  sessionFrame=requestAnimationFrame(step);
}
playback.onclick=()=>sessionFrame?finishSession():playSession();
window.addEventListener('motionchange',()=>{if(!motion())finishSession();else if(!sessionFrame)playback.hidden=false});
function commandLine(text){
  return '<div class="command-line"><span class="prompt" aria-hidden="true">$</span><span class="command-text"><span class="full-text">'+text+'</span><span class="type-text" aria-hidden="true"></span></span></div>';
}
function copyLabel(label='Copy'){
  copyCommands.innerHTML=icon(label==='Copied'?'tick':'copy')+'<span>'+label+'</span>';
}
copyCommands.onclick=async()=>{
  const version=++copyVersion;
  const commands=['git clone '+github+'/'+currentProject.repo+'.git','cd '+currentProject.repo,currentProject.cmd].join('\n');
  clearTimeout(copyTimer);
  try{
    await navigator.clipboard.writeText(commands);
    if(version!==copyVersion)return;
    copyLabel('Copied');
  }catch{
    if(version!==copyVersion)return;
    const field=document.createElement('textarea');
    field.value=commands;field.readOnly=true;field.setAttribute('aria-label','Commands to copy');
    field.id='manual-copy';$('#manual-copy')?.remove();transcript.after(field);
    field.focus();field.select();
    field.onblur=()=>field.remove();
    copyLabel('Selected');
  }
  copyTimer=setTimeout(()=>copyLabel(),1800);
};
function renderProject(el,d,i,select){
  currentProject=d;copyVersion++;clearTimeout(copyTimer);copyLabel();
  finishSession();
  const url=github+'/'+d.repo;
  $('#project-dir').textContent='~/'+d.repo;
  $('#repo-link').href=url;
  transcript.innerHTML=commandLine('git clone '+url+'.git')+
    '<div class="clone-note" data-pause="190">Cloned into '+d.repo+'/</div>'+
    commandLine('cd '+d.repo)+commandLine('cat README.md')+
    '<div class="readme" data-pause="300"><h3>'+d.title+'</h3><p>'+d.desc+'</p></div>'+
    commandLine('cat tech-stack.json')+
    '<div class="terminal-stack" data-pause="280">'+d.tools.map(t=>'<span>'+t+'</span>').join('')+'</div>'+
    commandLine(d.cmd)+
    '<div class="test-result" data-pause="140">'+icon('tick')+'<strong>'+d.result+'</strong><span>'+d.out+'</span></div>'+
    '<div class="end-prompt" aria-hidden="true"><span class="prompt">$</span><span class="caret"></span></div>';
  for(const key of ['previous','next'])$('#'+key).onclick=()=>select((i+(key==='next'?1:-1)+projects.length)%projects.length);
  if(el.dataset.loaded)playSession();
  else el.dataset.loaded='true';
}
tabs('project',projects,renderProject,(d,i)=>icon(projectIcons[i])+'<span>'+d.name+'<small>'+projectSubtitles[i]+'</small></span>');
const projectObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
    projectObserver.disconnect();
    if(firstRun&&motion())playSession();
  }
},{threshold:.2});
projectObserver.observe($('#project-panel'));

$('#jobs').innerHTML=jobs.map(d=>'<button class="job-row" aria-haspopup="dialog"><span><b>'+d.name+'</b>'+d.role+'</span><em>'+d.dates+'</em><svg class="plus"><use href="#i-plus"/></svg></button>').join('');
$$('.job-row').forEach((el,i)=>el.onclick=()=>{
  const d=jobs[i];$('#job-content').innerHTML='<h3 id="job-title">'+d.role+' at '+d.name+'</h3><small>'+d.dates+' · Pune, India</small>'+list(d.work)+tags(d.tools);
  openModal('job');
});

let loaded=false;
async function loadGitHub(){
  const wrap=$('#gh-data');
  if(loaded)return;
  loaded=true;wrap.innerHTML='<p>Loading public repositories…</p>';
  try{
    const base='https://api.github.com/users/ShubhamYadav004';
    async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();return r.json()}
    const [profile,repos]=await Promise.all([json(base),json(base+'/repos?sort=updated&per_page=100')]);
    if(!Array.isArray(repos))throw Error();
    for(let page=2;repos.length<profile.public_repos&&page<=10;page++){
      const more=await json(base+'/repos?sort=updated&per_page=100&page='+page);if(!more.length)break;repos.push(...more);
    }
    const langs=new Map();repos.forEach(r=>{if(r.language)langs.set(r.language,(langs.get(r.language)||0)+1)});
    const top=Array.from(langs).sort((a,b)=>b[1]-a[1])[0]?.[0];
    wrap.replaceChildren();
    const stats=document.createElement('p');
    const unit=(n,s)=>n+' '+s+(n===1?'':'s');
    stats.textContent=profile.public_repos+' public '+(profile.public_repos===1?'repository':'repositories')+' · '+unit(repos.reduce((a,r)=>a+r.stargazers_count,0),'star')+' · '+unit(profile.followers,'follower')+(top?' · Top language '+top:'');
    wrap.append(stats);
    for(const r of repos.slice(0,3)){
      const a=document.createElement('a');a.href=github+'/'+encodeURIComponent(r.name);a.target='_blank';a.rel='noopener';a.textContent=r.name;
      const sm=document.createElement('small');sm.textContent=[r.language,new Date(r.updated_at).toLocaleDateString('en-GB'),unit(r.stargazers_count,'star')].filter(Boolean).join(' · ');
      a.append(sm);wrap.append(a);
    }
  }catch{
    wrap.innerHTML='<p>Live stats are unavailable. Browse the projects above or open my repositories on GitHub.</p><button class="text-link">Try again</button>';
    wrap.querySelector('button').onclick=loadGitHub;loaded=false;
  }
}
$('#github-section').ontoggle=()=>{if($('#github-section').open)loadGitHub()};
$('#contact-form').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button'),status=$('#feedback');
  if(btn.disabled)return;
  const data=new FormData(form);
  for(const [k,v] of data)if(!v.trim()){form.elements[k].focus();status.textContent='Please fill in all four fields.';return}
  data.set('service_id','service_6y00gtg');data.set('template_id','template_ic0k958');data.set('user_id','V9S-fRVzS4yypi7YF');data.set('lib_version','4.4.1');
  btn.disabled=true;btn.textContent='Sending…';status.textContent='';
  try{
    const resp=await fetch('https://api.emailjs.com/api/v1.0/email/send-form',{method:'POST',body:data,signal:AbortSignal.timeout(16000)});
    if(!resp.ok||(await resp.text()).trim()!=='OK')throw Error();
    status.textContent='Thank you. Your message was sent.';form.reset();
  }catch{
    const a=document.createElement('a');a.textContent='Open your email app';
    a.href='mailto:'+email+'?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(data.get('message')+'\n\n'+data.get('from_name')+'\n'+data.get('from_email'));
    status.replaceChildren('Delivery could not be confirmed. ',a,' to send a copy directly.');
  }finally{btn.disabled=false;btn.textContent='Send message'}
};
onScroll();
