import { impressions, intervals, reads, stories, volumes } from '../data/trends';
import { motionAllowed, onStage } from './motion';

type Bubble = { x:number; y:number; r:number; tx:number; ty:number };
const desktop=[
  [.51,.49],[.26,.45],[.78,.41],[.19,.8],[.65,.17],[.66,.78],[.37,.16],
  [.89,.77],[.1,.19],[.94,.18],[.41,.84],[.06,.56],[.52,.11],
];
const phone=[
  [.5,.48],[.2,.32],[.79,.65],[.18,.68],[.74,.22],[.45,.82],[.48,.15],
  [.85,.88],[.17,.1],[.89,.44],[.13,.91],[.69,.94],[.1,.52],
];

// Radius is proportional to the square root of the volume. Repack only when
// the container or selected day changes. The resting scene uses CSS transforms.
function layout(width:number,height:number,day:number) {
  const anchors=width<height*1.03?phone:desktop;
  const total=volumes[day].reduce((sum,n)=>sum+n,0);
  const area=width*height*(width<500?.48:.45);
  const gap=width<500?5:12;
  const items:Bubble[]=anchors.map(([u,v],i)=>{
    const tx=width*u,ty=height*v;
    const r=Math.sqrt(volumes[day][i]*area/total/Math.PI);
    return {tx,ty,x:tx,y:ty,r};
  });
  for(let pass=0;pass<110;pass++) {
    for(let i=0;i<items.length;i++){
      const a=items[i];
      if(pass<48){a.x+=(a.tx-a.x)*.028; a.y+=(a.ty-a.y)*.028}
      for(let j=i+1;j<items.length;j++) {
        const b=items[j];
        const dx=b.x-a.x,dy=b.y-a.y;
        const distance=Math.hypot(dx,dy)||.01;
        const overlap=a.r+b.r+gap-distance;
        if(overlap<=0)continue;
        const move=overlap/(distance*2);
        a.x-=dx*move; a.y-=dy*move; b.x+=dx*move; b.y+=dy*move;
      }
    }
    for (const b of items) {
      b.x=Math.min(width-b.r-2,Math.max(b.r+2,b.x));
      b.y=Math.min(height-b.r-2,Math.max(b.r+2,b.y));
    }
  }
  return items;
}

export function setupTrends() {
  const stage=document.querySelector<HTMLElement>('[data-plot]')!;
  const field=stage.querySelector<HTMLElement>('[data-field-area]')!;
  const circles=Array.from(field.querySelectorAll<HTMLButtonElement>('[data-bubble]'));
  const day=stage.querySelector<HTMLInputElement>('[data-day]')!;
  const result=stage.querySelector<HTMLElement>('[data-details]')!;
  const enlarge=stage.querySelector<HTMLButtonElement>('[data-expand]')!;
  const feed=document.querySelector<HTMLOListElement>('[data-feed]')!;
  const count=document.querySelector<HTMLElement>('[data-impressions]')!;
  const rows=Array.from(feed.querySelectorAll<HTMLLIElement>('li'));
  const tabs=Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-chart-view]'));
  const notes=stage.querySelector<HTMLElement>('.trend-more')!;
  const full=document.querySelector<HTMLElement>('.trend-layout')!;
  const formatter=new Intl.NumberFormat('en-US');
  let chosen=-1,previous=day.valueAsNumber,counter=impressions(previous),raf=0;
  let expandScroll=0;
  const position=()=>{
    if(field.hidden||!field.clientWidth)return;
    const d=day.valueAsNumber;
    const packed=layout(field.clientWidth,field.clientHeight,d);
    for(const [i,node] of circles.entries()) {
      const {x,y,r}=packed[i];
      const length=Math.max(...stories[i][0].split(' ').map(word=>word.length));
      const size=Math.max(9,Math.min(31,r*.29,r*2.52/length));
      node.style.setProperty('--diameter',(r*2).toFixed(2)+'px');
      node.style.setProperty('--type',size.toFixed(2)+'px');
      node.style.setProperty('--x',(x-r).toFixed(2)+'px');
      node.style.setProperty('--y',(y-r).toFixed(2)+'px');
      node.setAttribute('aria-label',stories[i][0]+', '+formatter.format(reads(d,i))+' sample reads');
    }
    field.classList.add('packed');
  };
  const display=()=>{
    const d=day.valueAsNumber;
    circles.forEach((circle,i)=>circle.setAttribute('aria-pressed',String(i===chosen)));
    rows.forEach((row,i)=>row.classList.toggle('picked',i===chosen));
    result.hidden=chosen===-1||field.hidden;
    if(chosen>=0){
      result.querySelector('[data-chosen]')!.textContent=stories[chosen][0];
      result.querySelector('[data-value]')!.textContent=formatter.format(reads(d,chosen))+' reads · '+intervals[d];
      feed.prepend(rows[chosen]);
    }
  };
  function select(index:number){chosen=index;display()}
  circles.forEach((button,i)=>button.addEventListener('click',()=>select(chosen===i?-1:i)));
  result.querySelector('button')!.addEventListener('click',()=>{circles[chosen]?.focus();select(-1)});
  const redraw=()=>{
    const d=day.valueAsNumber;
    const label=intervals[d];
    day.setAttribute('aria-valuetext',label);
    day.style.setProperty('--filled',d/7*100+'%');
    stage.querySelector('[data-day-label]')!.textContent='Top topics '+label.toLowerCase();
    document.querySelector('[data-when]')!.textContent=label;
    const start=counter, end=impressions(d);
    cancelAnimationFrame(raf);
    const began=performance.now();
    const update=(now:number)=>{
      const t=motionAllowed()?Math.min(1,(now-began)/480):1;
      counter=Math.round(start+(end-start)*(1-(1-t)**3));
      count.textContent=formatter.format(counter);
      if(t<1)raf=requestAnimationFrame(update);
    };
    if(previous!==d)raf=requestAnimationFrame(update);
    previous=d;
    position();
    display();
  };
  day.addEventListener('input',redraw);
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
    tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
    field.hidden=day.disabled=i===1;
    notes.hidden=i!==1;
    stage.classList.toggle('measuring',i===1);
    position();display();
  }));
  function toggle() {
    const expanded=stage.classList.toggle('expanded');
    if(expanded)expandScroll=scrollY;
    document.body.classList.toggle('chart-open',expanded);
    for(const item of document.querySelectorAll<HTMLElement>('.site-header,.site-footer,.sample-feed,.trend-contact,.skip'))item.inert=expanded;
    full.classList.toggle('is-expanded',expanded);
    enlarge.setAttribute('aria-label',expanded?'Collapse chart':'Expand chart');
    position();
    if(!expanded){
      window.scrollTo({top:expandScroll,behavior:'instant'});
      enlarge.focus({preventScroll:true});
    }
  }
  enlarge.addEventListener('click',toggle);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    if(stage.classList.contains('expanded'))toggle();
    else if(!result.hidden){circles[chosen]?.focus();select(-1)}
  });
  onStage(feed,()=>{
    const timer=setInterval(()=>{
      if(chosen!==-1||feed.matches(':hover')||field.hidden)return;
      const item=feed.lastElementChild as HTMLElement;
      feed.prepend(item);
      item.animate([{opacity:0,transform:'translateY(-13px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'});
    },2450);
    return ()=>clearInterval(timer);
  });
  new ResizeObserver(position).observe(field);
  redraw();
}
