# Descargador privado de ClipListo

La interfaz de GitHub Pages funciona por separado con archivos locales. Este servicio opcional ejecuta yt-dlp para enlaces públicos propios o autorizados. No requiere cookies ni tokens de Facebook.

## Conectar desde el iPhone

1. En Render crea un Blueprint para este repositorio con el archivo render.yaml de la rama main. Verifica que el plan sea gratuito antes de continuar. Si el proveedor solicita un pago, puedes cancelar y seguir usando Fotos.
2. Copia la URL HTTPS del servicio. En Environment consulta CLIP_KEY, generada al desplegar. Guárdala en tu gestor de contraseñas. No la publiques en GitHub ni la envíes por chat.
3. Entra en ClipListo con Google. En Crear → Acceso al servidor pega CLIP_KEY y pulsa Guardar acceso. El destino está fijado en studio.js. Si despliegas otro servicio, actualiza defaultServer.
4. El permiso local solo sirve con un token de Google válido de la misma cuenta de Firebase. Cerrar sesión limpia la pantalla y conserva el permiso. Usa Olvidar acceso para retirarlo de este navegador. Cambiar CLIP_KEY en Render invalida todos los permisos emitidos con la clave anterior.

## API

POST /access requiere el token de Firebase en Authorization Bearer y la clave en X-Clip-Key. POST /video requiere el mismo tipo de token, el permiso en X-Clip-Access y un JSON con el campo url. No registres cabeceras en el proxy. Para las pruebas locales ejecuta pytest en backend con httpx y las dependencias instaladas.

## Límites

El servicio transmite el MP4 progresivo disponible con audio y tamaño conocido. No mezcla pistas, elimina logos, corta ni recodifica. Para TikTok acepta solo formatos de reproducción reconocidos. Rechaza variantes marcadas y no promete detectar marcas integradas en la imagen. Algunas plataformas restringen los centros de datos o entregan solo pistas separadas. El servidor, la conexión y Safari pueden imponer límites aunque ClipListo no fije un máximo de MB. La transferencia consume ancho de banda. Si un enlace falla, elige el archivo local. El análisis y las imágenes generadas requieren acceso a los modelos de Firebase del proyecto.

## OpenAI opcional

Configura OPENAI_API_KEY como secreto de Render, nunca en GitHub Pages. Ajustes permite verificar su presencia sin llamar a OpenAI. /ai exige el mismo permiso de servidor que /video. El uso de todos los navegadores autorizados se factura al proyecto de esa clave. Usa una clave de proyecto dedicada y supervisa el consumo. Los modelos de texto e imagen se pueden ajustar mediante OPENAI_TEXT_MODEL y OPENAI_IMAGE_MODEL. El contexto importado solo se adjunta cuando se activa. Los fotogramas locales sin IA no consumen API.
