window.Texts=(function(){
  'use strict';
  const words={
    library:['Podcasty','Podcasts'],web:['Patreon','Patreon'],language:['English','Čeština'],back:['← Zpět','← Back'],
    home:['Moje podcasty','My podcasts'],empty:['Přidej osobní RSS odkaz podcastu ze svého členství na Patreonu.','Add the personal podcast RSS link from your Patreon membership.'],
    add:['Přidat podcast','Add podcast'],save:['Načíst podcast','Load podcast'],rss:['Osobní RSS odkaz','Personal RSS link'],
    hint:['Na stránce tvůrce na Patreonu otevři Členství → Poslouchat v jiných podcastových aplikacích. Zkopírovaný odkaz zadej sem. Odkaz a pozice při přehrávání se ukládají jen v této TV.','On the creator’s Patreon page, open Membership → Listen in other podcast apps. Enter the link you copied. The link and your playback positions are saved on this TV.'],
    website:['Na Patreonu','On Patreon'],webHint:['Patreon se otevře přímo v aplikaci. K podcastům se vrátíš tlačítkem Zpět, případně aplikaci ukonči a znovu spusť. Pokud přihlášení přes Google nebo jinou službu nefunguje, zvol prohlížeč TV.','Patreon opens in this app. To return to podcasts, press Back or close and reopen the app. If Google or another sign-in provider doesn’t work here, choose the TV browser.'],
    account:['Přihlášení k Patreonu','Patreon sign-in'],signIn:['Přihlásit se v aplikaci','Sign in within the app'],browserSignIn:['Přihlásit se v prohlížeči TV ↗','Sign in using the TV browser ↗'],feed:['Moje příspěvky a videa','My feed and videos'],explore:['Objevit tvůrce','Discover creators'],memberships:['Správa členství','Manage memberships'],
    refresh:['Obnovit epizody','Refresh episodes'],remove:['Odebrat podcast','Remove podcast'],previous:['← Předchozí','← Previous'],next:['Další →','Next →'],
    episodes:['Epizody','Episodes'],none:['Tento kanál zatím neobsahuje zvukové epizody.','This feed has no audio episodes yet.'],
    play:['Přehrát','Play'],pause:['Pozastavit','Pause'],resume:['Pokračovat od {time}','Resume from {time}'],restart:['Od začátku','From the beginning'],episodeWeb:['Otevřít příspěvek ↗','Open post ↗'],
    unknown:['Epizoda bez názvu','Untitled episode'],unnamed:['Podcast bez názvu','Untitled podcast'],loading:['Načítám podcast…','Loading podcast…'],
    invalid:['Zadej úplný HTTPS odkaz podcastového RSS z Patreonu.','Enter the full HTTPS link to a Patreon podcast RSS feed.'],
    failed:['Podcast se nepodařilo načíst. Ověř připojení a aktuální RSS odkaz ve svém členství.','Couldn’t load the podcast. Check your connection and the current RSS link in your membership.'],
    audioError:['Zvuk se nepodařilo přehrát. Zkus obnovit seznam epizod.','Couldn’t play the audio. Try refreshing the episode list.'],
    webError:['Prohlížeč se nepodařilo otevřít.','Couldn’t open the browser.'],
    storageError:['Televize nemohla uložit změny. Zkontroluj volné místo.','The TV couldn’t save your changes. Check the available storage.'],
    confirm:['Odebrat „{title}“ a jeho uložené pozice z TV?','Remove “{title}” and its saved positions from this TV?'],keep:['Ponechat','Keep'],
    ended:['Přehráno','Finished'],ready:['Připraveno k přehrání','Ready to play']
  };
  let saved='';try{saved=localStorage.getItem('patreon.language');}catch(_){}
  function fromLocale(s){return /^(cs|ces|cze|sk|slk|slo)(?:[-_]|$)/i.test(s||'')?'cs':'en';}
  let lang=['cs','en'].includes(saved)?saved:fromLocale(navigator.language);
  function t(key,values){const val=words[key][lang==='cs'?0:1];return values?val.replace(/\{(\w+)\}/g,(_,name)=>String(values[name])):val;}
  return {t,get lang(){return lang;},switchLanguage(){lang=lang==='cs'?'en':'cs';saved=lang;try{localStorage.setItem('patreon.language',lang);}catch(_){}},
    device(ready){if(saved||!window.tizen||!tizen.systeminfo){ready();return;}
      let done=false;const finish=info=>{if(done)return;done=true;clearTimeout(timer);if(!saved&&info&&info.language)lang=fromLocale(info.language);ready();};
      const timer=setTimeout(()=>finish(),500);
      try{tizen.systeminfo.getPropertyValue('LOCALE',finish,()=>finish());}catch(_){finish();}
    }};
}());
