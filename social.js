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
 const snapshots=new Map(), cards=new Map()
 launcher.innerHTML=`
 <div class="row"><h1>Estudio</h1><button id="syncAll" class="link">Actualizar ↻</button></div>
 <div style="background:linear-gradient(130deg,#213b42,#1c2035);padding:18px;border-radius:20px">
 <small id="connections">0 de 3 cuentas conectadas</small>
 <strong style="display:block;font-size:34px;margin:6px 0" id="audience">—</strong>
 <small>Seguidores y suscriptores · suma sin deduplicar</small>
 <p id="syncNote" role="status">Conecta cada cuenta desde su tarjeta.</p>
 <button class="go" id="commonVideo">Preparar video para las tres redes</button>
 <input type="file" id="commonFile" hidden accept="video/mp4">
 <small id="commonStatus">Revisa cada destino antes de enviar.</small></div>
 <div id="accountCards"></div>
 <details class="panel" open><summary>Últimas publicaciones</summary>
 <select id="feedFilter" aria-label="Filtrar publicaciones"><option value="">Todas las redes</option><option value="youtube">YouTube</option><option value="facebook">Facebook</option><option value="tiktok">TikTok</option></select>
 <div id="socialFeed"></div></details>`
 const metric=(n,label)=>n==null?'':number(n)+' '+label
 function draw(){
   let total=0,counts=0,connected=0,rows=[]
   for(const [id,card] of cards){
     const s=snapshots.get(id)
     card.querySelector('small').textContent=s?.label||'Conectar cuenta →'
     if(!s?.active)continue
     connected++
     if(s.count!=null){total+=Number(s.count);counts++}
     if(!$('feedFilter').value||$('feedFilter').value===id)rows.push(...s.rows)
   }
   $('connections').textContent=connected+' de 3 cuentas conectadas · '+counts+' con cifra visible'
   $('audience').textContent=counts?number(total):'—'
   const feed=$('socialFeed')
   feed.textContent=rows.length?'':'Sin publicaciones disponibles para esta selección.'
   for(const row of rows.sort((a,b)=>b.time-a.time).slice(0,28)){
     const line=document.createElement('button'),label=document.createElement('small'),title=document.createElement('strong')
     line.style.cssText='display:block;background:transparent;text-align:left;border-radius:0;border-bottom:1px solid #ffffff18;padding:14px 0;overflow-wrap:anywhere'
     label.textContent=row.network+' · '+new Date(row.time).toLocaleDateString('es-SV')
     title.textContent=(row.title||'Ver publicación').slice(0,95)
     title.style.cssText='display:block;margin:5px 0'
     line.append(label,title,row.metrics)
     line.onclick=()=>{
       try{
         const url=new URL(row.url)
         if(url.protocol==='https:'&&/(^|\.)(facebook\.com|youtube\.com|tiktok\.com)$/.test(url.hostname)){
           window.open(url.href,'_blank','noopener,noreferrer');return
         }
       }catch{}
       window.openNetwork(row.id)
     }
     feed.append(line)
   }
 }
 const join=(...values)=>values.filter(Boolean).join(' · ')
 let fbRev=0,ttRev=0,tt=null
 async function facebook(){
   const rev=++fbRev
   try{
     const data=await window.pageSummary()
     if(rev!==fbRev)return
     if(!data)snapshots.delete('facebook')
     else snapshots.set('facebook',{active:true,count:data.count,label:join(data.name,metric(data.count,'seguidores'),data.posts?'':'Sin acceso a publicaciones'),
       rows:(data.posts||[]).map(p=>({id:'facebook',network:'Facebook',title:p.message,time:Date.parse(p.created_time),url:p.permalink_url,
         metrics:join(metric(p.reactions?.summary?.total_count,'reacciones'),metric(p.comments?.summary?.total_count,'comentarios'))}))})
   }catch{if(rev===fbRev)snapshots.set('facebook',{label:'Revisar permisos de Meta'})}
   draw()
 }
 window.addEventListener('clip-page',facebook)
 async function tiktok(){
   const rev=++ttRev
   try{
     const result=await window.tiktokRequest('summary')
     if(rev!==ttRev)return
     tt=result
     const u=tt.user,label=join(u.display_name,metric(u.follower_count,'seguidores'),metric(u.likes_count,'Me gusta'),tt.videos?'':'Sin acceso a videos')
     snapshots.set('tiktok',{active:true,count:u.follower_count,label,rows:(tt.videos||[]).map(p=>({
       id:'tiktok',network:'TikTok',title:p.title,url:p.share_url,time:p.create_time*1000,
       metrics:join(metric(p.view_count,'vistas'),metric(p.like_count,'Me gusta'),metric(p.comment_count,'comentarios'))}))})
     $('ttInfo').textContent=label
     $('ttAuth').hidden=true
   }catch(e){
     if(rev!==ttRev)return
     tt=null;snapshots.delete('tiktok');$('ttInfo').textContent=e.message
   }
   $('ttUpload').hidden=!tt?.upload;$('ttLogout').hidden=!tt
   draw()
 }
 $('feedFilter').onchange=draw
 $('commonVideo').onclick=()=>$('commonFile').click()
 $('commonFile').onchange=e=>{
   const file=e.target.files[0];e.target.value=''
   if(!file)return
   if(file.type!=='video/mp4')return note('Elige un MP4 compatible con las tres redes.')
   if(!confirm('Preparar '+file.name+' en las tres redes y reemplazar sus borradores actuales. ¿Continuar?'))return
   for(const [id,d] of pages){d.file=file;$('asset-'+id).textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' MB'}
   for(const id of ['socialTitle','socialDesc','socialFB','socialTik','kids','when'])$(id).value=''
   $('privacy').value='private'
   $('commonStatus').textContent=file.name+' · Abre cada tarjeta para editar y enviar. Nada publicado.'
 }
 $('syncAll').onclick=async()=>{
   $('syncAll').disabled=true;$('syncNote').textContent='Consultando las cuentas…'
   try{
     await Promise.allSettled([facebook(),tiktok(),token?refreshYT():null])
     $('syncNote').textContent='Consulta · '+new Date().toLocaleTimeString('es-SV')+' · Revisa las tarjetas para ver el estado.'
   }finally{$('syncAll').disabled=false}
 }
 home.prepend(launcher)
 const pages=new Map()
 const configs=[
 ['youtube','YouTube','Canal, contenido y rendimiento','#ff8889','#4b232e',`
 <div class="panel">
 <a id="studioLink" href="https://studio.youtube.com/" target="_blank" rel="noreferrer">YouTube Studio ↗</a>
 <button id="channel">Conectar con Google</button><p id="stats"></p>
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
 <div class="panel">
 <button id="ttLogin">Conectar TikTok</button>
 <a hidden id="ttAuth" target="_blank" rel="noreferrer">Autorizar en TikTok ↗</a>
 <p id="ttInfo" role="status">La sesión dura hasta que venza el acceso o se reinicie el servidor.</p>
 <button id="ttReload">Actualizar cuenta</button><button hidden id="ttLogout">Desconectar del servidor</button>
 <a href="https://www.tiktok.com/tiktokstudio" target="_blank" rel="noreferrer">TikTok Studio ↗</a>
 <p>Prepara tu publicación aquí y confírmala en TikTok.</p></div>`,` <label>Texto y hashtags<textarea rows="4" id="socialTik"></textarea></label>
 <button id="copyTik">Copiar texto</button>
 <button class="go" hidden id="ttUpload">Enviar borrador por API</button><button id="shareTik">Compartir original</button>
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
   $('accountCards').append(card);cards.set(key,card)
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
 $('ttLogin').onclick=async()=>{
   $('ttAuth').hidden=true
   try{
     const {url}=await window.tiktokRequest('login')
     if(new URL(url).origin!=='https://www.tiktok.com')throw Error('Inicio de sesión inválido.')
     $('ttAuth').href=url;$('ttAuth').hidden=false
     $('ttInfo').textContent='Pulsa Autorizar y después vuelve a esta pantalla y actualiza tu cuenta.'
   }catch(e){$('ttInfo').textContent=e.message}
 }
 $('ttReload').onclick=tiktok
 $('ttLogout').onclick=async()=>{
   try{
     await window.tiktokRequest('logout');ttRev++;tt=null;snapshots.delete('tiktok')
     $('ttLogout').hidden=$('ttUpload').hidden=$('ttAuth').hidden=true;$('ttInfo').textContent='Sesión eliminada de ClipListo.';draw()
   }catch(e){$('ttInfo').textContent=e.message}
 }
 $('ttUpload').onclick=async()=>{
   const file=pages.get('tiktok').file,msg=$('tikMsg')
   if(!tt?.upload||!file||file.type!=='video/mp4'||file.size>33554432)return msg.textContent='Actualiza la cuenta y elige un MP4 de hasta 32 MiB.'
   if(!confirm('¿Enviar '+file.name+' a la bandeja de '+tt.user.display_name+' por Render? El texto se pega al finalizar en TikTok.'))return
   $('ttUpload').disabled=true;msg.textContent='Enviando el borrador…'
   try{
     await window.tiktokRequest('upload?account='+encodeURIComponent(tt.account),file)
     msg.textContent='Video recibido. Copia el texto y revisa las notificaciones de TikTok para finalizar.'
   }catch(e){msg.textContent=e.message+' Revisa TikTok antes de repetir.'}
   finally{$('ttUpload').disabled=false}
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
 window.addEventListener('clip-account',()=>{if(window.clipAccount)tiktok()})
 draw()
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
     const summary=snapshots.get('youtube')
     if(summary){
       summary.rows=results.items.map(v=>({id:'youtube',network:'YouTube',time:Date.parse(v.snippet.publishedAt),title:v.snippet.title,
         url:'https://studio.youtube.com/video/'+encodeURIComponent(v.id)+'/edit',
         metrics:join(metric(v.statistics?.viewCount,'vistas'),metric(v.statistics?.likeCount,'Me gusta'),metric(v.statistics?.commentCount,'comentarios'))}))
       draw()
     }
     for(const video of results.items){
       const a=document.createElement('a'),small=document.createElement('small')
       a.textContent=video.snippet.title
       const views=video.statistics?.viewCount
       small.textContent=(views==null?'':number(views)+' vistas · ')+({private:'Privado',unlisted:'No listado',public:'Público'}[video.status.privacyStatus]||'')+' · Editar en Studio ↗'
       a.href='https://studio.youtube.com/video/'+encodeURIComponent(video.id)+'/edit'
       a.target='_blank';a.rel='noreferrer';a.append(small);list.append(a)
     }
   }catch{if(key===token){list.textContent='No se pudo leer el contenido. Renueva la conexión.';const s=snapshots.get('youtube');if(s){s.rows=[];s.label=$('stats').textContent+' · Sin acceso a videos';draw()}}}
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
 async function loadYT(key){
     const res=await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',{headers:{Authorization:'Bearer '+key}})
     if(!res.ok)throw Error()
     const ch=(await res.json()).items?.[0]
     if(!ch)return say('Esta cuenta no tiene un canal disponible.')
     token=key;name=ch.snippet.title
     channelId=ch.id;playlist=ch.contentDetails.relatedPlaylists.uploads
     $('studioLink').href='https://studio.youtube.com/channel/'+encodeURIComponent(channelId)
     $('analytics').hidden=$('reloadVideos').hidden=false

     const st=ch.statistics
     $('stats').textContent=name+' · '+(st.hiddenSubscriberCount?'':st.subscriberCount+' suscriptores · ')+st.viewCount+' vistas · '+st.videoCount+' videos'
     snapshots.set('youtube',{active:true,count:st.hiddenSubscriberCount?null:st.subscriberCount,label:$('stats').textContent,rows:[]})
     draw()
     await recent()
     connect.textContent='Renovar con Google'
     upload.disabled=false;say('Canal conectado.')

 }
 async function refreshYT(){
   if(connect.disabled||upload.disabled)return
   connect.disabled=upload.disabled=true
   try{await loadYT(token)}catch{token=null;snapshots.set('youtube',{label:'Renueva el acceso de Google'});draw();say('Renueva tu conexión.')}
   finally{connect.disabled=false;upload.disabled=!token}
 }
 connect.onclick=()=>window.clipStartYouTube()
 window.clipStartYouTube=async(supplied)=>{
   snapshots.delete('youtube');draw()
   connect.disabled=upload.disabled=true
   token=null;channelId=null;$('stats').textContent=$('videos').textContent=$('report').textContent='';$('analytics').hidden=$('reloadVideos').hidden=true;$('studioLink').href='https://studio.youtube.com/'
   try{
     const key=supplied||await window.authorizeChannel()
     if(!key)throw Error()
     await loadYT(key)
   }catch{say('No se pudo conectar. Revisa los permisos de Google y las ventanas emergentes de Safari.')}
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
