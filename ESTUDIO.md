# ClipListo · Estudio

La primera pantalla reúne las cifras de cuentas autorizadas. La audiencia suma seguidores y suscriptores visibles, sin deduplicar personas. El listado mezcla los últimos 8 videos de YouTube, 10 de TikTok y 10 publicaciones de Facebook. Actualizar consulta las cuentas y reemplaza los resultados en memoria.

## Conexiones

- Google. Habilitar YouTube Data API v3 y YouTube Analytics API en el proyecto OAuth de Firebase. Autorizar youtube.readonly y youtube.upload al conectar. yt-analytics.readonly se solicita para el informe de 28 días. Probar primero con visibilidad privada.
- Meta. Configurar META_APP_ID en Render con el ID público de la aplicación, autorizar pages_show_list, pages_read_engagement y pages_manage_posts y elegir la página. Para comentarios autorizar también pages_read_user_content y pages_manage_engagement.
- TikTok. Configurar Login Kit web, Display API y Content Posting API con user.info.basic, user.info.stats, video.list y video.upload. Registrar exactamente https://cliplisto-videos-9c2e.onrender.com/tiktok/callback y configurar TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET como secretos en Render. El servidor verifica la identidad de Google con Firebase. Solo la descarga remota y la IA privada mantienen el permiso adicional. En TikTok pulsar Conectar, Autorizar, regresar y actualizar. El servidor conserva la sesión en memoria de un solo proceso hasta su vencimiento, desconexión o reinicio. La desconexión local no revoca permisos en TikTok.
- Para enviar un borrador a TikTok usar MP4 de hasta 32 MiB. ClipListo lo transmite a través de Render. El texto se pega al finalizar en TikTok. Si la conexión se interrumpe, verificar la bandeja antes de repetir.

## Comprobación

Desplegar backend y web de la misma revisión. En Safari verificar inicio, actualización, selector de página, edición de cada borrador y permisos denegados. El botón de preparación reemplaza borradores solo tras confirmar. Al recargar se pierden los archivos seleccionados. Cada envío requiere su propia confirmación.
