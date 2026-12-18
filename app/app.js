(function(){
  'use strict';
  const el=id=>document.getElementById(id),t=Texts.t, audio=el('audio'), store='patreon.library.v1';
  const pages=['home','connect','website','episodes','detail','confirm'];
  const sites=[['signIn','https://www.patreon.com/login'],['feed','https://www.patreon.com/home'],
    ['explore','https://www.patreon.com/explore'],['memberships','https://www.patreon.com/settings/memberships']];
  let state={shows:[]},view='',active=null,feed=null,episode=null,details=null;
  let page=0,originIndex=0,seq=0,playing=false,positionKey='',requestedStart=0,lastSaved=0;
  const pageSize=20;
  try{const data=JSON.parse(localStorage.getItem(store));if(data&&Array.isArray(data.shows)){
    state.shows=data.shows.filter(s=>s&&typeof s.url==='string'&&Podcasts.feedUrl(s.url)&&typeof s.title==='string'&&typeof s.id==='string');
    state.shows.forEach(s=>{if(!s.positions||typeof s.positions!=='object')s.positions={};});
  }}catch(_){}
  function status(key){el('status').textContent=key?t(key):'';}
  function saveState(){try{localStorage.setItem(store,JSON.stringify(state));return true;}catch(_){status('storageError');return false;}}
  function clock(n){n=Math.max(0,Math.floor(n)||0);return (n>=3600?Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0'):Math.floor(n/60))+':'+String(n%60).padStart(2,'0');}
  function keyFor(id){
    // A compact, stable local lookup key avoids storing media URLs in playback history.
    let a=2166136261,b=5381;for(let i=0;i<id.length;i++){a=Math.imul(a^id.charCodeAt(i),16777619);b=Math.imul(b,33)^id.charCodeAt(i);}
    return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
  }
  function progressKey(ep){return keyFor(ep.guid);}
  function record(ended){
    if(!episode||!positionKey||!active||!playing||requestedStart>0)return;
    const now=Math.floor(audio.currentTime);
    if(!ended&&!(now>0))return;
    const duration=Number.isFinite(audio.duration)?audio.duration:episode.duration;
    const value=ended||(duration>0&&now>=duration-1)?0:now;
    if(value)active.positions[positionKey]={s:value,at:Date.now()};
    else delete active.positions[positionKey];
    const keys=Object.keys(active.positions);if(keys.length>500){
      keys.sort((a,b)=>active.positions[a].at-active.positions[b].at);
      keys.slice(0,keys.length-500).forEach(k=>delete active.positions[k]);
    }
    lastSaved=Date.now();saveState();
  }
  function stop(){
    record(false);playing=false;episode=null;details=null;positionKey='';requestedStart=0;
    audio.onplaying=audio.onpause=audio.ontimeupdate=audio.onended=audio.onerror=audio.onloadedmetadata=audio.onseeked=null;
    audio.pause();audio.removeAttribute('src');audio.load();
  }
  function screen(name){
    if(view==='detail'&&name!=='detail')stop();
    ++seq;view=name;pages.forEach(id=>el(id).hidden=id!==name);
    if(name!=='connect')el('url').value='';
    if(name!=='detail'){el('art').removeAttribute('src');el('art').hidden=true;}
    if(name!=='episodes'){el('showArt').removeAttribute('src');el('showArt').hidden=true;}
    el('back').hidden=name==='home';
    status('');scrollTo(0,0);
  }
  function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;}
  function art(id,url){const img=el(id);img.onerror=()=>{img.hidden=true;img.removeAttribute('src');};img.hidden=!url;
    if(url){img.decoding='async';img.src=url;}else img.removeAttribute('src');}
  function staticText(){
    document.documentElement.lang=Texts.lang;
    const ids={library:'library',web:'web',lang:'language',account:'account',back:'back',homeTitle:'home',empty:'empty',add:'add',addTitle:'add',hint:'hint',urlLabel:'rss',save:'save',webTitle:'website',webHint:'webHint',refresh:'refresh',remove:'remove',prev:'previous',next:'next',restart:'restart',episodeWeb:'episodeWeb',keep:'keep',forget:'remove'};
    Object.keys(ids).forEach(id=>{el(id).textContent=t(ids[id]);});
    const web=el('webChoices');web.textContent='';
    sites.forEach(([key,url])=>web.appendChild(button(t(key),()=>visitPatreon(url))));
    web.appendChild(button(t('browserSignIn'),()=>openWeb(sites[0][1])));
  }
  function visitPatreon(value){
    const url=new URL(value);
    if(url.protocol!=='https:'||!['www.patreon.com','patreon.com'].includes(url.host)||url.username||url.password)return;
    // Leave the local document completely. The website handles its own sign-in.
    // assign() keeps this page in history for devices that support Back navigation.
    try{window.location.assign(url.href);}catch(_){status('webError');}
  }
  function openWeb(url){
    if(!Podcasts.patreon(url))return;
    if(window.tizen&&tizen.application){
      try{
        const ctl=new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view',url);
        const fail=()=>status('webError');
        tizen.application.launchAppControl(ctl,'org.tizen.browser',null,e=>{
          if(!e||e.name!=='NotFoundError')return fail();
          try{tizen.application.launchAppControl(ctl,null,null,fail);}catch(_){fail();}
        });
      }catch(_){status('webError');}
    }else window.open(url,'_blank','noopener,noreferrer');
  }
  function home(selectId){
    screen('home');feed=null;active=null;const shows=el('shows');shows.textContent='';el('empty').hidden=!!state.shows.length;
    let focus;state.shows.forEach(s=>{const b=button(s.title||t('unnamed'),()=>openFeed(s));shows.appendChild(b);if(s.id===selectId)focus=b;});
    (focus||shows.firstElementChild||el('add')).focus();
  }
  function connect(){screen('connect');el('url').value='';el('url').focus();}
  function website(){screen('website');el('webChoices').firstElementChild.focus();}
  function formatted(ep){const date=new Date(ep.date);
    return [ep.date&&!isNaN(date)?date.toLocaleDateString(Texts.lang):'',ep.duration?clock(ep.duration):''].filter(Boolean).join(' · ');
  }
  function renderEpisodes(focusIndex){
    el('showTitle').textContent=feed.title||t('unnamed');el('count').textContent=t('episodes')+' · '+feed.entries.length;
    art('showArt',feed.art);
    const list=el('list');list.textContent='';
    const start=page*pageSize,end=Math.min(start+pageSize,feed.entries.length);
    for(let i=start;i<end;i++){
      const ep=feed.entries[i],b=button('',()=>showEpisode(i)),title=document.createElement('strong'),meta=document.createElement('small');
      title.textContent=ep.title||t('unknown');b.appendChild(title);
      const position=active.positions[progressKey(ep)];meta.textContent=[formatted(ep),position?t('resume',{time:clock(position.s)}):''].filter(Boolean).join(' · ');
      if(meta.textContent)b.appendChild(meta);list.appendChild(b);
    }
    el('prev').hidden=!page;el('next').hidden=end>=feed.entries.length;
    if(!feed.entries.length)status('none');
    (list.children[Math.max(0,Math.min(focusIndex||0,list.children.length-1))]||el('refresh')).focus();
  }
  function episodes(focusIndex){screen('episodes');renderEpisodes(focusIndex);}
  async function load(show,url,adding){
    const id=++seq;status('loading');el('save').disabled=true;
    try{
      const data=await Podcasts.load(url);if(id!==seq)return;
      if(adding&&!show){
        show={id:Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'),url,title:data.title,positions:{}};
        state.shows.push(show);if(!saveState()){state.shows.pop();return;}
      }else if(show.title!==data.title){show.title=data.title;saveState();}
      active=show;feed=data;page=0;episodes(0);
    }catch(_){if(id===seq){status('failed');(adding?el('url'):el('refresh')).focus();}}
    finally{if(id===seq||view!=='connect')el('save').disabled=false;}
  }
  function openFeed(show){
    active=show;feed=null;page=0;screen('episodes');
    el('showTitle').textContent=active.title||t('unnamed');el('list').textContent='';el('count').textContent='';
    el('showArt').hidden=el('prev').hidden=el('next').hidden=true;
    el('back').focus();load(show,show.url,false);
  }
  el('form').onsubmit=e=>{
    e.preventDefault();const url=Podcasts.feedUrl(el('url').value);if(!url){status('invalid');el('url').focus();return;}
    const existing=state.shows.find(s=>s.url===url);load(existing,url,true);
  };
  function stateText(){
    if(!episode)return;
    const saved=active.positions[positionKey];
    el('play').textContent=playing&&!audio.paused?t('pause'):saved&&!playing?t('resume',{time:clock(saved.s)}):t('play');
    el('restart').hidden=!(saved||playing);
    el('minus').hidden=el('plus').hidden=!playing;
    el('clock').textContent=playing?clock(audio.currentTime)+' / '+clock(Number.isFinite(audio.duration)?audio.duration:episode.duration):'';
  }
  function showEpisode(i){
    screen('detail');originIndex=i;episode=feed.entries[i];details=feed.details(episode);positionKey=progressKey(episode);
    art('art',details.art||feed.art);el('showName').textContent=feed.title;el('title').textContent=episode.title||t('unknown');el('meta').textContent=formatted(episode);
    el('description').textContent=details.description;el('description').hidden=!details.description;el('episodeWeb').hidden=!details.web;
    stateText();el('play').focus();
  }
  async function start(fromBeginning){
    if(!episode)return;
    if(!fromBeginning&&playing&&!audio.paused){audio.pause();return;}
    const current=episode;
    if(!playing){
      playing=true;const saved=active.positions[positionKey];requestedStart=fromBeginning||!saved?0:saved.s;
      audio.onloadedmetadata=()=>{if(requestedStart){try{audio.currentTime=Math.min(requestedStart,Number.isFinite(audio.duration)?Math.max(0,audio.duration-1):requestedStart);}catch(_){requestedStart=0;}}};
      audio.onseeked=()=>{requestedStart=0;stateText();};
      audio.ontimeupdate=()=>{stateText();if(Date.now()-lastSaved>5000)record(false);};
      audio.onplaying=()=>{status('');stateText();};audio.onpause=()=>{if(!audio.ended)record(false);stateText();};
      audio.onerror=()=>{playing=false;status('audioError');stateText();};
      audio.onended=()=>{record(true);playing=false;stateText();status('ended');};
      audio.src=episode.audio;
    }else if(fromBeginning){requestedStart=0;try{audio.currentTime=0;}catch(_){}delete active.positions[positionKey];saveState();}
    try{await audio.play();}catch(e){if(episode===current&&e.name!=='AbortError'){playing=false;status('audioError');stateText();}}
  }
  function seek(by){if(playing&&Number.isFinite(audio.duration)){try{audio.currentTime=Math.max(0,Math.min(audio.duration-0.1,audio.currentTime+by));}catch(_){}}}
  function back(){
    if(view==='home'){if(window.tizen&&tizen.application)tizen.application.getCurrentApplication().exit();return;}
    if(view==='detail'){episodes(originIndex%pageSize);return;}
    if(view==='confirm'&&feed){episodes(0);el('remove').focus();return;}
    if(view==='confirm'&&active){openFeed(active);return;}home(active&&active.id);
  }
  el('library').onclick=()=>home();el('web').onclick=website;el('account').onclick=website;el('add').onclick=()=>{el('save').disabled=false;connect();};
  el('refresh').onclick=()=>load(active,active.url,false);
  el('prev').onclick=()=>{if(page>0){page--;episodes(0);}};
  el('next').onclick=()=>{if(feed&&(page+1)*pageSize<feed.entries.length){page++;episodes(0);}};
  el('play').onclick=()=>start(false);el('restart').onclick=()=>start(true);
  el('minus').onclick=()=>seek(-15);el('plus').onclick=()=>seek(30);
  el('episodeWeb').onclick=()=>{if(details&&details.web)visitPatreon(details.web);};
  el('remove').onclick=()=>{screen('confirm');el('confirmTitle').textContent=t('confirm',{title:active.title||t('unnamed')});el('keep').focus();};
  el('keep').onclick=back;el('forget').onclick=()=>{
    const old=state.shows;state.shows=old.filter(s=>s!==active);
    if(saveState())home();else state.shows=old;
  };
  el('back').onclick=back;
  el('lang').onclick=()=>{Texts.switchLanguage();staticText();
    if(view==='episodes'&&feed)renderEpisodes(0);
    else if(view==='detail'&&episode){el('meta').textContent=formatted(episode);stateText();}
    else if(view==='confirm'&&active)el('confirmTitle').textContent=t('confirm',{title:active.title||t('unnamed')});
    status('');el('lang').focus();
  };
  function move(code){
    const current=document.activeElement,origin=current.getBoundingClientRect(),vertical=code===38||code===40,dir=code===37||code===38?-1:1;
    let best,cost=Infinity;
    document.querySelectorAll('button:not(:disabled),input,[tabindex="0"]').forEach(node=>{
      if(node===current||!node.offsetWidth)return;
      const r=node.getBoundingClientRect(),dx=(r.left+r.right-origin.left-origin.right)/2,dy=(r.top+r.bottom-origin.top-origin.bottom)/2;
      const major=dir*(vertical?dy:dx),overlap=vertical?Math.min(r.right,origin.right)-Math.max(r.left,origin.left):Math.min(r.bottom,origin.bottom)-Math.max(r.top,origin.top);
      if(major<1||(!vertical&&overlap<=0))return;
      const score=major+Math.abs(vertical?dx:dy)*3+(overlap>0?0:10000);
      if(score<cost){best=node;cost=score;}
    });
    if(best)best.focus();
  }
  document.onkeydown=e=>{
    const k=e.keyCode;
    if(k===27||k===10009){e.preventDefault();back();return;}
    if(k===65376&&document.activeElement===el('url')){el('save').focus();return;}
    if(k>=37&&k<=40){if(document.activeElement===el('url')&&(k===37||k===39)&&el('url').value)return;e.preventDefault();
      if(document.activeElement===el('description')&&(k===38||k===40)){
        const r=el('description').getBoundingClientRect();if((k===40&&r.bottom>innerHeight)||(k===38&&r.top<0)){scrollBy(0,(k===40?1:-1)*innerHeight*.65);return;}
      }move(k);return;}
    if(view==='detail'&&[415,19,10252,412,417].includes(k)){
      e.preventDefault();if(k===412)seek(-15);else if(k===417)seek(30);else if(k===19)audio.pause();else if(k!==415||audio.paused)start(false);
    }
  };
  if(window.tizen&&tizen.tvinputdevice)for(const key of ['MediaPlayPause','MediaPlay','MediaPause','MediaRewind','MediaFastForward'])try{tizen.tvinputdevice.registerKey(key);}catch(_){}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){record(false);audio.pause();}});
  window.addEventListener('pagehide',()=>record(false));
  Texts.device(()=>{staticText();home();});
}());
