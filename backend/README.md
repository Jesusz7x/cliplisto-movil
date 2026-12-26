# Descargador privado de ClipListo

La interfaz de GitHub Pages funciona por separado con archivos locales. Este servicio opcional ejecuta yt-dlp para enlaces públicos propios o autorizados. No requiere cookies ni tokens de Facebook.

## Conectar desde el iPhone

1. En Render crea un Blueprint para este repositorio con el archivo render.yaml de la rama main. Verifica que el plan sea gratuito antes de continuar. Si el proveedor solicita un pago, puedes cancelar y seguir usando Fotos.
2. Copia la URL HTTPS del servicio. En Environment consulta CLIP_KEY, generada al desplegar. Guárdala en tu gestor de contraseñas. No la publiques en GitHub ni la envíes por chat.
3. En Crear → Conectar servidor de descargas pega la URL y la clave. La app recuerda la dirección. Debes volver a introducir la clave al recargar.
4. Pega un enlace público y pulsa Importar video original. Revisa el archivo en el reproductor antes de compartirlo.

## Servidor propio

Desde el directorio backend, con Python 3.12, instala las dependencias con pip install -r requirements.txt y añade Deno al PATH para YouTube. Configura CLIP_KEY como secreto aleatorio privado de 32 bytes o más. Inicia uvicorn app:app --host 127.0.0.1 --port 8000 detrás de un proxy HTTPS con límites de solicitudes y sin registro de cabeceras. Permite solo tráfico de salida hacia redes públicas. Se admite una descarga simultánea. GET /health indica si hay clave. POST /video recibe JSON con el campo url y Authorization Bearer. Para las pruebas sin red instala pytest y httpx y ejecuta python -m pytest en este directorio.

## Límites

El servicio transmite el MP4 progresivo disponible con audio y tamaño conocido. No mezcla pistas, elimina logos, corta ni recodifica. Para TikTok acepta solo formatos de reproducción reconocidos. Rechaza variantes marcadas y no promete detectar marcas integradas en la imagen. Algunas plataformas restringen los centros de datos o entregan solo pistas separadas. El servidor, la conexión y Safari pueden imponer límites aunque ClipListo no fije un máximo de MB. La transferencia consume ancho de banda. Si un enlace falla, elige el archivo local. El análisis y las imágenes generadas requieren acceso a los modelos de Firebase del proyecto.
