# 🎄 Juego de Navidad (Estética Animal Crossing)

Un mini-juego web interactivo listo para desplegar en **Vercel**, con estética acogedora estilo *Animal Crossing*, voz sintetizada tipo *Animalese*, efectos de sonido navideños, ruleta animada con físicas, mapa imprimible de tu casa y carta descargable.

## ✨ Personalizar tus regalos, mapa, dirección y carta

Todo el contenido personalizable está centralizado en un único archivo:

- **`src/config/giftConfig.ts`**:
  - `recipientName` y `senderName`: vuestros nombres.
  - `savedAddress`: la dirección que se revela en el paso 5 (*"En realidad no necesitamos tu dirección, ya lo hemos enviado a tu casa"*).
  - `gifts`: lista de regalos con título, subtítulo, ruta de imagen y color en la ruleta.
  - `houseMap`: ruta de la imagen del mapa de tu casa y texto del encabezado.
  - `letter`: texto completo de la carta navideña.
  - `dialogues`: frases del monito (`Noelito`).

### 📸 Dónde poner tus imágenes

1. **Fotos de los regalos**: colócalas en `public/assets/gifts/` (por ejemplo `regalo-1.jpg`, `regalo-2.jpg`, ...) y actualiza el campo `image` en `src/config/giftConfig.ts`.
2. **Mapa de tu casa**: colócalo en `public/assets/mapa-casa.png` (o `.jpg`) y actualiza `houseMap.image` en `src/config/giftConfig.ts`.

## 🚀 Desarrollo local y despliegue en Vercel

```bash
npm install
npm run dev
```

Para construir la versión de producción:

```bash
npm run build
```

Para subir a **Vercel**: sube este repositorio a GitHub e impórtalo directamente desde Vercel (detecta Vite automáticamente con `vercel.json`).
