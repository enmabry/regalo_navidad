export interface GiftItem {
  id: string;
  editionNumber: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  /** Ruta dentro de /public */
  image: string;
  /** Texto cortito que aparece en el gajo de la ruleta */
  wheelLabel: string;
  /** Símbolo minimalista para el gajo */
  symbol: string;
  /** Color tomado directamente de la paleta Editorial Navideño */
  wheelColor: string;
  /** Color de texto en ese gajo */
  textColor: string;
}

export interface DeliveryButtonOption {
  id: string;
  label: string;
  sublabel: string;
  monitoQuip: string;
}

export const giftConfig = {
  // 👤 Nombres personalizables
  recipientName: 'Victoria',
  senderName: 'El Guardián de la Navidad',
  characterName: 'Noelito',

  // 🏠 Dirección guardada que se revela en el paso 5
  savedAddress: 'En nuestra casita · Habitación del Guardián de la Navidad',

  // 🎁 Los 6 regalos reales con fotos optimizadas y descripciones bonitas con juego de palabras
  firstSpinGiftIndex: 0,
  gifts: [
    {
      id: 'regalo-1',
      editionNumber: 'N.º 01',
      categoryLabel: 'Cerámica & Hogar',
      title: 'Taza Casita DIY',
      subtitle:
        'Para que pintes tus mañanas de colores… y te sientas como en taza (perdón, en casa) en cada sorbo de chocolate caliente.',
      image: './assets/gifts/regalo-1.jpg',
      wheelLabel: 'Taza DIY',
      symbol: '✦',
      wheelColor: '#2A5748',
      textColor: '#FAF7F2',
    },
    {
      id: 'regalo-2',
      editionNumber: 'N.º 02',
      categoryLabel: 'Belleza · Edición Rojo',
      title: 'Cofre KIKO Milano',
      subtitle:
        'Para que sigas dejando huella y algún que otro besito marcado… porque tú ya brillas sola, pero KIKO quiso sumarse a la fiesta.',
      image: './assets/gifts/regalo-2.jpg',
      wheelLabel: 'KIKO Milano',
      symbol: '✧',
      wheelColor: '#B81D24',
      textColor: '#FAF7F2',
    },
    {
      id: 'regalo-3',
      editionNumber: 'N.º 03',
      categoryLabel: 'Terciopelo & Lazo',
      title: 'Joyero de Terciopelo',
      subtitle:
        'Suave por fuera, coqueto por dentro y atado con lazo rosa… un joyero a la altura de tus tesoros, aunque la verdadera joya seas tú.',
      image: './assets/gifts/regalo-3.jpg',
      wheelLabel: 'Joyero Lazo',
      symbol: '🎀',
      wheelColor: '#681326',
      textColor: '#F0B7C5',
    },
    {
      id: 'regalo-4',
      editionNumber: 'N.º 04',
      categoryLabel: 'Estudio & Color',
      title: 'Pasteles al Óleo',
      subtitle:
        'Doce colores para dar rienda suelta a tu lado artista… porque ya pintas bonito todo lo que tocas, y estos son los únicos pasteles que nunca se acaban.',
      image: './assets/gifts/regalo-4.jpg',
      wheelLabel: 'Pasteles',
      symbol: '✶',
      wheelColor: '#DFC7AD',
      textColor: '#26201E',
    },
    {
      id: 'regalo-5',
      editionNumber: 'N.º 05',
      categoryLabel: 'Porcelana & Oro',
      title: 'Platito Estrellas & Lazo',
      subtitle:
        'No será el plato fuerte de la cena, pero sí el más brillante: un cielo de estrellitas con lazo dorado para guardar tus pequeños tesoros.',
      image: './assets/gifts/regalo-5.jpg',
      wheelLabel: 'Platito',
      symbol: '✴',
      wheelColor: '#FAF7F2',
      textColor: '#681326',
    },
    {
      id: 'regalo-6',
      editionNumber: 'N.º 06',
      categoryLabel: 'Colección de Favoritos',
      title: 'Diario de Recetas',
      subtitle:
        'Para guardar tus platos estrella y cocinar mil recuerdos juntos… aunque nuestra receta favorita ya la tenemos dominada a fuego lento.',
      image: './assets/gifts/regalo-6.jpg',
      wheelLabel: 'Recetario',
      symbol: '❖',
      wheelColor: '#F0B7C5',
      textColor: '#681326',
    },
  ] as GiftItem[],

  // 📮 Los 3 botoncitos del paso 5 ("¿A dónde enviamos tu premio?")
  deliveryButtons: [
    {
      id: 'casa',
      label: 'A mi casa',
      sublabel: 'Entrega directa',
      monitoQuip: 'Excelente elección. Escribe tu dirección aquí abajo para preparar la etiqueta.',
    },
    {
      id: 'trineo',
      label: 'Correo Exprés',
      sublabel: 'Sello navideño',
      monitoQuip: '¡Envío urgente con lacre y lazo de terciopelo! Pon tu dirección abajo.',
    },
    {
      id: 'vip',
      label: 'Entrega VIP',
      sublabel: 'Con dedicatoria',
      monitoQuip: 'Servicio de edición limitada para Victoria. Anota tu dirección por aquí.',
    },
  ] as DeliveryButtonOption[],

  // 🗺️ Mapa real de tu casa + PDF listo para imprimir (paso 6)
  houseMap: {
    image: './assets/mapa-casa.png',
    pdfUrl: './assets/mapa-navidad.pdf',
    title: 'Mapa del Tesoro Navideño',
    subtitle: 'Sigue la X en la Habitación del Guardián de la Navidad para encontrar tu caja',
    footerNote: 'Ofrenda N.º 01 · Plano oficial en PDF listo para imprimir en A4',
  },

  // 🧾 "Factura Obligatoria" que en realidad es la carta Ex-Libris Astronómico del Solsticio
  letter: {
    pdfUrl: './assets/factura-navidad.pdf',
    invoiceCode: 'FAC-2112 · SOLSTICIO',
    solsticeKicker: 'SOLSTICIO DE INVIERNO · XXI DE DICIEMBRE',
    forLine: 'Para Victoria',
    dropCapLetter: 'H',
    firstParagraphRest:
      'oy es literalmente 21 de diciembre, el solsticio de invierno: el instante en que el sol parece detenerse en su punto más bajo. Durante siglos, las sociedades antiguas respondieron a la noche más larga con gestos casi absurdos: encender fuego, compartir comida y entregarse pequeños detalles para convencer a la luz de que volviera.',
    secondParagraph:
      'Siguiendo esa misma lógica absurda y un poco idiota, hoy me he alarmado ante el invierno y he decidido hacerle una ofrenda a ese ser tan majestuoso que resultas ser tú. Porque, aunque el sol esté en su punto más bajo, tú sigues siendo mi sol, mi luna y mi todo.',
    closingPhrase:
      'Te amo mucho, Victoria; esto es solo un pequeño detalle comparado con todo lo que te quiero dar.',
    signatureHint: 'Solsticio de Invierno · Firma a mano',
    colophon: 'OFRENDA N.º 01 · COLECCIÓN DE FAVORITOS',
  },

  // 🚨 Avisos graciosos e insistentes de "IMPORTANTE: Tienes que imprimir la factura"
  invoiceUrgentNotices: [
    '⚠️ IMPORTANTE: Esta factura HAY que imprimirla obligatoriamente antes de recoger los regalos.',
    '🧾 AVISO OFICIAL DE NAVIDAD: ¡No te olvides de imprimir la factura! Sin factura impresa el trámite queda incompleto.',
    '📌 RECORDATORIO URGENTE: Tienes que imprimir la factura (sí o sí, por protocolo navideño estricto).',
    '⚠️ DEPARTAMENTO DE OFRENDAS: Imprime tu factura en papel — es el documento más importante del envío.',
  ],

  // 💬 Diálogos del monito en cada paso
  dialogues: {
    welcome1: '¡Hola! Bienvenida al juego de Navidad.',
    welcome2:
      'He preparado una ruleta muy especial con tu Colección de Navidad. ¿Desatamos la suerte y probamos tu primer giro?',
    afterFirstWin:
      '¡Qué preciosidad te ha tocado! Oye… entre tú y yo, ¿quieres otro intento?',
    insist1: '¿Segura? ¿Estás segura de que quieres otro intento?',
    insist2:
      '¿Segura, segura? Piénsalo bien eh… ¿de verdad quieres otro intento más? Mira que esta ruleta a veces pierde los modales…',
    insistDeclineTease:
      '¡Venga ya, no me engañes! Si se te nota en la sonrisa que quieres volver a girar.',
    grantSecondAttempt:
      '¡Jajaja vale, vale! Qué insistente… Aquí tienes tu segundo intento. ¡Dale con ganas!',
    turboPanic: '¡AY AY AY! ¡QUE VA DEMASIADO RÁPIDO! ¡NO LA PUEDO PARAR!',
    allPrizesWon:
      'Bueno… ¡le damos TODOS los premios, es la ganadora! Se acabó el juego, toda la colección es tuya.',
    askAddress:
      '¡Enhorabuena, ganadora! Elige tu tipo de envío y dime: ¿a dónde enviamos tus premios?',
    addressPlotTwist:
      'En realidad no necesitamos tu dirección… ¡ya lo hemos enviado a tu casa!',
    finaleBanner:
      '¡Gracias por participar! Imprime tu mapa… y ¡MUY IMPORTANTE! Tienes que imprimir la factura obligatoriamente, no te olvides de imprimir la factura eh, ¡que sin factura impresa no vale!',
    finaleAfterInvoice:
      '¡Jajaja! ¿A que no te esperabas esa "factura"? Ahora sí: imprime las dos láminas y ve corriendo a buscar tus regalos.',
  },
};
