"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SITE_CONFIG, type AnswerKey } from "./config";

type Price = {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_code: string;
  currency_minor_unit: number;
};

type Product = {
  id: number;
  name: string;
  permalink: string;
  short_description?: string;
  description?: string;
  is_in_stock: boolean;
  prices: Price;
  images?: Array<{ src: string; thumbnail?: string; alt?: string; name?: string }>;
  categories?: Array<{ name: string; slug: string; link?: string }>;
  tags?: Array<{ name: string; slug: string }>;
  attributes?: Array<{ name: string; terms: Array<{ name: string; slug: string }> }>;
  variations?: Array<Record<string, unknown>>;
};

type Answers = Partial<Record<AnswerKey, string>>;

const normalize = (value = "") =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const stripHtml = (value = "") =>
  value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#8211;|&ndash;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const productText = (product: Product) =>
  normalize(
    [
      product.name,
      stripHtml(product.short_description || product.description),
      product.categories?.map((category) => category.name).join(" "),
      product.tags?.map((tag) => tag.name).join(" "),
      product.attributes
        ?.flatMap((attribute) => [attribute.name, ...attribute.terms.map((term) => term.name)])
        .join(" "),
      product.variations ? JSON.stringify(product.variations) : "",
    ].join(" "),
  );

const optionKey = (value = "") => normalize(value);

function keywordMatch(text: string, words: readonly string[]) {
  return words.some((word) => text.includes(normalize(word)));
}

function scoreProduct(product: Product, answers: Answers) {
  const text = productText(product);
  const { keywords, weights } = SITE_CONFIG.rules;
  let score = 0;

  if (answers.mood) {
    const words = keywords.mood[optionKey(answers.mood) as keyof typeof keywords.mood];
    if (words && keywordMatch(text, words)) score += weights.mood;
  }
  if (answers.family && optionKey(answers.family) !== "no estoy segura") {
    const words = keywords.family[optionKey(answers.family) as keyof typeof keywords.family];
    if (words && keywordMatch(text, words)) score += weights.family;
  }
  if (answers.space) {
    const words = keywords.space[optionKey(answers.space) as keyof typeof keywords.space];
    if (words && keywordMatch(text, words)) score += weights.space;
  }
  if (answers.product && optionKey(answers.product) !== "quiero una combinacion") {
    const words = keywords.product[optionKey(answers.product) as keyof typeof keywords.product];
    if (words && keywordMatch(text, words)) score += weights.product;
  }
  if (answers.intensity) {
    const words = keywords.intensity[optionKey(answers.intensity) as keyof typeof keywords.intensity];
    if (words && keywordMatch(text, words)) score += weights.intensity;
  }

  return score;
}

function rankProducts(products: Product[], answers: Answers) {
  return products
    .filter((product) => product.is_in_stock)
    .map((product, index) => ({ product, score: scoreProduct(product, answers), index }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ product }) => product);
}

function formatPrice(prices: Price) {
  const value = Number(prices.price) / 10 ** prices.currency_minor_unit;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: prices.currency_code || "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function resultCopy(answers: Answers) {
  const mood = optionKey(answers.mood);
  const titles: Record<string, string> = {
    relajada: "Calma serena",
    energizada: "Energía luminosa",
    enfocada: "Claridad y enfoque",
    contenida: "Abrigo sensorial",
    inspirada: "Inspiración libre",
    renovada: "Frescura y renovación",
  };
  const family = answers.family && optionKey(answers.family) !== "no estoy segura" ? answers.family.toLowerCase() : "armoniosos";
  return {
    title: titles[mood] || "Equilibrio cotidiano",
    text: `Elegimos aromas ${family} y de intensidad ${answers.intensity?.toLowerCase() || "equilibrada"} para que tu ${answers.space?.toLowerCase() || "espacio"} se sienta como necesitás: ${answers.mood?.toLowerCase() || "en equilibrio"}.`,
  };
}

