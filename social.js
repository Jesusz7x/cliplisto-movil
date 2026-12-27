(()=>{
 const style=document.createElement('style')
 style.textContent=`
 .networkCard{display:flex;justify-content:space-between;text-align:left;background:linear-gradient(110deg,var(--tint),#181e2b);border:1px solid #ffffff18;padding:15px;border-radius:16px;margin:9px 0;gap:12px}
 .networkCard strong{display:block;font-size:17px;color:white}
 .networkCard small{display:block;font-weight:400;margin-top:4px;color:#d4dae6}
 .networkCard b,.networkPage h1,.networkPage a{color:var(--accent)}
 .networkPage{overflow-wrap:anywhere}
 .networkPage label{display:block;margin:14px 0}
 .networkPage a{display:block;padding:12px 0;text-decoration:none}
 .networkPage h2{font-size:19px}
 .networkPage .go{background:var(--accent);color:#10131c}
 .networkPage summary{font-weight:700;cursor:pointer}
 #videos a{border-top:1px solid #ffffff20;color:white}
 #videos small{display:block;margin-top:6px;color:#b7c6d9}
 `
 document.head.append(style)
 const home=document.querySelector('section'),launcher=document.createElement('div')
 launcher.innerHTML='<h2 style="font-size:19px;margin:12px 0">Mis canales</h2>'
 home.prepend(launcher)
 const pages=new Map()
 const configs=[
 ['youtube','YouTube','Canal, contenido y rendimiento','#ff8889','#4b232e',`
 <div class="panel">
 <a id="studioLink" href="https://studio.youtube.com/" target="_blank" rel="noreferrer">YouTube Studio ↗</a>
 <button id="channel">Conectar mi canal</button><p id="stats"></p>
 <button id="analytics" hidden>Consultar últimos 28 días</button>
 <p role="status" id="report"></p></div>
 <details class="panel" open><summary>Contenido reciente</summary><p id="videos">Conecta tu canal para ver tus videos.</p>
 <button id="reloadVideos" hidden>Actualizar videos</button></details>`,` <label>Título<input id="socialTitle" maxlength="100"></label>
 <label>Descripción<textarea rows="4" id="socialDesc"></textarea></label>
 <label>Visibilidad<select id="privacy"><option value="private">Privado</option><option value="unlisted">No listado</option><option value="public">Público</option></select></label>
 <label>Público infantil<select id="kids"><option value="">Seleccionar…</option><option value="yes">Creado para niños</option><option value="no">No creado para niños</option></select></label>
 <button class="go" id="uploadYT" disabled>Revisar y subir original</button>
 <progress hidden id="meter" style="width:100%"></progress>
 <p role="status" id="ytMsg"></p><div id="receipt"></div>
`,['ytTitle','ytDesc'],['socialTitle','socialDesc']],
 ['tiktok','TikTok','Video, hashtags y TikTok Studio','#65f1e6','#124044',`
 <div class="panel"><a href="https://www.tiktok.com/tiktokstudio" target="_blank" rel="noreferrer">TikTok Studio ↗</a>
 <p>Prepara tu publicación aquí y confírmala en TikTok.</p></div>`,` <label>Texto y hashtags<textarea rows="4" id="socialTik"></textarea></label>
 <button id="copyTik">Copiar texto</button>
 <button class="go" id="shareTik">Compartir original</button>
 <p id="tikMsg" role="status">Elige TikTok en Compartir y termina la publicación en la app.</p>
 <a href="https://www.tiktok.com/tiktokstudio/upload" target="_blank" rel="noreferrer">Abrir TikTok Studio ↗</a>
`,['ttText'],['socialTik']],
 ['facebook','Facebook','Página, Reels y comentarios','#85baff','#16365c',`
 <div class="panel"><button id="goComments">Gestionar comentarios</button>
 <a href="https://business.facebook.com/latest/insights" target="_blank" rel="noreferrer">Estadísticas en Meta ↗</a></div>`,`
 <label>Texto del Reel<textarea rows="4" id="socialFB"></textarea></label>`,['topic'],['socialFB']]
 ]
 for(const [key,name,caption,color,tint,overview,form,from,to] of configs){
   const page=document.createElement('div'),card=document.createElement('button')
   card.className='networkCard';page.className='networkPage'
   card.style.cssText=page.style.cssText='--accent:'+color+';--tint:'+tint
   card.innerHTML='<span><strong>'+name+'</strong><small>'+caption+'</small></span><b>→</b>'
   card.onclick=()=>window.openNetwork(key)
   launcher.append(card)
   page.hidden=true;page.id='page-'+key
   page.innerHTML=`<button class="link" id="back-${key}">← Mis canales</button>
   <h1>${name}</h1>${overview}
   <div class="panel"><h2>${key==='facebook'?'Nuevo Reel':'Subir video'}</h2>
   <p id="asset-${key}">Sin video seleccionado</p>
   <input hidden type="file" accept="video/*" id="file-${key}">
   <button id="pick-${key}">Elegir video</button>
   <button class="link" id="use-${key}">Usar video y textos del editor</button>
   ${form}</div>`
   home.before(page)
   const draft={page,file:null}
   pages.set(key,draft)
   if(key==='facebook'){window.fbDraft=draft;page.append($('metaPublisher'))}
   const paint=()=>{$('asset-'+key).textContent=draft.file.name+' · '+(draft.file.size/1048576).toFixed(1)+' MB'}
   $('back-'+key).onclick=()=>tab(0)
   $('pick-'+key).onclick=()=>$('file-'+key).click()
   $('file-'+key).onchange=e=>{
     const file=e.target.files[0]
     if(!file)return
     draft.file=file;e.target.value='';paint()
     if(key==='youtube'){$('privacy').value='private';$('kids').value=''}
     if(key==='facebook')$('when').value=''
   }
   draft.import=()=>{
     if(!source)return note('Elige un video en el editor primero.')
     if((draft.file||to.some(id=>$(id).value))&&!confirm('¿Reemplazar este borrador con el video y los textos del editor?'))return
     draft.file=source;paint()
     to.forEach((id,i)=>$(id).value=$(from[i]).value)
     if(key==='youtube'){$('privacy').value='private';$('kids').value=''}
     if(key==='facebook')$('when').value=''
   }
   $('use-'+key).onclick=draft.import
 }
 const shortcuts=document.createElement('div')
 $('saveOriginal').after(shortcuts)
 for(const [key,name] of configs){
   const b=document.createElement('button')
   b.className='link';b.textContent='Preparar en '+name+' →'
   b.onclick=()=>window.openNetwork(key,true);shortcuts.append(b)
 }
 window.closeNetwork=()=>{
   for(const draft of pages.values())draft.page.hidden=true
   if(pages.has(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)
 }
 function show(key){
   v.pause();$('out').pause()
   document.querySelectorAll('section').forEach(s=>s.hidden=true)
   buttons.forEach(b=>b.classList.remove('on'))
   for(const [id,draft] of pages)draft.page.hidden=id!==key
   window.scrollTo(0,0)
 }
 window.openNetwork=(key,copy=false)=>{
   if(location.hash!=='#'+key)history.pushState(null,'','#'+key)
   show(key)
   if(copy)pages.get(key).import()
 }
 function route(){
   const key=location.hash.slice(1)
   if(pages.has(key))show(key)
   else tab(key==='comentarios'?4:0)
 }
 window.addEventListener('popstate',route)
 if(pages.has(location.hash.slice(1)))route()
  $('goComments').onclick=()=>tab(4)
 $('copyTik').onclick=async()=>{
   try{await navigator.clipboard.writeText($('socialTik').value);$('tikMsg').textContent='Texto copiado. Pégalo en TikTok.'}
   catch{$('socialTik').select();$('tikMsg').textContent='Copia el texto seleccionado.'}
 }
 $('shareTik').onclick=async()=>{
   const file=pages.get("tiktok").file
   if(!file)return $('tikMsg').textContent='Elige un video primero.'
   try{
     if(navigator.canShare?.({files:[file]})){
       await navigator.share({files:[file]})
       $('tikMsg').textContent='Verifica en TikTok si completaste la publicación.'
     }else{
       const a=document.createElement('a')
       a.download=file.name;a.href=URL.createObjectURL(file);a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),60000)
       $('tikMsg').textContent='Sube el archivo descargado desde TikTok Studio.'
     }
   }catch{$('tikMsg').textContent='No se completó el envío.'}
 }
 let channelId,playlist
 async function queryYT(path,key){
   const r=await fetch(path,{headers:{Authorization:'Bearer '+key}})
   if(!r.ok)throw Error()
   return r.json()
 }
 const api='https://www.googleapis.com/youtube/v3/'
 const number=n=>Number(n).toLocaleString('es-SV')
 async function recent(){
   const key=token,list=$('videos')
   list.textContent='Cargando videos…'
   try{
     const data=await queryYT(api+'playlistItems?part=contentDetails&maxResults=8&playlistId='+encodeURIComponent(playlist),key)
     const ids=data.items.map(x=>x.contentDetails.videoId)
     const results=ids.length?await queryYT(api+'videos?part=snippet,statistics,status&id='+encodeURIComponent(ids.join(',')),key):{items:[]}
     if(key!==token)return
     list.textContent=results.items.length?'':'Sin videos disponibles.'
     for(const video of results.items){
       const a=document.createElement('a'),small=document.createElement('small')
       a.textContent=video.snippet.title
       const views=video.statistics?.viewCount
       small.textContent=(views==null?'':number(views)+' vistas · ')+({private:'Privado',unlisted:'No listado',public:'Público'}[video.status.privacyStatus]||'')+' · Editar en Studio ↗'
       a.href='https://studio.youtube.com/video/'+encodeURIComponent(video.id)+'/edit'
       a.target='_blank';a.rel='noreferrer';a.append(small);list.append(a)
     }
   }catch{if(key===token)list.textContent='No se pudo leer el contenido. Renueva la conexión.'}
 }
 $('reloadVideos').onclick=recent
 $('analytics').onclick=async()=>{
   const out=$('report'),id=channelId
   $('analytics').disabled=true;out.textContent='Consultando YouTube Analytics…'
   try{
     const key=await window.authorizeChannel(true)
     if(!key)throw Error()
     const day=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10)
     const params=new URLSearchParams({ids:'channel=='+id,startDate:day(28),endDate:day(1),metrics:'views,estimatedMinutesWatched,subscribersGained,subscribersLost'})
     const result=await queryYT('https://youtubeanalytics.googleapis.com/v2/reports?'+params,key)
     if(id!==channelId)return
     const row=result.rows?.[0]
     out.textContent=row?number(row[0])+' vistas · '+number(Math.round(row[1]/60*10)/10)+' h de reproducción · '+number(row[2]-row[3])+' suscriptores netos. Los datos recientes pueden tardar.':'Sin datos para este período.'
   }catch{out.textContent='No se pudo consultar el informe. Revisa el permiso de lectura y YouTube Analytics API.'}
   finally{$('analytics').disabled=false}
 }
 let token,name
 const connect=$('channel'),upload=$('uploadYT'),meter=$('meter')
 const say=t=>$('ytMsg').textContent=t
 connect.onclick=async()=>{
   connect.disabled=upload.disabled=true
   token=null;channelId=null;$('stats').textContent=$('videos').textContent=$('report').textContent='';$('analytics').hidden=$('reloadVideos').hidden=true;$('studioLink').href='https://studio.youtube.com/'
   try{
     const key=await window.authorizeChannel()
     if(!key)throw Error()
     const res=await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',{headers:{Authorization:'Bearer '+key}})
     if(!res.ok)throw Error()
     const ch=(await res.json()).items?.[0]
     if(!ch)return say('Esta cuenta no tiene un canal disponible.')
     token=key;name=ch.snippet.title
     channelId=ch.id;playlist=ch.contentDetails.relatedPlaylists.uploads
     $('studioLink').href='https://studio.youtube.com/channel/'+encodeURIComponent(channelId)
     $('analytics').hidden=$('reloadVideos').hidden=false
     recent()
     const st=ch.statistics
     $('stats').textContent=name+' · '+(st.hiddenSubscriberCount?'':st.subscriberCount+' suscriptores · ')+st.viewCount+' vistas · '+st.videoCount+' videos'
     connect.textContent='Renovar conexión'
     upload.disabled=false;say('Canal conectado.')
   }catch{say('No se pudo conectar. Revisa las ventanas emergentes, el consentimiento de Google y YouTube Data API v3.')}
   finally{connect.disabled=false}
 }
 upload.onclick=async()=>{
   const file=pages.get("youtube").file,title=$('socialTitle').value.trim(),description=$('socialDesc').value,privacyStatus=$('privacy').value,kids=$('kids').value
   if(!file?.size||!token||!title||!kids)return say('Selecciona el video, completa el título e indica si es para niños.')
   if(!confirm([name,file.name,title,$('privacy').selectedOptions[0].textContent,$('kids').selectedOptions[0].textContent,'¿Subir el original a YouTube?'].join('\n')))return
   upload.disabled=connect.disabled=true
   say('Preparando envío. Mantén abierta la app.')
   try{
     const type=file.type||'application/octet-stream'
     const res=await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',{
       method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','X-Upload-Content-Type':type,'X-Upload-Content-Length':String(file.size)},
       body:JSON.stringify({snippet:{title,description},status:{privacyStatus,selfDeclaredMadeForKids:kids==='yes'}})
     })
     if(res.status===401){token=null;return say('Renueva la conexión con YouTube.')}
     if(!res.ok)return say('YouTube rechazó el inicio de carga ('+res.status+'). Revisa los permisos, el texto y la cuota.')
     const url=new URL(res.headers.get('Location'))
     if(url.protocol!=='https:'||!url.hostname.endsWith('.googleapis.com'))throw Error()
     meter.hidden=false;meter.value=0
     const video=await new Promise((resolve,reject)=>{
       const req=new XMLHttpRequest()
       req.open('PUT',url.href);req.responseType='json'
       req.setRequestHeader('Content-Type',type)
       req.upload.onprogress=e=>{meter.value=e.loaded/file.size;say('Enviando '+file.name+' · '+Math.round(meter.value*100)+' %')}
       req.onload=()=>req.status>=200&&req.status<300&&req.response?.id?resolve(req.response):reject()
       req.onerror=req.onabort=reject
       req.send(file)
     })
     const a=document.createElement('a')
     a.textContent=title+' · '+(video.status?.privacyStatus||'revisar visibilidad')
     a.href='https://youtu.be/'+encodeURIComponent(video.id);a.target='_blank';a.rel='noreferrer'
     $('receipt').prepend(a,document.createElement('br'))
     say('YouTube recibió el video. Revisa el procesamiento en Studio.')
   }catch{say('Sin confirmación. Comprueba YouTube Studio antes de repetir.')}
   finally{meter.hidden=true;connect.disabled=false;upload.disabled=!token}
 }
})()
