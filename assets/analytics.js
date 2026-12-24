'use strict';
(function(){
  // A public Measurement ID is not a credential. Never load GA on previews, admin or localhost.
  const id='G-1K0R2TDGXR', host='fallousafricanhairbraiding.com';
  if(location.protocol!=='https:'||location.hostname!==host)return;
  const canonical=document.querySelector('link[rel="canonical"]')?.href;
  if(!canonical)return;
  const own=new URL(canonical);
  if(own.origin!=='https://'+host)return;
  const styles=new Set(['box-braids','knotless-braids','senegalese-twists','boho-braids','cornrows','fulani-braids','faux-locs','childrens-braids','custom-braiding']);
  // Exact campaign tuples only: no arbitrary URL values, click IDs or customer data.
  const campaigns={
    'google/organic':['gbp_post','gbp_profile'],
    'google/cpc':['search_local','search_knotless','search_boho','search_walkins','search_protective'],
    'bing/cpc':['search_local','search_knotless','search_boho','search_walkins','search_protective'],
    'instagram/social':['ig_bio','social_post','organic_video'],
    'facebook/social':['fb_profile','social_post','organic_video'],
    'tiktok/social':['tiktok_bio','social_post','organic_video'],
    'instagram/paid_social':['local_styles','local_walkins'],
    'facebook/paid_social':['local_styles','local_walkins'],
    'tiktok/paid_social':['local_styles','local_walkins'],
    'yelp/referral':['directory_profile'],
    'bing/organic':['directory_profile'],
    'salondiscover/referral':['directory_profile'],
    'loc8nearme/referral':['directory_profile']
  };
  const current=new URL(location.href), pageURL=new URL(own.origin+own.pathname);
  const keys=['utm_source','utm_medium','utm_campaign'];
  const campaignKey='fallous-campaign-v1';
  const validCampaign=v=>Array.isArray(v)&&v.length===3&&
    v.every(x=>typeof x==='string')&&
    Object.prototype.hasOwnProperty.call(campaigns,v[0]+'/'+v[1])&&
    campaigns[v[0]+'/'+v[1]].includes(v[2]);
  const incoming=keys.map(k=>current.searchParams.get(k));
  const referrer=(()=>{try{const ref=new URL(document.referrer);return ['https:','http:'].includes(ref.protocol)?ref.origin+'/':'';}catch{return ''}})();
  const fields={page_location:pageURL.href,page_referrer:referrer,page_title:document.title};
  const key='fallous-analytics-v1', disable='ga-disable-'+id;
  function clearCampaign(){try{sessionStorage.removeItem(campaignKey)}catch{}}
  function applyCampaign(){
    let values=validCampaign(incoming)?incoming:null;
    if(!values&&referrer===own.origin+'/'){
      try{const stored=JSON.parse(sessionStorage.getItem(campaignKey));if(validCampaign(stored))values=stored}catch{}
    }
    for(const k of keys)pageURL.searchParams.delete(k);
    if(values){
      keys.forEach((k,i)=>pageURL.searchParams.set(k,values[i]));
      try{sessionStorage.setItem(campaignKey,JSON.stringify(values))}catch{}
    }else clearCampaign();
    fields.page_location=pageURL.href;
  }
  const notice=document.getElementById('analytics-notice'), settings=document.getElementById('analytics-settings');
  const accept=document.getElementById('analytics-accept'), decline=document.getElementById('analytics-decline');
  if(!notice||!settings||!accept||!decline)return;
  let allowed=false, loaded=false, pageSent=false;
  window[disable]=true;
  const getChoice=()=>{try{return localStorage.getItem(key)}catch{return null}};
  const saveChoice=value=>{try{localStorage.setItem(key,value)}catch{}};
  function track(name,style){
    if(!allowed||!window.gtag)return;
    // Only fixed event names, canonical page metadata, and known style slugs are sent.
    window.gtag('event',name,{...fields,...(styles.has(style)?{braid_style:style}:{}),send_to:id});
  }
  function enable(){
    applyCampaign();allowed=true;window[disable]=false;
    if(!loaded){
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',id,{...fields,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
      loaded=true;
      const tag=document.createElement('script');
      tag.async=true;tag.referrerPolicy='strict-origin';
      tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.appendChild(tag);
    }
    if(!pageSent){track('page_view');pageSent=true;}
  }
  function clearCookies(){
    // Delete only first-party GA cookies, never other site data or user preferences.
    for(const pair of document.cookie.split(';')){
      const name=pair.split('=')[0].trim();
      if(!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name))continue;
      document.cookie=name+'=; Max-Age=0; path=/; Secure; SameSite=Lax';
      document.cookie=name+'=; Max-Age=0; path=/; domain=.'+host+'; Secure; SameSite=Lax';
    }
  }
  function disableAnalytics(){
    allowed=false;window[disable]=true;clearCookies();clearCampaign();
  }
  function choose(value){
    saveChoice(value);
    if(value==='allow')enable();
    else disableAnalytics();
    notice.hidden=true;
    if(notice.contains(document.activeElement))settings.focus({preventScroll:true});
  }
  settings.hidden=false;
  settings.addEventListener('click',()=>{notice.hidden=false;notice.scrollIntoView({block:'nearest'});decline.focus({preventScroll:true})});
  accept.addEventListener('click',()=>choose('allow'));
  decline.addEventListener('click',()=>choose('decline'));
  const choice=getChoice();
  // Direct Google Ads visitors need a genuine, optional choice, even on the focused checkout.
  const googleAdsLanding=validCampaign(incoming)&&incoming[0]==='google'&&incoming[1]==='cpc';
  if(choice==='allow')enable();
  else if(choice!=='decline'&&(own.pathname!=='/book/'||googleAdsLanding)){clearCampaign();notice.hidden=false;}
  else disableAnalytics();
  if(own.pathname==='/book/')for(const name of ['booking_availability_loaded','booking_time_selected','booking_confirmed']){
    document.addEventListener('fallous:'+name,()=>track(name));
  }
  document.addEventListener('click',event=>{
    if(!allowed)return;
    const el=event.target.closest?.('a,button');
    if(!el)return;
    if(el.id==='prepare-text'){track('quote_preview_click');return;}
    if(el.id==='copy-message'||el.id==='quick-copy'){track('sms_copy_click');return;}
    if(el.tagName!=='A')return;
    const href=el.getAttribute('href')||'';
    // Do not send any hrefs, message bodies, text content, form values or contact fields.
    if(href.startsWith('tel:')){track('call_click');return;}
    if(href.startsWith('sms:')){track('sms_click');return;}
    let link;try{link=new URL(href,own.origin)}catch{return;}
    if(link.origin==='https://www.google.com'&&link.pathname.startsWith('/maps/')){track('directions_click');return;}
    if(link.origin!==own.origin)return;
    if(link.pathname==='/book/'){track('booking_start',link.searchParams.get('style'));return;}
    if(link.pathname!=='/request-quote/')return;
    const style=link.searchParams.get('style');
    if(el.classList.contains('gallery-request'))track('gallery_inquiry',style);
    else track('quote_start',style);
  },true);
})();
