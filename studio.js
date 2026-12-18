import { icon } from './icons.js';
import { validateCatalog, filterComponents, verifiedScreens } from './model.js';

function el(tag, cls, ...children) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...children.filter(c => c !== undefined && c !== null && c !== false));
  return n;
}
const div = (cls,...args) => el('div',cls,...args);
const label = (s) => el('span','',s);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function btn(cls, name, click, ...contents) {
  const b = el('button', cls, ...(contents.length ? contents : [name]));
  b.type = 'button';
  b.setAttribute('aria-label',name);
  b.addEventListener('click',click);
  return b;
}
function glyph(id, name, click) {
  const b = btn('glyph',name,click,icon(id));
  b.title = name;
  return b;
}
function select(title, value, options, change) {
  const b = el('select','');
  b.setAttribute('aria-label',title);
  for (const [key,text] of options) b.add(new Option(text,key));
  b.value = value;
  b.onchange = () => change(b.value);
  return div('select', b,icon('down',14));
}
function pressed(button, chosen) {
  button.setAttribute('aria-pressed',String(chosen));
  return button;
}
function pills(options, key, onClick, css='') {
  return div('pills '+css,...options.map(([id,name,g])=> {
    const n = pressed(btn('', name, () => onClick(id), g ? icon(g,17) : name), id===key);
    if (g) n.title = name;
    return n;
  }));
}
const navItems = [
  ['screens','Screens','screen'],['components','Components','box'],
  ['tokens','Foundations','foundation'],['flows','Flows & journeys','flow'],
  ['inspect','Live inspector','inspect'],['issues','Consistency audit','audit'],
  ['changes','Change history','history']
];
const descriptions = {
  components:'Choose a control to explore its states, styles and screens.',
  screens:'Open a screen to inspect its individual controls.',
  tokens:'Follow a design value to the controls that use it.',
  flows:'Follow a task from the first screen to the last action.',
  issues:'Check each observation in context before deciding what to change.',
  changes:'Trace a design change back to the affected control.'
};
const colorValue = v => {
  if (v === 'rgba(0, 0, 0, 0)') return 'Transparent';
  const m = v.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  return m ? '#'+m.slice(1).map(k=>Number(k).toString(16).padStart(2,'0')).join('').toUpperCase() : v;
};

