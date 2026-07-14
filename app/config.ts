export const SITE_CONFIG = {
  commerce: {
    baseUrl: "https://velamia.com.ar",
    productsEndpoint: "/wp-json/wc/store/v1/products?per_page=100",
    cacheMinutes: 10,
    productsShown: 3,
    categoryUrls: {
      candles: "https://velamia.com.ar/categoria/coleccion-horoscopo/",
      diffusers: "https://velamia.com.ar/?s=difusor&post_type=product",
      textile: "https://velamia.com.ar/?s=aromatizador&post_type=product",
      all: "https://velamia.com.ar/",
    },
  },
  theme: {
    earth: "#A36C42",
    sand: "#F3EEE7",
    warmGray: "#E2DBD3",
    olive: "#A4B494",
    charcoal: "#1C1C1C",
    displayFont: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
    bodyFont: 'Montserrat, Raleway, Arial, sans-serif',
  },
  buttons: {
    start: "Comenzar experiencia",
    buy: "Comprar en Velamia",
    view: "Ver producto",
    restart: "Volver a realizar el test",
  },
  messages: {
    loading: "Estamos preparando el catálogo de aromas…",
    error:
      "No pudimos conectar con la tienda en este momento. Podés volver a intentar o visitar Velamia directamente.",
    empty: "No encontramos productos disponibles para este filtro por el momento.",
  },
  intentions: [
    { id: "calma", label: "Calma", mood: "relajada" },
    { id: "energia", label: "Energía", mood: "energizada" },
    { id: "concentracion", label: "Concentración", mood: "enfocada" },
    { id: "limpieza", label: "Limpieza", mood: "renovada" },
    { id: "sensualidad", label: "Sensualidad", mood: "contenida" },
    { id: "inspiracion", label: "Inspiración", mood: "inspirada" },
  ],
  spaces: {
    dormitorio: {
      label: "Dormitorio",
      note: "Aromas suaves, florales o amaderados para bajar el ritmo y volver a vos.",
      family: "floral",
    },
    living: {
      label: "Living",
      note: "Una presencia equilibrada y envolvente que acompaña encuentros y pausas.",
      family: "amaderada",
    },
    office: {
      label: "Home office",
      note: "Notas cítricas y herbales que despejan, ordenan y sostienen la concentración.",
      family: "herbal",
    },
    bano: {
      label: "Baño",
      note: "Acordes frescos y limpios para convertir lo cotidiano en un pequeño spa.",
      family: "citrica",
    },
    entrada: {
      label: "Entrada",
      note: "Un aroma luminoso y memorable que recibe desde el primer instante.",
      family: "especiada",
    },
  },
  questions: [
    {
      key: "space",
      eyebrow: "Tu espacio",
      title: "¿Qué espacio querés transformar?",
      options: ["Dormitorio", "Living", "Home office", "Baño", "Entrada", "Espacio comercial"],
    },
    {
      key: "mood",
      eyebrow: "Tu intención",
      title: "¿Cómo querés sentirte en ese espacio?",
      options: ["Relajada", "Energizada", "Enfocada", "Contenida", "Inspirada", "Renovada"],
    },
    {
      key: "family",
      eyebrow: "Tu aroma",
      title: "¿Qué familia aromática preferís?",
      options: ["Cítrica", "Herbal", "Floral", "Dulce", "Especiada", "Amaderada", "No estoy segura"],
    },
    {
      key: "intensity",
      eyebrow: "Tu sensibilidad",
      title: "¿Qué intensidad te gusta?",
      options: ["Suave", "Equilibrada", "Intensa"],
    },
    {
      key: "product",
      eyebrow: "Tu ritual",
      title: "¿Qué tipo de producto buscás?",
      options: ["Vela aromática", "Difusor de ambiente", "Aromatizador textil", "Quiero una combinación"],
    },
  ],
  rules: {
    weights: { mood: 50, family: 35, space: 25, product: 15, intensity: 10 },
    keywords: {
      mood: {
        relajada: ["lavanda", "sandalo", "sándalo", "calma", "serenidad", "fresia", "pepino", "melon", "melón"],
        energizada: ["citrico", "cítrico", "naranja", "lima", "verbena", "romero", "pimienta"],
        enfocada: ["romero", "herbal", "verbena", "lima", "menta", "eucalipto", "concentracion", "concentración"],
        contenida: ["higo", "acaramelado", "canela", "sandalo", "sándalo", "pachuli", "dulce"],
        inspirada: ["orquidea", "orquídea", "floral", "pimienta", "naranja", "fresia"],
        renovada: ["pepino", "melon", "melón", "lima", "verbena", "citrico", "cítrico", "limpio", "fresco"],
      },
      family: {
        citrica: ["citrico", "cítrico", "naranja", "lima", "limon", "limón", "verbena", "pomelo", "mandarina"],
        herbal: ["herbal", "romero", "lavanda", "verbena", "menta", "eucalipto", "pachuli"],
        floral: ["floral", "orquidea", "orquídea", "fresia", "jazmin", "jazmín", "rosa", "lavanda"],
        dulce: ["dulce", "higo", "acaramelado", "vainilla", "caramelo", "canela", "melon", "melón"],
        especiada: ["especiada", "pimienta", "canela", "clavo", "jengibre"],
        amaderada: ["amaderada", "sandalo", "sándalo", "cedro", "pachuli", "madera"],
      },
      space: {
        dormitorio: ["lavanda", "sandalo", "sándalo", "calma", "suave", "floral"],
        living: ["equilibrio", "armonía", "envolvente", "higo", "pachuli", "orquidea", "orquídea"],
        "home office": ["romero", "verbena", "lima", "concentracion", "concentración", "citrico", "cítrico"],
        baño: ["pepino", "melon", "melón", "limpio", "fresco", "citrico", "cítrico"],
        entrada: ["naranja", "pimienta", "verbena", "intensa", "bienvenida"],
        "espacio comercial": ["intensa", "pimienta", "pachuli", "citrico", "cítrico", "memorable"],
      },
      product: {
        "vela aromatica": ["vela", "cera", "pabilo", "mecha"],
        "difusor de ambiente": ["difusor", "varillas", "ambiente"],
        "aromatizador textil": ["textil", "tela", "home spray", "aromatizador"],
      },
      intensity: {
        suave: ["suave", "lavanda", "pepino", "fresia"],
        equilibrada: ["equilibrio", "armonía", "verbena", "orquidea", "orquídea", "higo"],
        intensa: ["intensa", "pimienta", "canela", "pachuli", "sandalo", "sándalo"],
      },
    },
  },
} as const;

export type AnswerKey = (typeof SITE_CONFIG.questions)[number]["key"];
