# ClipListo · Estudio

La primera pantalla reúne las cifras de cuentas autorizadas. La audiencia suma seguidores y suscriptores visibles, sin deduplicar personas. El listado mezcla los últimos 8 videos de YouTube, 10 de TikTok y 10 publicaciones de Facebook. Actualizar consulta las cuentas y reemplaza los resultados en memoria.

## Conexiones de ClipListo Studio 5.2

En [Render](https://dashboard.render.com/web/srv-dco47vcipgvc73e8ipng/env) mantener CLIP_KEY privada y estable. Añadir cada par de credenciales de aplicación como variables secretas. No guardar secretos en GitHub ni pegarlos en el chat. Registrar cada dirección de retorno exacta en su consola.

| Red | Variables en Render | Dirección de retorno HTTPS |
| --- | --- | --- |
| [Google Cloud](https://console.cloud.google.com/auth/clients) | YOUTUBE_CLIENT_ID y YOUTUBE_CLIENT_SECRET | https://cliplisto-videos-9c2e.onrender.com/oauth/youtube/callback |
| [Meta Developers](https://developers.facebook.com/apps/) | META_APP_ID y META_APP_SECRET | https://cliplisto-videos-9c2e.onrender.com/oauth/facebook/callback |
| [TikTok Developers](https://developers.tiktok.com/apps/) | TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET | https://cliplisto-videos-9c2e.onrender.com/oauth/tiktok/callback |

- Google. Cliente web OAuth, YouTube Data API v3 y YouTube Analytics API. Solicitar youtube.readonly, youtube.upload, youtube.force-ssl y yt-analytics.readonly. El botón de sesión temporal usa Firebase. Para el acceso tras cerrar la app, usar Mantener YouTube conectado.
- Facebook Login para web. Solicitar pages_show_list, pages_read_engagement, pages_manage_posts, pages_read_user_content y pages_manage_engagement. Elegir la página que se desea administrar. La bandeja usa esa página. Cuando caduque el permiso se debe volver a iniciar sesión.
- TikTok Login Kit web, Display API y Content Posting API. Solicitar user.info.basic, user.info.stats, video.list y video.upload. Se admiten borradores MP4 de hasta 32 MiB. Finalizar y responder en TikTok. Las aprobaciones dependen de cada plataforma.

## Seguridad y pruebas

Solo usuarios verificados con Google. Completar la redirección en la misma pestaña. Durante el inicio de sesión el servidor conserva el estado en un proceso por diez minutos y el código por tres minutos. Si se reinicia durante el flujo, repetirlo. El navegador almacena un permiso cifrado vinculado al usuario y la red. Los tokens de renovación se procesan en el servidor. Google y TikTok pueden renovar el acceso si el proveedor lo permite. Al eliminar datos locales, cambiar de navegador o rotar CLIP_KEY hay que reconectar. Cerrar sesión conserva las conexiones para el mismo usuario. Desconectar borra el permiso de este navegador. Para revocar completamente el acceso, retirarlo en la plataforma original.

Validar en Safari con cuentas de prueba autorizadas. Verificar retorno, recarga, desconexión y cambio de usuario antes de publicar. Cada envío y respuesta requiere confirmación. La importación remota y la IA privada siguen protegidas por el permiso adicional del servidor.
