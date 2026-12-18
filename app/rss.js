/* Access the RSS link issued to the member. On Samsung use the device HTTP client,
   which can read feeds that don't enable browser CORS. No server or proxy is used. */
window.Podcasts=(function(){
  'use strict';
  const limit=24*1024*1024;
  function https(value,base){
    if(!value)return '';
    try{const u=new URL(value,base);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch(_){return '';}
  }
  function patreon(value){
    const h=https(value);return h&&/(^|\.)patreon\.com$/i.test(new URL(h).hostname)?h:'';
  }
  function feedUrl(value){
    const safe=patreon(value.trim());if(!safe)return '';
    const u=new URL(safe);
    if(!/^\/rss\/[^/]/i.test(u.pathname)&&!['rss.patreon.com','feeds.patreon.com'].includes(u.hostname))return '';
    u.hash='';return u.href;
  }
  function nativeText(url){
    return new Promise((resolve,reject)=>{
      const root='wgt-private-tmp',name='podcast-'+Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')+'.xml';
      let job,done=false;
      function finish(error,text){if(done)return;done=true;clearTimeout(timer);if(error)reject(error instanceof Error?error:new Error('rss'));else resolve(text);}
      function unavailable(){const err=new Error('native transport unavailable');err.unavailable=true;finish(err);}
      function cleanup(){tizen.filesystem.resolve(root,dir=>{try{dir.deleteFile(root+'/'+name,()=>{},()=>{});}catch(_){}},()=>{},'rw');}
      function cancel(){try{tizen.download.cancel(job);}catch(_){}finish(true);cleanup();}
      const timer=setTimeout(cancel,40000);
      try{
        job=tizen.download.start(new tizen.DownloadRequest(url,root,name,'ALL'),{
          onprogress:(id,received,total)=>{if(received>limit||total>limit)cancel();},
          oncanceled:()=>{finish(true);cleanup();},onfailed:(_,e)=>{
            if(e&&['NotSupportedError','SecurityError','TypeMismatchError'].includes(e.name))unavailable();else finish(true);cleanup();
          },
          oncompleted:()=>tizen.filesystem.resolve(root,dir=>{
            try{
              const file=dir.resolve(name);if(file.fileSize>limit){cleanup();finish(true);return;}
              file.readAsText(text=>{cleanup();finish(false,text);},()=>{cleanup();finish(true);},'UTF-8');
            }catch(_){cleanup();unavailable();}
          },unavailable,'rw')
        });
      }catch(_){unavailable();}
    });
  }
  async function webText(url){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),40000);
    try{const r=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!r.ok||Number(r.headers.get('Content-Length'))>limit)throw Error('rss');
      const text=await r.text();if(text.length>limit)throw Error('rss');return text;
    }finally{clearTimeout(timer);}
  }
  function child(node,name){return Array.prototype.find.call(node.children,e=>e.localName===name);}
  function text(node,name){const el=child(node,name);return el?el.textContent.trim():'';}
  function artwork(node,url){
    for(const element of node.children)if(element.localName==='image'){
      const art=https(element.getAttribute('href')||text(element,'url'),url);if(art)return art;
    }
    return '';
  }
  function plain(html){
    if(!html)return '';
    const template=document.createElement('template');
    template.innerHTML=html.replace(/<(?:br\s*\/?|\/(?:p|div|li))>/gi,'\n');
    template.content.querySelectorAll('script,style').forEach(x=>x.remove());
    return template.content.textContent.trim().replace(/\n\s*\n\s*\n/g,'\n\n');
  }
  function duration(s){if(!/^(?:\d+:){0,2}\d+(?:\.\d+)?$/.test(s))return 0;return s.split(':').reduce((n,v)=>n*60+Number(v),0);}
  function parse(xml,url){
    if(/<!DOCTYPE/i.test(xml))throw Error('rss');
    const doc=new DOMParser().parseFromString(xml,'application/xml'),root=doc.documentElement;
    const channel=root&&root.localName==='rss'&&child(root,'channel');
    if(!channel||doc.getElementsByTagName('parsererror').length)throw Error('rss');
    const entries=[],seen=new Set();
    for(const item of channel.children){
      if(item.localName!=='item')continue;
      const en=Array.prototype.find.call(item.children,x=>{if(x.localName!=='enclosure')return false;
        const type=(x.getAttribute('type')||'').toLowerCase(),path=x.getAttribute('url')||'';
        return /^audio\//.test(type)||(!type||type==='application/octet-stream')&&/\.(mp3|m4a|aac|ogg|wav)([?#]|$)/i.test(path);
      });
      const audio=en&&https(en.getAttribute('url'),url);if(!audio)continue;
      const title=text(item,'title'),date=text(item,'pubDate');
      const guid=text(item,'guid')||[title,date,new URL(audio).pathname].join('|');if(seen.has(guid))continue;
      seen.add(guid);entries.push({guid,title,date,audio,duration:duration(text(item,'duration')),node:item});
    }
    return {title:text(channel,'title'),art:artwork(channel,url),entries,
      details(entry){return {description:plain(text(entry.node,'description')||text(entry.node,'encoded')||text(entry.node,'summary')),
        art:artwork(entry.node,url),web:patreon(text(entry.node,'link'))};}};
  }
  async function load(url){
    const safe=feedUrl(url);if(!safe)throw Error('rss');
    if(window.tizen&&tizen.DownloadRequest&&tizen.download&&tizen.filesystem){
      try{return parse(await nativeText(safe),safe);}catch(e){if(!e.unavailable)throw e;}
    }
    return parse(await webText(safe),safe);
  }
  return {feedUrl,patreon,load};
}());