// Only pass trusted, synchronous DOM renderers that are safe to run in a fixture.
export function mountStudio(host, {catalog:c, renderExample, renderScreen,
    stylesheets=[], initialOpen=true, allowExport=false, showLauncher=true}) {
  validateCatalog(c);
  const root = host.shadowRoot || host.attachShadow({mode:'open'});
  if (root.childNodes.length) throw new Error('Use an empty mount point');
  const events = new AbortController();
  const app = el('dialog','studio');
  app.setAttribute('aria-label','Studio Lens');
  const header=el('header','top'), nav=el('nav','rail'), main=el('main','workspace'),
    aside=el('aside','panel'), shade=btn('shade','Dismiss panel',dismiss),
    toast=div('toast'), fab=btn('fab','Open design studio',open,icon('layers',26));
  toast.setAttribute('role','status');
  fab.title='Open Studio Lens · Drag to either side or use arrow keys';
  const shell=div('shell',header,nav,main,shade,aside,toast);
  app.append(shell);
  app.hidden=true;
  fab.hidden=true;
  const cssReady = [new URL('./studio.css',import.meta.url).href,...stylesheets].map(url=>{
    const link=el('link');
    link.rel='stylesheet';
    const done=new Promise(resolve=>{link.onload=link.onerror=resolve});
    link.href=url;
    root.append(link);
    return done;
  });
  root.append(fab,app);
  const byId=(list,id)=>list.find(n=>n.id===id);
  const getControl=id=>byId(c.components,id);
  const getScreen=id=>byId(c.screens,id);
  let area='components', control=c.components[0], screen=c.screens[0], tab='Design',
    state='idle', theme='dark', mode='Designer', query='', category='', screenFilter='',
    layout='Grid', tokenGroup='', panel=Boolean(control), help=false, menu=false,
    disposed=false, timer, selectedTarget, zoom=0, previous=null, shownCount=48;
  let scroll=0, previousWidth, navFocus;
  const isNarrow=()=>app.clientWidth<1100;
  const resize=new ResizeObserver(()=>{
    if(!app.open)return;
    if (previousWidth!==app.clientWidth) {
      if(previousWidth>=1100 && isNarrow()) panel=false;
      if(app.clientWidth>=760) menu=false;
      previousWidth=app.clientWidth;
      updateShell();
    }
  });
  resize.observe(app);
  const canvases=new Map();
  const scaleWatch=new ResizeObserver(entries=>{
    for (const {target} of entries) canvases.get(target)?.();
  });
  function clearFrames(){
    scaleWatch.disconnect();
    canvases.clear();
    selectedTarget=null;
  }
  function notice(text){
    clearTimeout(timer);
    toast.textContent=text;
    timer=setTimeout(()=>{toast.textContent=''},2400);
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value);notice('Copied '+value) }
    catch {notice('Select the value and copy it manually.')}
  }
  function open(){
    if(disposed || app.open)return;
    fab.hidden=true;
    app.hidden=false;
    app.showModal();
    previousWidth=app.clientWidth;
    if(isNarrow())panel=false;
    draw(scroll);
    main.focus({preventScroll:true});
  }
  function close(){
    if(!app.open)return;
    scroll=main.scrollTop;
    app.close(); app.hidden=true; fab.hidden=!showLauncher;
    clearFrames();
    main.replaceChildren(); aside.replaceChildren();
    dock(); fab.focus({preventScroll:true});
  }
  function destroy(){
    disposed=true;
    clearTimeout(timer); events.abort();
    resize.disconnect(); clearFrames();
    if(app.open)app.close();
    root.replaceChildren();
  }
  // Dock only at a vertical edge. Preserve an in-bounds position after resizing.
  let side='right', fraction=.68, drag=null, blockClick=false;
  function dock(){
    const max=Math.max(0,innerHeight-80);
    fab.style.top=(12+fraction*max)+'px';
    fab.style.left=(side==='left'?12:Math.max(0,innerWidth-68))+'px';
  }
  fab.addEventListener('click',e=>{
    if (blockClick && e.detail) { e.stopImmediatePropagation();blockClick=false; }
  },true);
  fab.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary)return;
    blockClick=false; drag={x:e.clientX,y:e.clientY};
    fab.setPointerCapture(e.pointerId);
  };
  fab.onpointermove=e=>{
    if (!drag)return;
    if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5) blockClick=true;
    if (!blockClick)return;
    side=e.clientX<innerWidth/2?'left':'right';
    fraction=Math.max(0,Math.min(1,(e.clientY-40)/Math.max(1,innerHeight-80)));
    fab.style.left=Math.max(0,Math.min(innerWidth-56,e.clientX-28))+'px';
    fab.style.top=Math.max(0,Math.min(innerHeight-56,e.clientY-28))+'px';
  };
  fab.onpointerup=fab.onpointercancel=fab.onlostpointercapture=()=>{drag=null;dock()};
  fab.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    if(e.key==='ArrowLeft')side='left';
    if(e.key==='ArrowRight')side='right';
    if(e.key==='ArrowUp')fraction=Math.max(0,fraction-.07);
    if(e.key==='ArrowDown')fraction=Math.min(1,fraction+.07);
    dock();
  };
  window.addEventListener('resize',dock,{signal:events.signal});
  main.tabIndex=-1;
  function updateShell(){
    shell.classList.toggle('with-panel',panel);
    shell.classList.toggle('with-menu',menu);
    aside.hidden=!panel;
    const blocked=menu || (panel && isNarrow());
    header.inert=main.inert=blocked;
    nav.inert=!!(panel && isNarrow());
    if(!menu && app.clientWidth<760) nav.inert=true;
    shade.hidden=!blocked;
  }
  function dismiss(){
    const wasMenu=menu;
    menu=false;
    if(!wasMenu){panel=false;help=false}
    updateShell();
    if(wasMenu)header.querySelector('.mobile-menu')?.focus();
    else if(navFocus?.isConnected)navFocus.focus({preventScroll:true});
    else main.focus({preventScroll:true});
  }
  app.addEventListener('cancel',e=>{
    e.preventDefault();
    if(menu || panel) dismiss(); else close();
  });
  app.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      if(menu || (panel&&isNarrow()))dismiss();
      search.focus(); search.select();
    }
  };
  function exportCatalog(){
    const data=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));
    const a=el('a');a.href=data;a.download='studio-catalog.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(data),1000);
  }
  const search=el('input','');
  search.type='search';search.placeholder='Search components…';search.setAttribute('aria-label','Search components');
  search.oninput=()=>{
    const leaving=area!=='components';
    area='components'; query=search.value; shownCount=48;
    if(leaving) category=screenFilter='';
    const matches=filtered();
    panel=false;help=false;
    if(!matches.includes(control)){control=matches[0];state='idle';tab='Design'}
    if(control&&!isNarrow())panel=true;
    draw(0,true);
  };
  function headerView(){
    const toggler=glyph('menu','Open navigation',()=>{menu=true;updateShell();nav.querySelector('button')?.focus()});
    toggler.classList.add('mobile-menu');
    const badge=div('brand',div('brand-mark',icon('layers',22)),label('Studio Lens'));
    search.value=query;
    const tools=div('tools',
      pills([['Designer','Designer'],['Developer','Developer']],mode,v=>{
        mode=v; draw(main.scrollTop);
        header.querySelector('[aria-pressed="true"]')?.focus();
      }),
      allowExport && glyph('download','Export catalog',exportCatalog),
      glyph('close','Close studio',close));
    header.replaceChildren(div('identity',toggler,badge),div('search',icon('search',17),search,el('kbd','','Ctrl K')),tools);
  }
  function navigate(id){
    if(id==='inspect'&&!screen)return;
    area=id;menu=help=false;zoom=0;
    query=category=screenFilter=tokenGroup='';shownCount=48;
    previous=null; state='idle';tab='Design';
    control=id==='components'?c.components[0]:undefined;
    if(id==='inspect')control=filterComponents(c,{screenId:screen.id})[0];
    panel=Boolean(control)&&!isNarrow();
    draw();main.focus({preventScroll:true});
  }
  function navView(){
    nav.replaceChildren();
    for(const [i,[key,name,g]] of navItems.entries()){
      if(i===0||i===4)nav.append(div('eyebrow',i?'Review':'Library'));
      const b=btn('nav-item',name,()=>navigate(key),icon(g,19),label(name));
      if(area===key)b.setAttribute('aria-current','page');
      if(key==='inspect'&&!screen)b.disabled=true;
      nav.append(b);
    }
    nav.append(div('spacer'),btn('nav-item guide','Studio guide',e=>{
      navFocus=e.currentTarget;menu=false;help=true;panel=true;updateShell();detailView();aside.querySelector('button').focus();
    },icon('help',18),label('Studio guide')),
      div('build',div('build-name',div('status-dot'),c.name),div('fine',c.sample?'Sample data · '+c.build:c.build)));
  }
  function filtered(){
    return filterComponents(c,{query,category,screenId:screenFilter});
  }
  function heading(name,sub,extra){
    return div('page-intro',div('',el('h1','',name),el('p','subtitle',sub)),extra);
  }
  function themePicker(){
    return btn('dropdown','Switch preview theme',()=>{
      theme=theme==='dark'?'light':'dark';draw(main.scrollTop);
      main.querySelector('.dropdown')?.focus();
    },icon(theme==='dark'?'moon':'sun',17),cap(theme)+' theme');
  }
  function makePreview(fn,...args) {
    try{
      const n=fn(...args);
      if(n instanceof HTMLElement){n.inert=true;return n}
    }catch{ /* a missing renderer never takes the gallery down */ }
    return null;
  }
  function surface(id,variant,css){
    const child=makePreview(renderExample,id,variant,theme);
    const bg=div('surface '+theme+' '+css,child||el('span','missing','Preview unavailable'));
    bg.inert=true;
    return bg;
  }
  function choose(item,trigger){
    if(!item)return;
    navFocus=trigger;
    control=item;panel=true;help=false;tab='Design';state='idle';
    const crumb=main.querySelector('.crumb .current');
    if(crumb)crumb.textContent=item.name;
    updateShell();
    for(const b of main.querySelectorAll('[data-choice]')) {
      pressed(b,b.dataset.choice===item.id);
    }
    detailView();
    if(isNarrow())aside.querySelector('button')?.focus();
  }
  function gallery(){
    const options=Array.from(new Set(c.components.map(n=>n.category))).sort();
    const controls=filtered();
    const adjust=()=>{
      shownCount=48;
      if(!filtered().includes(control)){control=filtered()[0];state='idle';tab='Design'}
      panel=!!control && !isNarrow();help=false;draw();
    };
    const bar=div('filters',
      select('Category',category,[['','All categories'],...options.map(n=>[n,n])],v=>{category=v;adjust()}),
      select('Screen',screenFilter,[['','All screens'],...c.screens.map(s=>[s.id,s.name])],v=>{screenFilter=v;adjust()}),
      div('fine count',controls.length+' '+(controls.length===1?'item':'items')),
      pills([['Grid','Grid','grid'],['List','List','list']],layout,v=>{layout=v;draw(main.scrollTop)},'view-type'));
    const cards=div(layout==='Grid'?'cards':'cards rows');
    controls.slice(0,shownCount).forEach(item=>{
      const b=btn('card',item.name,e=>choose(item,e.currentTarget),
        surface(item.id,'idle','specimen'),
        div('card-label',el('strong','',item.name),div('fine',mode==='Developer'?item.id:item.category)),
        div('pick',icon('check',14)));
      b.dataset.choice=item.id;
      cards.append(pressed(b,item===control));
    });
    main.append(heading('Components',descriptions.components,themePicker()),bar,cards);
    if(!controls.length)main.append(div('blank',el('h2','','No matching controls'),
      btn('outline','Clear filters',()=>navigate('components'))));
    if(controls.length>shownCount)main.append(btn('outline more','Show more',()=>{shownCount+=48;draw(main.scrollTop)}));
  }
  function showComponent(item,restore=false){
    area='components';control=item;state='idle';tab='Design';help=false;
    if(!restore || !filtered().includes(control)){
      category=screenFilter=query='';shownCount=48;
    }
    panel=!isNarrow();
    shownCount=Math.max(shownCount,filtered().indexOf(item)+1);
    draw(restore ? previous?.top||0 : 0);
    const focus=main.querySelector('[aria-pressed=true][data-choice]');
    focus?.focus({preventScroll:true});
    if(!restore)focus?.scrollIntoView({block:'nearest'});
    previous=null;
  }
  function inspect(id,componentId){
    if(area==='components')previous={top:main.scrollTop};
    screen=getScreen(id);
    const options=filterComponents(c,{screenId:id});
    control=options.find(n=>n.id===componentId)||options[0];
    state='idle';tab='Design';help=false;
    area='inspect';panel=!!control&&!isNarrow();zoom=0;
    draw();main.focus({preventScroll:true});
  }
  function verified(item){
    return verifiedScreens(c,item.id);
  }
  function frame(id,interactive=false){
    const node=makePreview(renderScreen,id,theme);
    if(!node)return div('blank','Preview unavailable');
    const scaled=div('scaled',node);
    const stage=div('stage',scaled),outer=div('frame'+(interactive?' live':''),stage);
    if(interactive){
      const allowed=filterComponents(c,{screenId:id});
      const tags=Array.from(node.querySelectorAll('[data-studio-id]'));
      const overlay=div('targets');
      scaled.append(overlay);
      // Inert fixture below, keyboard-accessible selection layer above.
      const zones=tags.flatMap(tag=>{
        const item=allowed.find(n=>n.id===tag.dataset.studioId);
        if(!item)return [];
        const hit=btn('hit','Inspect '+item.name,e=>{
          selectedTarget=tag;
          choose(item,e.currentTarget);
        },el('span','hot-label',item.name));
        hit.dataset.choice=item.id;
        pressed(hit,control===item);
        if(control===item)selectedTarget=tag;
        overlay.append(hit);
        return [{hit,tag}];
      });
      function position(){
        const rect=scaled.getBoundingClientRect();
        if(!rect.width)return;
        const factor=860/rect.width;
        for(const {hit,tag} of zones){
          const r=tag.getBoundingClientRect();
          const top=(r.top-rect.top)*factor, left=(r.left-rect.left)*factor;
          Object.assign(hit.style,{left:left-4+'px',top:top-4+'px',width:r.width*factor+8+'px',height:r.height*factor+8+'px'});
          hit.hidden=!r.width||!r.height;
          hit.classList.toggle('below',top<42);
          hit.classList.toggle('align-right',left>670);
        }
      }
      canvases.set(node,position);scaleWatch.observe(node);
    }
    function fit(){
      const width=outer.clientWidth;
      if(!width)return;
      const factor=width/860*(interactive?1+zoom*.25:1);
      scaled.style.transform='scale('+factor+')';
      stage.style.width=860*factor+'px';
      stage.style.height=540*factor+'px';
      canvases.get(node)?.();
    }
    canvases.set(outer,fit);scaleWatch.observe(outer);
    return outer;
  }
  function screens(){
    main.append(heading('Screens',descriptions.screens,themePicker()));
    const list=div('screen-grid');
    for(const s of c.screens)list.append(btn('sheet screen-card',s.name,()=>inspect(s.id),
      frame(s.id),div('sheet-text',el('h2','',s.name),el('p','',s.description),
        div('inline-link','Inspect screen',icon('arrow',16)))));
    main.append(list);
  }
  function inspector(){
    const path=btn('back','Back to components',()=>control?showComponent(control,true):navigate('components'),
      icon('back',16),'Components');
    main.append(div('crumb',path,icon('right',14),el('span','current',control?.name||screen.name)),
      div('inspect-head',el('h1','',screen.name),div('filters',
        select('Inspect screen',screen.id,c.screens.map(s=>[s.id,s.name]),v=>inspect(v,control?.id)),themePicker())));
    const fig=frame(screen.id,true);
    const factor=btn('glyph factor','Fit to width',()=>scale(0),'Fit');
    function scale(v){
      zoom=Math.max(0,Math.min(6,v));
      factor.textContent=zoom?100+zoom*25+'%':'Fit';
      canvases.get(fig)?.();
      fig.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    main.append(fig,div('inspect-tools',div('tag-icon',icon('inspect',20)),
      div('',el('strong','','Inspect mode'),div('fine','Choose an outlined control to read its properties.')),
      div('zoom',glyph('minus','Zoom out',()=>scale(zoom-1)),factor,glyph('plus','Zoom in',()=>scale(zoom+1)))));
    const items=filterComponents(c,{screenId:screen.id});
    const links=div('links');
    for(const item of items){
      const b=btn('outline',item.name,e=>{
        const hit=Array.from(fig.querySelectorAll('.hit')).find(k=>k.dataset.choice===item.id);
        if(!hit||hit.hidden){notice('Element unavailable on this screen');return}
        hit.click();navFocus=e.currentTarget;
        hit.scrollIntoView({block:'nearest',inline:'nearest'});
      });
      b.dataset.choice=item.id;links.append(pressed(b,item===control));
    }
    main.append(div('eyebrow','On this screen'),links);
  }
  function tokens(){
    const groups=[...new Set(c.tokens.map(t=>t.group))];
    main.append(heading('Foundations',descriptions.tokens,select('Filter foundations',tokenGroup,
      [['','All groups'],...groups.map(s=>[s,s])],k=>{tokenGroup=k;draw()})));
    for(const group of groups.filter(s=>!tokenGroup||tokenGroup===s)){
      const cards=div('cards');
      main.append(el('h2','section-heading',group),cards);
      for(const t of c.tokens.filter(n=>n.group===group)){
        const sample=div('swatch');
        if (/^#[\da-f]{3,8}$/i.test(t.value)) sample.style.backgroundColor=t.value;
        else if(group==='Typography'){
          const [size,weight]=t.value.split('/');
          sample.textContent='Aa  Sample';sample.style.fontSize=size.trim();
          if(weight)sample.style.fontWeight=weight.trim();
        }else if(['Spacing','Radius'].includes(group)){
          const shape=div('measure');
          if(group==='Radius')shape.style.borderRadius=t.value;
          else shape.style.width=t.value;
          sample.append(shape);
        }else sample.textContent=t.value;
        const users=c.components.filter(a=>a.tokenIds.includes(t.id));
        const details=el('details','connections',el('summary','', 'Used by '+users.length+' controls'));
        for(const u of users)details.append(btn('link',u.name,()=>showComponent(u)));
        cards.append(div('sheet token',sample,div('sheet-text',
          div('line',el('strong','',t.name),glyph('copy','Copy '+t.value,()=>copy(t.value))),
          div('fine',t.value,' · ',t.approved?'Approved':'Observed'),details)));
      }
    }
  }
  function stories(){
    main.append(heading(navItems.find(n=>n[0]===area)[1],descriptions[area]));
    const list=div('stories');
    for(const item of c[area]){
      if(area==='flows'){
        const steps=div('steps');
        item.steps.forEach(({screenId,controlId,label:action},i)=>{
          const dest=getScreen(screenId);
          const known=verified(getControl(controlId)).includes(dest);
          const b=btn('step',action,()=>inspect(screenId,controlId),
            div('step-number',String(i+1)),div('',el('strong','',action),
              div('fine',dest.name+(known?'':' · Unverified'))),icon('right',16));
          b.disabled=!known;
          steps.append(b);
        });
        list.append(div('sheet story',el('h2','',item.name),el('p','',item.goal),steps));
      }else{
        const x=getControl(item.controlId);
        list.append(div('sheet story',div('eyebrow',item.severity||item.version),el('h2','',item.title),
          el('p','',item.detail),btn('inline-link',x.name,()=>showComponent(x),icon('box',16),x.name,icon('arrow',16))));
      }
    }
    main.append(list);
  }
  function prop(name,value,color=false){
    const swatch=div('chip');
    if(color)swatch.style.backgroundColor=value;
    return div('property',label(name),div('value',color&&swatch,value,glyph('copy','Copy '+name,()=>copy(value))));
  }
  function measure(target,out){
    if(!target?.isConnected || !target.offsetWidth || !target.offsetHeight){
      out.replaceChildren(div('fine','No measured values available.'));return;
    }
    const styles=getComputedStyle(target);
    out.replaceChildren(prop('Size',target.offsetWidth+' × '+target.offsetHeight+' px'),
      prop('Corner radius',styles.borderRadius),prop('Fill',colorValue(styles.backgroundColor),true),
      prop('Foreground',colorValue(styles.color),true));
    const svg=target.querySelector('svg');
    if(svg){const style=getComputedStyle(svg);out.append(prop('Icon',style.width+' × '+style.height))}
    if(mode==='Developer'){
      out.append(prop('Padding',styles.padding),prop('Font size',styles.fontSize),
        el('pre','',JSON.stringify({component:control.id,state,theme,
          display:styles.display,gap:styles.gap,border:styles.border},null,2)));
    }
  }
  function detailView(){
    aside.replaceChildren();
    if(!panel)return;
    const top=div('line',div('eyebrow',help?'Getting started':'Component'),glyph('close','Close details',dismiss));
    const content=div('readout',top);
    aside.append(content);
    if(help){
      content.append(el('h2','item-title','Explore the studio'));
      for(const [title,body] of [
        ['Find a control','Type a name or a familiar word into search. Use Ctrl K to jump there.'],
        ['Compare states','Choose an example to see how its appearance changes. Switch the preview theme to compare colours.'],
        ['See it in use','Open Used on and choose a screen. In the inspector, select another marked element to learn about it.'],
        ['Learn the rules','Use Guidelines for documented choices and Foundations for shared values.'],
        ['Go deeper','Switch to Developer for identifiers and source references.'],
        ['Return to the product','Close the studio with the top-right cross. If enabled, drag the floating button to either edge.']
      ]) content.append(el('h3','',title),el('p','',body));
      return;
    }
    if(!control)return;
    const item=control, locations=verified(item);
    const tabs=div('tabs');
    for(const name of ['Design','Used on','Guidelines']){
      tabs.append(pressed(btn('',name,()=>{tab=name;detailView();aside.querySelector('.tabs [aria-pressed=true]')?.focus()}),tab===name));
    }
    content.append(el('h2','item-title',item.name),el('p','purpose',item.purpose),tabs);
    if(mode==='Developer')content.append(el('pre','',item.id+'\n'+item.source));
    function usage(all){
      content.append(el('h3','','Used on'));
      const found=all?locations:locations.slice(0,2);
      for(const s of found)content.append(btn('used',s.name,()=>inspect(s.id,item.id),
        div('tag-icon',icon('screen',18)),div('',el('strong','',s.name),all&&div('fine',s.description)),icon('right',16)));
      if(!locations.length)content.append(div('fine','No verified screens yet.'));
      if(found.length<locations.length)content.append(btn('link','See all '+locations.length+' screens',()=>{tab='Used on';detailView()}));
    }
    if(tab==='Guidelines'){
      content.append(el('h3','','Usage guidance'));
      if(!item.guidelines.length)content.append(div('fine','No guidance yet.'));
      item.guidelines.forEach(t=>content.append(div('rule',icon('check',17),el('p','',t))));
      const values=c.tokens.filter(t=>item.tokenIds.includes(t.id));
      if(values.length)content.append(el('h3','','Linked foundations'));
      values.forEach(t=>content.append(prop(t.name,t.value,/^#[\da-f]{3,8}$/i.test(t.value))));
    }else if(tab==='Used on'){
      usage(true);
    }else{
      const variants=div('variants');
      let specimen;
      for (const v of item.states) {
        const preview=surface(item.id,v,'variant-art');
        if(v===state)specimen=preview.firstElementChild;
        const button=btn('variant',cap(v),()=>{
          state=v;detailView();
          aside.querySelector('.variant[aria-pressed=true]')?.focus({preventScroll:true});
        },preview,cap(v));
        variants.append(pressed(button,v===state));
      }
      const props=div('props');
      content.append(el('h3','','States'),variants,el('h3','sep',area==='inspect'&&state==='idle'?'On-screen appearance':'Appearance'),props);
      requestAnimationFrame(()=>{
        if(!props.isConnected)return;
        for(const art of variants.querySelectorAll('.variant-art')){
          const node=art.firstElementChild;
          if(node?.offsetWidth)node.style.transform='scale('+Math.min(1,(art.clientWidth-10)/node.offsetWidth,(art.clientHeight-12)/node.offsetHeight)+')';
        }
        const target=area==='inspect'&&state==='idle'?selectedTarget:specimen;
        measure(target?.classList.contains('missing')?null:target,props);
      });
      content.append(div('divider'));usage(false);
    }
    if(area==='inspect'){
      aside.append(div('panel-foot',btn('primary','View component',()=>showComponent(item,true),icon('box'), 'View component')));
    }else if(locations.length){
      const jump=()=> {
        if(locations.length===1)inspect(locations[0].id,item.id);
        else if(tab!=='Used on'){tab='Used on';detailView();aside.querySelector('.used')?.focus()}
        else inspect(locations[0].id,item.id);
      };
      aside.append(div('panel-foot',btn('primary','Inspect on screen',jump,icon('inspect'),
        tab==='Used on'&&locations.length>1?'Inspect '+locations[0].name:'Inspect on screen')));
    }
  }
  function draw(y=0,typing=false){
    clearFrames();main.replaceChildren();
    if(!typing)headerView();
    navView(); updateShell();
    search.value=area==='components'?query:'';
    if(area==='components')gallery();
    else if(area==='inspect')inspector();
    else if(area==='screens')screens();
    else if(area==='tokens')tokens();
    else stories();
    if(!main.children.length || (area!=='components'&&area!=='inspect'&&!c[area]?.length))
      main.append(div('blank','Nothing to show for this build.'));
    detailView();
    main.scrollTop=y;
  }
  Promise.all(cssReady).then(()=>{
    if(disposed)return;
    if(initialOpen)open();else{fab.hidden=!showLauncher;dock()}
  });
  return {open,close,destroy};
}