function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const cacheKey = "velamia-public-products-v1";
    const cacheMs = SITE_CONFIG.commerce.cacheMinutes * 60 * 1000;

    try {
      const cached = window.localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as { savedAt: number; products: Product[] };
        if (Date.now() - parsed.savedAt < cacheMs) {
          setProducts(parsed.products.filter((product) => product.is_in_stock));
          setLoading(false);
          return;
        }
      }

      const response = await fetch("/api/products", { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("catalog unavailable");
      const data = (await response.json()) as Product[];
      const available = data.filter((product) => product.is_in_stock);
      setProducts(available);
      window.localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), products: available }));
    } catch {
      try {
        const stale = window.localStorage.getItem(cacheKey);
        if (stale) setProducts((JSON.parse(stale) as { products: Product[] }).products);
        else setError(true);
      } catch {
        setError(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { products, loading, error, reload: load };
}

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const description = stripHtml(product.short_description || product.description);
  const regular = Number(product.prices.regular_price);
  const current = Number(product.prices.price);
  const onSale = regular > current;
  const regularFormatted = onSale
    ? formatPrice({ ...product.prices, price: product.prices.regular_price })
    : null;
  const essence = product.attributes
    ?.find((attribute) => normalize(attribute.name) === "esencia")
    ?.terms.map((term) => term.name)
    .join(" · ");

  return (
    <article className={`product-card ${featured ? "featured" : ""}`}>
      <a className="product-image" href={product.permalink} target="_blank" rel="noreferrer" aria-label={`Ver ${product.name} en Velamia`}>
        {product.images?.[0] ? (
          <img src={product.images[0].src} alt={product.images[0].alt || product.name} loading="lazy" />
        ) : (
          <span className="image-fallback" aria-hidden="true">V</span>
        )}
        <span className="stock-pill"><i /> Disponible</span>
      </a>
      <div className="product-content">
        <div className="product-meta-row">
          <span>{essence || product.categories?.[0]?.name || "Aroma Velamia"}</span>
          {product.variations && product.variations.length > 0 && <span>{product.variations.length} opciones</span>}
        </div>
        <h3>{product.name}</h3>
        <div className="price-row">
          <strong>{formatPrice(product.prices)}</strong>
          {regularFormatted && <del>{regularFormatted}</del>}
        </div>
        <p>{description ? `${description.slice(0, featured ? 190 : 105)}${description.length > (featured ? 190 : 105) ? "…" : ""}` : "Una pieza aromática para transformar el clima de tu espacio y acompañar tus pequeños rituales."}</p>
        <div className="product-actions">
          <a className="button button-dark" href={product.permalink} target="_blank" rel="noreferrer">
            {featured ? SITE_CONFIG.buttons.buy : SITE_CONFIG.buttons.view} <ArrowIcon />
          </a>
          {featured && (
            <a className="text-link" href={product.permalink} target="_blank" rel="noreferrer">
              {SITE_CONFIG.buttons.view}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function CatalogState({ loading, error, reload }: { loading: boolean; error: boolean; reload: () => void }) {
  if (loading) {
    return (
      <div className="catalog-state" role="status">
        <span className="loader" /> {SITE_CONFIG.messages.loading}
      </div>
    );
  }
  if (error) {
    return (
      <div className="catalog-state error" role="alert">
        <p>{SITE_CONFIG.messages.error}</p>
        <button className="text-link" onClick={reload}>Volver a intentar</button>
      </div>
    );
  }
  return null;
}

export default function VelamiaExperience() {
  const { products, loading, error, reload } = useProducts();
  const [quizOpen, setQuizOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [completed, setCompleted] = useState(false);
  const [intention, setIntention] = useState("calma");
  const [space, setSpace] = useState<keyof typeof SITE_CONFIG.spaces>("dormitorio");

  const question = SITE_CONFIG.questions[step];
  const recommendations = useMemo(
    () => rankProducts(products, answers).slice(0, SITE_CONFIG.commerce.productsShown),
    [products, answers],
  );
  const explorerProducts = useMemo(() => {
    const selected = SITE_CONFIG.intentions.find((item) => item.id === intention);
    return rankProducts(products, { mood: selected?.mood }).slice(0, 3);
  }, [products, intention]);
  const spaceProducts = useMemo(() => {
    const selected = SITE_CONFIG.spaces[space];
    return rankProducts(products, { space: selected.label, family: selected.family }).slice(0, 3);
  }, [products, space]);
  const copy = resultCopy(answers);

  const startQuiz = () => {
    setQuizOpen(true);
    setCompleted(false);
    setStep(0);
    setAnswers({});
    window.setTimeout(() => document.getElementById("experiencia")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const choose = (option: string) => {
    const nextAnswers = { ...answers, [question.key]: option };
    setAnswers(nextAnswers);
    if (step === SITE_CONFIG.questions.length - 1) {
      setCompleted(true);
      window.setTimeout(() => document.getElementById("resultado")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } else {
      setStep((value) => value + 1);
    }
  };

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Velamia — inicio">VELAMIA<span>rituales aromáticos</span></a>
        <nav aria-label="Navegación principal">
          <a href="#explorar">Aromas</a>
          <a href="#espacios">Espacios</a>
          <a href="#historia">Nosotras</a>
        </nav>
        <button className="header-cta" onClick={startQuiz}>Encontrar mi aroma <span aria-hidden="true">→</span></button>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Encontrá tu aroma Velamia</p>
          <h1>Encontrá el aroma que <em>transforma</em> tu espacio</h1>
          <p className="hero-text">Cada espacio puede sentirse diferente. Contanos qué necesitás y descubrí qué aromas y productos Velamia pueden acompañarte.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={startQuiz}>{SITE_CONFIG.buttons.start} <span aria-hidden="true">→</span></button>
            <span className="time-note"><i>5</i> preguntas · menos de 2 minutos</span>
          </div>
        </div>
        <div className="hero-visual" aria-label="Vela aromática Velamia">
          <div className="hero-orbit orbit-one">calma</div>
          <div className="hero-orbit orbit-two">inspiración</div>
          <div className="hero-orbit orbit-three">energía</div>
          <div className="hero-image-wrap">
            <img src="https://velamia.com.ar/wp-content/uploads/2026/01/VELA-LEO.jpg" alt="Vela Velamia de la colección Los Astros Dicen" />
            <div className="hero-label"><span>Aroma sugerido</span><strong>Cítrico &amp; Romero</strong></div>
          </div>
          <p className="vertical-note">CERAS NATURALES · AROMAS CON INTENCIÓN</p>
        </div>
        <a className="scroll-cue" href="#experiencia" aria-label="Descubrir la experiencia"><span>↓</span> Descubrí</a>
      </section>

      <section className="experience-section" id="experiencia">
        <div className="section-intro compact">
          <p className="eyebrow"><span /> Tu ritual empieza acá</p>
          <h2>Cinco respuestas.<br /><em>Un aroma muy tuyo.</em></h2>
        </div>

        {!quizOpen && (
          <button className="quiz-preview" onClick={startQuiz}>
            <span className="quiz-number">01—05</span>
            <span><small>Empezar por tu espacio</small>¿Qué lugar querés transformar?</span>
            <i aria-hidden="true">→</i>
          </button>
        )}

        {quizOpen && !completed && (
          <div className="quiz-panel" key={step}>
            <div className="progress-head">
              <span>Paso {String(step + 1).padStart(2, "0")} de {String(SITE_CONFIG.questions.length).padStart(2, "0")}</span>
              <span>{Math.round(((step + 1) / SITE_CONFIG.questions.length) * 100)}%</span>
            </div>
            <div className="progress-track"><i style={{ width: `${((step + 1) / SITE_CONFIG.questions.length) * 100}%` }} /></div>
            <div className="question-wrap">
              <div>
                <p className="question-kicker">{question.eyebrow}</p>
                <h3>{question.title}</h3>
                <p>Elegí la opción que más se acerque a vos. No hay respuestas correctas.</p>
              </div>
              <div className="answer-grid">
                {question.options.map((option, index) => (
                  <button
                    key={option}
                    className={answers[question.key] === option ? "selected" : ""}
                    onClick={() => choose(option)}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>{option}<i aria-hidden="true">→</i>
                  </button>
                ))}
              </div>
            </div>
            <div className="quiz-footer">
              <button className="text-link" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>← Pregunta anterior</button>
              <span>Tu selección avanza automáticamente</span>
            </div>
          </div>
        )}
      </section>

      {completed && (
        <section className="results-section" id="resultado">
          <div className="result-heading">
            <p className="eyebrow light"><span /> Tu ritual Velamia es</p>
            <h2>{copy.title}</h2>
            <p>{copy.text}</p>
          </div>
          <CatalogState loading={loading} error={error} reload={reload} />
          {!loading && !error && recommendations.length > 0 && (
            <>
              <div className="recommendation-label"><span>01</span><p><strong>Tu elección principal</strong>La coincidencia más cercana a tu intención</p></div>
              <ProductCard product={recommendations[0]} featured />
              {recommendations.length > 1 && (
                <div className="alternatives">
                  <div className="alternatives-head"><h3>También pueden acompañarte</h3><span>Alternativas disponibles hoy</span></div>
                  <div className="product-grid two">{recommendations.slice(1).map((product) => <ProductCard key={product.id} product={product} />)}</div>
                </div>
              )}
              {optionKey(answers.product) === "quiero una combinacion" && recommendations.length > 1 && (
                <div className="ritual-combo"><span>Ritual sugerido</span><p>Combiná <strong>{recommendations[0].name}</strong> con <strong>{recommendations[1].name}</strong>: una base aromática envolvente y un segundo acento para renovar el ambiente.</p></div>
              )}
              <button className="button button-outline-light restart" onClick={startQuiz}>↻ {SITE_CONFIG.buttons.restart}</button>
            </>
          )}
        </section>
      )}

      <section className="explore-section" id="explorar">
        <div className="section-intro">
          <p className="eyebrow"><span /> Explorador de aromas</p>
          <div className="split-title"><h2>Elegí cómo querés<br /><em>sentir tu espacio.</em></h2><p>El aroma no solo perfuma. También puede cambiar el ritmo, despertar una emoción o marcar el comienzo de un ritual.</p></div>
        </div>
        <div className="intention-tabs" role="tablist" aria-label="Intenciones aromáticas">
          {SITE_CONFIG.intentions.map((item, index) => (
            <button key={item.id} role="tab" aria-selected={intention === item.id} className={intention === item.id ? "active" : ""} onClick={() => setIntention(item.id)}>
              <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
            </button>
          ))}
        </div>
        <CatalogState loading={loading} error={error} reload={reload} />
        {!loading && !error && <div className="product-grid">{explorerProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
      </section>

      <section className="spaces-section" id="espacios">
        <div className="spaces-copy">
          <p className="eyebrow light"><span /> Espacios del hogar</p>
          <h2>Un aroma para<br /><em>cada rincón.</em></h2>
          <div className="space-list">
            {(Object.entries(SITE_CONFIG.spaces) as Array<[keyof typeof SITE_CONFIG.spaces, (typeof SITE_CONFIG.spaces)[keyof typeof SITE_CONFIG.spaces]]>).map(([key, item], index) => (
              <button key={key} className={space === key ? "active" : ""} onClick={() => setSpace(key)}>
                <span>{String(index + 1).padStart(2, "0")}</span>{item.label}<i>→</i>
              </button>
            ))}
          </div>
        </div>
        <div className="space-feature">
          <div className="space-image">
            {spaceProducts[0]?.images?.[0] && <img src={spaceProducts[0].images[0].src} alt={spaceProducts[0].name} loading="lazy" />}
            <span className="space-badge">{SITE_CONFIG.spaces[space].label}</span>
          </div>
          <div className="space-caption">
            <p>{SITE_CONFIG.spaces[space].note}</p>
            {spaceProducts[0] && <a className="text-link light-link" href={spaceProducts[0].permalink} target="_blank" rel="noreferrer">Descubrir {spaceProducts[0].name} <ArrowIcon /></a>}
          </div>
        </div>
      </section>

      <section className="story-section" id="historia">
        <div className="story-mark">V</div>
        <div className="story-copy">
          <p className="eyebrow"><span /> Sobre Velamia</p>
          <h2>Pequeños rituales.<br /><em>Espacios que se sienten.</em></h2>
          <p>Creemos que transformar un espacio no siempre requiere grandes cambios. A veces alcanza con encender una vela, elegir una esencia y regalarte unos minutos.</p>
          <p>Velamia crea aromas para acompañar la vida cotidiana: momentos de calma, encuentros, ideas nuevas y esa sensación de volver a casa.</p>
          <a className="text-link" href={SITE_CONFIG.commerce.categoryUrls.all} target="_blank" rel="noreferrer">Conocer la tienda <ArrowIcon /></a>
        </div>
      </section>

      <section className="shop-section">
        <p className="eyebrow"><span /> Seguí explorando</p>
        <h2>Encontrá tu próximo ritual.</h2>
        <div className="shop-links">
          <a href={SITE_CONFIG.commerce.categoryUrls.candles} target="_blank" rel="noreferrer"><span>01</span>Velas<i>↗</i></a>
          <a href={SITE_CONFIG.commerce.categoryUrls.diffusers} target="_blank" rel="noreferrer"><span>02</span>Difusores<i>↗</i></a>
          <a href={SITE_CONFIG.commerce.categoryUrls.textile} target="_blank" rel="noreferrer"><span>03</span>Aromatizadores textiles<i>↗</i></a>
          <a href={SITE_CONFIG.commerce.categoryUrls.all} target="_blank" rel="noreferrer"><span>04</span>Tienda completa<i>↗</i></a>
        </div>
      </section>

      <footer>
        <div className="brand footer-brand">VELAMIA<span>rituales aromáticos</span></div>
        <p>Porque cada espacio guarda una emoción.</p>
        <a href={SITE_CONFIG.commerce.categoryUrls.all} target="_blank" rel="noreferrer">velamia.com.ar ↗</a>
      </footer>
    </main>
  );
}
