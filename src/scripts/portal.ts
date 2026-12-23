const root=document.documentElement;
try { root.dataset.theme=localStorage.getItem('docs-theme')||'auto' } catch { /* Storage is optional. */ }
const theme=document.querySelector<HTMLButtonElement>('#theme')!;
theme.onclick=()=>{
  root.dataset.theme=getComputedStyle(root).colorScheme==='dark'?'light':'dark';
  try { localStorage.setItem('docs-theme',root.dataset.theme) } catch { /* Storage is optional. */ }
};

const tree=document.querySelector<HTMLElement>('.tree')!;
const rail=document.querySelector<HTMLElement>('.rail')!;
const menu=document.querySelector<HTMLDialogElement>('#menu')!;
const mobile=matchMedia('(max-width: 860px)');
const find=document.querySelector<HTMLDialogElement>('#find')!;
const input=find.querySelector('input')!;
const results=find.querySelector('nav')!;
const searchIndex=JSON.parse(document.getElementById('search-index')!.textContent!) as {
  title:string;path:string;group:string;body:string
}[];
const current=searchIndex.find(c=>c.path===new URL(document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href).pathname)!;
if (['localhost','docs.localhost','127.0.0.1'].includes(location.hostname)) {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="https://paytocrawl.com/"]')) {
    const target=new URL(link.href);
    target.host=location.host.replace(/^docs\./,'');
    target.protocol=location.protocol;
    link.href=target.href;
  }
}
for(const btn of tree.querySelectorAll<HTMLButtonElement>('button[aria-controls]')) {
  const sub=document.getElementById(btn.getAttribute('aria-controls')!)!;
  btn.onclick=()=>{
    sub.inert=!sub.inert;
    btn.setAttribute('aria-expanded',String(!sub.inert));
  };
}
function revealChapter() {
  const active=tree.querySelector<HTMLElement>('[aria-current]')!;
  const scroller=mobile.matches?tree:rail;
  const bounds=scroller.getBoundingClientRect();
  const rect=active.getBoundingClientRect();
  if(rect.top<bounds.top||rect.bottom>bounds.bottom) scroller.scrollTop+=rect.top-bounds.top-bounds.height/2;
}
function placeChapters() {
  if(mobile.matches) menu.querySelector('.drawer-foot')!.before(tree);
  else {
    menu.close();
    rail.append(tree);
    revealChapter();
  }
}
mobile.addEventListener('change',placeChapters);
placeChapters();

function search() {
  const q=input.value.trim().toLowerCase();
  const tokens=q.split(/\s+/);
  const hits=searchIndex.filter(c=>tokens.every(t=>c.body.toLowerCase().includes(t)||c.group.toLowerCase().includes(t)))
    .sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));
  results.replaceChildren();
  for(const hit of hits.slice(0,12)) {
    const link=document.createElement('a');
    link.href=hit.path;
    link.textContent=hit.title;
    const label=document.createElement('small');
    label.textContent=hit.group;
    link.append(label);
    results.append(link);
  }
  if(!hits.length) results.textContent='No matches. Try “analytics” or “rates”.';
  results.scrollTop=0;
}
input.oninput=search;
find.onkeydown=event=>{
  const items=[input,...results.querySelectorAll('a')];
  if(event.key==='Enter'&&event.target===input) results.querySelector('a')?.click();
  if(['ArrowDown','ArrowUp'].includes(event.key)) {
    event.preventDefault();
    const delta=event.key==='ArrowDown'?1:-1;
    items[(items.indexOf(document.activeElement as HTMLInputElement)+delta+items.length)%items.length].focus();
  }
};

function openPanel(id:string) {
  const dialog=document.getElementById(id) as HTMLDialogElement;
  dialog.showModal();
  if(dialog===menu) revealChapter();
  if(dialog===find) {
    input.value='';
    search();
    input.focus();
  }
}
for(const button of document.querySelectorAll<HTMLButtonElement>('[data-open]')) {
  button.onclick=()=>{
    // Give the dialog a return target even when a pointer click doesn't focus the button.
    button.focus({preventScroll:true});
    openPanel(button.dataset.open!);
  };
}
for(const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector<HTMLButtonElement>('.close')!.onclick=()=>dialog.close();
  dialog.onclick=event=>{
    const rect=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)) dialog.close();
  };
}
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k') {
    event.preventDefault();
    if(!find.open) {
      menu.close();
      openPanel('find');
    }
  }
});

const outline=[...document.querySelectorAll<HTMLAnchorElement>('.outline nav a')];
const sections=outline.map(link=>document.getElementById(link.hash.slice(1))!);
function markSection() {
  let index=sections.findLastIndex(s=>s.getBoundingClientRect().top<=155);
  if(scrollY>0 && innerHeight+scrollY>=root.scrollHeight-2) index=sections.length-1;
  outline.forEach((link,i)=>link.classList.toggle('selected',i===Math.max(0,index)));
}
if(outline.length) {
  markSection();
  addEventListener('scroll',markSection,{passive:true});
}

const actions=document.querySelector<HTMLDetailsElement>('.copybar details')!;
document.addEventListener('click',event=>{if(!actions.contains(event.target as Node)) actions.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape') actions.open=false});
async function copy(button:HTMLElement,value:string) {
  const label=button.querySelector('span')??button;
  const previous=label.textContent;
  if(previous==='Copied!'||previous==='Copy failed') return;
  try { await navigator.clipboard.writeText(value); label.textContent='Copied!' }
  catch { label.textContent='Copy failed' }
  setTimeout(()=>label.textContent=previous,1500);
}
for(const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.onclick=()=>copy(button,button.closest('figure')!.querySelector('code')!.textContent!);
}
const pageButton=document.querySelector<HTMLButtonElement>('[data-copy-page]')!;
const urlButton=document.querySelector<HTMLButtonElement>('[data-copy-url]')!;
pageButton.onclick=()=>copy(pageButton,current.body);
urlButton.onclick=()=>copy(urlButton,location.href);

const form=document.querySelector<HTMLFormElement>('#request');
if(form) {
  const languages=form.querySelectorAll<HTMLButtonElement>('.languages button');
  const code=form.querySelector('code')!;
  const output=form.querySelector<HTMLElement>('[data-api-output]')!;
  const submit=form.querySelector<HTMLButtonElement>('[type=submit]')!;
  function requestUrl() {
    const url=new URL(form!.action);
    new FormData(form!).forEach((value,key)=>url.searchParams.set(key,String(value)));
    return url.href;
  }
  function updateCode() {
    const url=JSON.stringify(requestUrl());
    const snippets=[
      'curl '+url,
      'const response = await fetch('+url+');\nconsole.log(await response.json());',
      'import urllib.request\nimport json\nwith urllib.request.urlopen('+url+') as r:\n    print(json.load(r))',
    ];
    languages.forEach((btn,i)=>{if(btn.ariaPressed==='true') code.textContent=snippets[i]});
  }
  languages.forEach(btn=>btn.onclick=()=>{
    languages.forEach(el=>el.ariaPressed=String(el===btn));
    updateCode();
  });
  form.oninput=()=>{updateCode();output.textContent='Run the request to see a response.'};
  updateCode();
  form.onsubmit=async event=>{
    event.preventDefault();
    const url=requestUrl();
    submit.disabled=true;
    output.textContent='Loading…';
    try {
      const res=await fetch(url);
      const data=await res.json();
      if(url===requestUrl()) output.textContent=res.status+' '+res.statusText+'\n'+JSON.stringify(data,null,2);
    } catch { if(url===requestUrl()) output.textContent='Request failed. Check your connection and try again.' }
    finally { submit.disabled=false }
  };
}
