import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';

gsap.registerPlugin(ScrollTrigger);

type Category = 'caftano' | 'takchita';
type FilterMode = 'tutti' | Category;
type ServiceMode = 'Acquisto' | 'Noleggio';
type GarmentSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'Su Misura';

interface Garment {
  id: string;
  name: string;
  category: Category;
  categoryLabel: string;
  material: string;
  trim: string;
  belt: string;
  availability: string;
  swatch: string;
  image: string;
  alt: string;
  description: string;
}

interface SelectionItem {
  garmentId: string;
  mode: ServiceMode;
  size: GarmentSize;
  customNote?: string;
  qty: number;
}

interface ConfirmedBooking {
  reference: string;
  customerName: string;
  preferredDay: string;
  itemCount: number;
}

const BOUTIQUE = {
  brandName: 'Maison Karima',
  address: 'Viale Carlo Fassò, 28 — 13011 Borgosesia (VC), Piemonte',
  phoneDisplay: '+39 329 921 6661',
  phoneHref: 'tel:+393299216661',
  instagramHandle: '@maison_karima_sartoria_kaftan',
  instagramUrl: 'https://www.instagram.com/maison_karima_sartoria_kaftan',
  mapsUrl: 'https://maps.app.goo.gl/9mUhdiR95CX1n32T9',
  hours: 'Lun–Dom · 09:00–12:00 / 15:30–19:00',
  rating: '5.0 / 5 · 6 recensioni verificate su Google',
  payments: 'Carte di credito, debito e pagamenti NFC · Parcheggio accessibile',
};

const GARMENTS: Garment[] = [
  {
    id: 'tekchita-andalus',
    name: 'Takchita Andalus Blu Notte',
    category: 'takchita',
    categoryLabel: 'Takchita Cerimonia',
    material: 'Pizzo Vellutato & Raso Blu Notte',
    trim: 'Sfifa intrecciata oro e ricami tradizionali',
    belt: 'Cintura Mdamma coordinata inclusa',
    availability: 'Vendita & Noleggio in boutique',
    swatch: '#1B253B',
    image: '/assets/aistudio/tekchita3_7a48f2b6.jpeg',
    alt: 'Takchita marocchina blu notte con passamaneria sfifa dorata e ricami sul corpetto',
    description:
      'Ensemble a due pezzi per cerimonie ed eventi serali con lavorazione dorata lungo tutta l’abbottonatura frontale.',
  },
  {
    id: 'tekchita-yasmine',
    name: 'Takchita Sposa Avorio Perla',
    category: 'takchita',
    categoryLabel: 'Takchita Cerimonia',
    material: 'Pizzo Chantilly & Raso Avorio',
    trim: 'Bottoni Aakad e sfifa luminosa argento',
    belt: 'Mdamma con applicazione gioiello',
    availability: 'Vendita & Noleggio in boutique',
    swatch: '#EAE6DF',
    image: '/assets/aistudio/tekchita2_0f314270.jpeg',
    alt: 'Takchita da cerimonia avorio chiaro con cintura gioiello e ricamo luminoso',
    description:
      'Linea luminosa pensata per spose, fidanzamenti e grandi ricorrenze, rifinita con cintura gioiello coordinata.',
  },
  {
    id: 'caftan-salma',
    name: 'Caftano Salma Cipria Ricamato',
    category: 'caftano',
    categoryLabel: 'Caftano Marocchino',
    material: 'Tulle Cipria & Seta Foderata',
    trim: 'Ricamo floreale con perline tono su tono',
    belt: 'Cintura sottile ricamata inclusa',
    availability: 'Disponibile in boutique · Su misura',
    swatch: '#C9B1A3',
    image: '/assets/aistudio/caftan1_72b558db.jpeg',
    alt: 'Caftano marocchino rosa cipria con ricami floreali di perline e maniche a sbuffo',
    description:
      'Caftano monopezzo dalla vestibilità fluida con maniche ampie e ricami floreali luminosi su base cipria.',
  },
  {
    id: 'caftan-nour',
    name: 'Caftano Jawhara Avorio & Rubino',
    category: 'caftano',
    categoryLabel: 'Caftano Marocchino',
    material: 'Organza di Seta Avorio',
    trim: 'Ricamo Fassi oro, rubino e smeraldo',
    belt: 'Fascia Mdamma alta ricamata',
    availability: 'Vendita & Noleggio in boutique',
    swatch: '#9B2C2C',
    image: '/assets/aistudio/caftan2_9b5e478c.jpeg',
    alt: 'Caftano in organza avorio ricamato con motivi tradizionali oro, rosso rubino e verde',
    description:
      'Caftano riccamente lavorato con motivi geometrici della tradizione marocchina e maniche svasate.',
  },
  {
    id: 'caftan-majorelle',
    name: 'Caftano Majorelle Blu Cobalto',
    category: 'caftano',
    categoryLabel: 'Caftano Marocchino',
    material: 'Crêpe Blu Cobalto & Polsini Organza',
    trim: 'Sfifa argento e ricamo botanico',
    belt: 'Cintura rigida rivestita in raso',
    availability: 'Disponibile in boutique · Su misura',
    swatch: '#1E3F99',
    image: '/assets/aistudio/caftan3_edc041f0.jpeg',
    alt: 'Caftano marocchino blu cobalto con ricamo argento sullo scollo e polsini trasparenti',
    description:
      'Taglio pulito e contemporaneo in blu cobalto con profili argento e polsini velati in organza.',
  },
  {
    id: 'tekchita-zellige',
    name: 'Takchita Zellige Turchese & Oro',
    category: 'takchita',
    categoryLabel: 'Takchita Cerimonia',
    material: 'Seta Turchese, Magenta & Blu Reale',
    trim: 'Ampia sfifa oro e medaglioni laterali',
    belt: 'Mdamma larga dorata inclusa',
    availability: 'Vendita & Noleggio in boutique',
    swatch: '#0D8FA6',
    image: '/assets/aistudio/tekchita1_f32b7100.jpeg',
    alt: 'Takchita a tre toni turchese, magenta e blu reale con ricche fasce dorate',
    description:
      'Creazione scenografica a strati con sottoveste magenta, soprabito turchese e ampi pannelli blu reale.',
  },
];

const HERO_FEATURE_IDS = [
  'tekchita-andalus',
  'tekchita-yasmine',
  'caftan-salma',
];

const SIZE_OPTIONS: GarmentSize[] = ['XS', 'S', 'M', 'L', 'XL', 'Su Misura'];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [heroPieceId, setHeroPieceId] = useState<string>(HERO_FEATURE_IDS[0]);
  const [filter, setFilter] = useState<FilterMode>('tutti');
  const [selectedId, setSelectedId] = useState<string>(GARMENTS[0].id);
  const [serviceMode, setServiceMode] = useState<ServiceMode>('Acquisto');
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('M');
  const [customHeight, setCustomHeight] = useState<string>('168 cm');
  const [customWaist, setCustomWaist] = useState<string>('70 cm');
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [selection, setSelection] = useState<SelectionItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [preferredDay, setPreferredDay] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroCardRef = useRef<HTMLDivElement | null>(null);
  const catalogGridRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 5;
      targetRotX = -ny * 4;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && heroCardRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        curRotX += (targetRotX - curRotX) * 0.08;
        curRotY += (targetRotY - curRotY) * 0.08;
        if (heroCardRef.current) {
          heroCardRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced || !catalogGridRef.current) return;
      gsap.from('.product-card', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: catalogGridRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    });

    return () => {
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const heroGarment =
    GARMENTS.find((g) => g.id === heroPieceId) ?? GARMENTS[0];
  const selectedGarment =
    GARMENTS.find((g) => g.id === selectedId) ?? GARMENTS[0];

  const visibleGarments =
    filter === 'tutti'
      ? GARMENTS
      : GARMENTS.filter((g) => g.category === filter);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const addToSelection = (
    garmentId: string,
    mode: ServiceMode,
    size: GarmentSize,
    customNote?: string
  ) => {
    setConfirmedBooking(null);
    setSelection((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.garmentId === garmentId &&
          item.mode === mode &&
          item.size === size &&
          item.customNote === customNote
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { garmentId, mode, size, customNote, qty: 1 }];
    });
    setDrawerOpen(true);
  };

  const updateQty = (idx: number, delta: number) => {
    setSelection((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const focusGarmentInAtelier = (garmentId: string) => {
    setSelectedId(garmentId);
    const el = document.getElementById('su-misura');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToCategory = (mode: FilterMode) => {
    setFilter(mode);
    const el = document.getElementById('collezioni');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const totalQty = selection.reduce((sum, item) => sum + item.qty, 0);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selection.length === 0) return;
    const refCode = `MK-${Math.floor(1020 + Math.random() * 880)}`;
    setConfirmedBooking({
      reference: refCode,
      customerName: customerName.trim() || 'Ospite Boutique',
      preferredDay: preferredDay.trim() || 'Da concordare telefonicamente',
      itemCount: totalQty,
    });
    setSelection([]);
  };

  const renderFallback = (title: string, category: string) => (
    <div className="product-fallback" aria-label={title}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M16 3L20.5 11.5L29 16L20.5 20.5L16 29L11.5 20.5L3 16L11.5 11.5L16 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 500 }}>{category}</span>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>
        {title}
      </span>
    </div>
  );

  return (
    <>
      {/* TOP BAR CONTRACT: 3 zone (Brand — Nav Links — Azione Primaria) */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-wordmark">
            {BOUTIQUE.brandName}
          </a>

          <nav className="header-nav" aria-label="Navigazione principale">
            <a
              href="#collezioni"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                jumpToCategory('tutti');
              }}
            >
              Collezioni
            </a>
            <a
              href="#collezioni"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                jumpToCategory('caftano');
              }}
            >
              Caftani
            </a>
            <a
              href="#collezioni"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                jumpToCategory('takchita');
              }}
            >
              Takchite
            </a>
            <a href="#su-misura" className="nav-link">
              Sartoria
            </a>
            <a href="#boutique" className="nav-link">
              Boutique
            </a>
          </nav>

          <button
            type="button"
            className="header-action"
            id="bag-trigger"
            aria-label="Apri selezione per prova in boutique"
            onClick={() => setDrawerOpen(true)}
          >
            <span>Selezione</span>
            <span className="bag-count-num">{totalQty}</span>
          </button>
        </div>
      </header>

      <main>
        {/* SEZIONE 1: HERO EDITORIALE MAISON KARIMA */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="kicker">
                <span>Borgosesia, Piemonte</span>
                <span aria-hidden="true">·</span>
                <span>Viale Carlo Fassò, 28</span>
              </div>

              <h1 className="hero-title">
                Caftani marocchini e sartoria femminile.
              </h1>

              <p className="hero-sub">
                Maison Karima riunisce la tradizione del caftano e della
                takchita marocchina con un’attenzione contemporanea alle linee
                e ai dettagli: vendita in boutique, noleggio per cerimonie e
                riparazioni sartoriali su misura.
              </p>

              <div className="hero-actions">
                <a href="#collezioni" className="btn btn-primary">
                  Esplora le Collezioni
                </a>
                <a href={BOUTIQUE.phoneHref} className="btn btn-secondary">
                  Chiama {BOUTIQUE.phoneDisplay}
                </a>
              </div>

              <div className="hero-metrics">
                <div>
                  <span className="hero-metric-val">5.0 / 5</span>
                  <span className="hero-metric-lbl">
                    6 recensioni su Google
                  </span>
                </div>
                <div>
                  <span className="hero-metric-val">Lun–Dom</span>
                  <span className="hero-metric-lbl">
                    09:00–12:00 / 15:30–19:00
                  </span>
                </div>
                <div>
                  <span className="hero-metric-val">Su Misura</span>
                  <span className="hero-metric-lbl">
                    Vendita, noleggio e sartoria
                  </span>
                </div>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div className="hero-frame-card" ref={heroCardRef}>
                {failedImages[`hero-${heroGarment.id}`] ? (
                  renderFallback(heroGarment.name, heroGarment.categoryLabel)
                ) : (
                  <img
                    src={heroGarment.image}
                    alt={heroGarment.alt}
                    className="hero-portrait-img"
                    id="hero-flask-img"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(`hero-${heroGarment.id}`)}
                  />
                )}
                <div className="hero-frame-scrim" aria-hidden="true" />
                <div className="hero-frame-caption">
                  <div>
                    <div className="hero-piece-meta">
                      {heroGarment.categoryLabel} · {heroGarment.material}
                    </div>
                    <h2 className="hero-piece-title">{heroGarment.name}</h2>
                  </div>
                  <span className="hero-piece-mode">Prova in boutique</span>
                </div>
              </div>

              <div
                className="hero-switcher"
                role="tablist"
                aria-label="Anteprima capi principali"
              >
                {HERO_FEATURE_IDS.map((id) => {
                  const item = GARMENTS.find((g) => g.id === id);
                  if (!item) return null;
                  const active = heroPieceId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`hero-switch-btn${active ? ' is-active' : ''}`}
                      onClick={() => {
                        setHeroPieceId(item.id);
                        setSelectedId(item.id);
                      }}
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="hero-switch-thumb"
                        referrerPolicy="no-referrer"
                      />
                      <span className="hero-switch-name">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SEZIONE 2: COLLEZIONI — TUTTI I 6 CAPI REALI */}
        <section id="collezioni" className="collection-section">
          <div className="container">
            <div className="collection-header">
              <div>
                <div className="kicker">
                  <span>Le Linee della Boutique</span>
                  <span aria-hidden="true">·</span>
                  <span>Caftani &amp; Cerimonia</span>
                </div>
                <h2 className="section-title" style={{ marginTop: 8 }}>
                  Collezioni Maison Karima
                </h2>
              </div>

              <div
                className="filter-tabs"
                role="tablist"
                aria-label="Filtra per categoria"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'tutti'}
                  className={`filter-tab${filter === 'tutti' ? ' is-active' : ''}`}
                  onClick={() => setFilter('tutti')}
                >
                  Tutti i Capi (6)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'caftano'}
                  className={`filter-tab${filter === 'caftano' ? ' is-active' : ''}`}
                  onClick={() => setFilter('caftano')}
                >
                  Caftani (3)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'takchita'}
                  className={`filter-tab${filter === 'takchita' ? ' is-active' : ''}`}
                  onClick={() => setFilter('takchita')}
                >
                  Takchite (3)
                </button>
              </div>
            </div>

            <div className="catalog-grid" ref={catalogGridRef}>
              {visibleGarments.map((garment) => (
                <article key={garment.id} className="product-card">
                  <div className="product-media">
                    {failedImages[garment.id] ? (
                      renderFallback(garment.name, garment.categoryLabel)
                    ) : (
                      <img
                        src={garment.image}
                        alt={garment.alt}
                        className="product-img"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(garment.id)}
                      />
                    )}
                  </div>

                  <div className="product-body">
                    <div className="product-meta">
                      {garment.categoryLabel} · {garment.material}
                    </div>
                    <div className="product-title-row">
                      <h3 className="product-name">{garment.name}</h3>
                    </div>
                    <p className="product-desc">{garment.description}</p>
                    <p className="product-service-note">
                      {garment.availability}
                    </p>

                    <div className="product-actions">
                      <button
                        type="button"
                        className="card-btn card-btn-primary"
                        onClick={() =>
                          addToSelection(garment.id, 'Acquisto', 'M')
                        }
                      >
                        Richiedi Prova
                      </button>
                      <button
                        type="button"
                        className="card-btn card-btn-ghost"
                        onClick={() => focusGarmentInAtelier(garment.id)}
                      >
                        Scegli Taglia
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SEZIONE 3: SARTORIA, TAGLIE & PRENOTAZIONE IN BOUTIQUE */}
        <section id="su-misura" className="bespoke-section">
          <div className="container bespoke-grid">
            <div className="bespoke-gallery">
              <div className="bespoke-stage" id="order-preview">
                {failedImages[`bespoke-${selectedGarment.id}`] ? (
                  renderFallback(
                    selectedGarment.name,
                    selectedGarment.categoryLabel
                  )
                ) : (
                  <img
                    src={selectedGarment.image}
                    alt={selectedGarment.alt}
                    className="bespoke-img"
                    id="order-flask-img"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      markImageFailed(`bespoke-${selectedGarment.id}`)
                    }
                  />
                )}
              </div>

              <div
                className="bespoke-thumbs"
                role="tablist"
                aria-label="Seleziona il capo da osservare"
              >
                {GARMENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedGarment.id === g.id}
                    aria-label={g.name}
                    className={`bespoke-thumb-btn${
                      selectedGarment.id === g.id ? ' is-active' : ''
                    }`}
                    onClick={() => setSelectedId(g.id)}
                  >
                    <img src={g.image} alt="" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bespoke-panel">
              <div className="kicker">
                <span>{selectedGarment.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedGarment.availability}</span>
              </div>

              <h2 className="section-title" style={{ marginTop: 8 }}>
                {selectedGarment.name}
              </h2>

              <div className="bespoke-price-row">
                <span className="bespoke-mode-label">
                  {serviceMode === 'Acquisto'
                    ? 'Acquisto & Sartoria in Boutique'
                    : 'Noleggio Cerimonia su Richiesta'}
                </span>
                <span className="bespoke-note">
                  Disponibilità e quotazione confermate in sede
                </span>
              </div>

              <p className="bespoke-copy">{selectedGarment.description}</p>

              <div className="config-block">
                <div className="config-label">
                  <span>Servizio Richiesto</span>
                  <span>Vendita o Noleggio</span>
                </div>
                <div className="filter-tabs">
                  <button
                    type="button"
                    className={`filter-tab${
                      serviceMode === 'Acquisto' ? ' is-active' : ''
                    }`}
                    onClick={() => setServiceMode('Acquisto')}
                  >
                    Acquisto in Boutique
                  </button>
                  <button
                    type="button"
                    className={`filter-tab${
                      serviceMode === 'Noleggio' ? ' is-active' : ''
                    }`}
                    onClick={() => setServiceMode('Noleggio')}
                  >
                    Noleggio Cerimonia
                  </button>
                </div>
              </div>

              <div className="config-block">
                <div className="config-label">
                  <span>Modello Selezionato</span>
                  <span>{selectedGarment.categoryLabel}</span>
                </div>
                <div className="piece-select-grid">
                  {GARMENTS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className={`option-btn${
                        selectedGarment.id === g.id ? ' is-active' : ''
                      }`}
                      onClick={() => setSelectedId(g.id)}
                    >
                      <span
                        className="swatch-chip"
                        style={{ background: g.swatch }}
                      />
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {g.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-block">
                <div className="config-label">
                  <span>Taglia o Messa a Misura</span>
                  <span>
                    {selectedSize === 'Su Misura'
                      ? 'Adattamento sartoriale'
                      : `Taglia ${selectedSize}`}
                  </span>
                </div>
                <div className="size-row">
                  {SIZE_OPTIONS.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-btn${
                        selectedSize === sz ? ' is-active' : ''
                      }`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                {selectedSize === 'Su Misura' && (
                  <div className="custom-measure-box">
                    <div className="field-group">
                      <label htmlFor="custom-height" className="field-label">
                        Altezza (con tacchi)
                      </label>
                      <input
                        id="custom-height"
                        type="text"
                        className="field-input"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(e.target.value)}
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="custom-waist" className="field-label">
                        Girovita per Mdamma
                      </label>
                      <input
                        id="custom-waist"
                        type="text"
                        className="field-input"
                        value={customWaist}
                        onChange={(e) => setCustomWaist(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Tessuto</span>
                  <span className="spec-val">{selectedGarment.material}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Lavorazione</span>
                  <span className="spec-val">{selectedGarment.trim}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Cintura</span>
                  <span className="spec-val">{selectedGarment.belt}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Sartoria</span>
                  <span className="spec-val">
                    Orli e riparazioni in sede a Borgosesia
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() =>
                  addToSelection(
                    selectedGarment.id,
                    serviceMode,
                    selectedSize,
                    selectedSize === 'Su Misura'
                      ? `${customHeight} / ${customWaist}`
                      : undefined
                  )
                }
              >
                Aggiungi alla Selezione — {serviceMode}
              </button>
            </div>
          </div>
        </section>

        {/* SEZIONE 4: CONFRONTO SILHOUETTE & BOUTIQUE A BORGOSESIA */}
        <section id="boutique" className="atelier-section">
          <div className="container atelier-grid">
            <div
              className="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer">
                <img
                  src="/assets/aistudio/caftan3_edc041f0.jpeg"
                  alt="Caftano Majorelle Blu Cobalto a taglio singolo"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
                <span className="comparison-tag comparison-tag-right">
                  Caftano Monopezzo
                </span>
              </div>

              <div
                className="comparison-layer"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 340ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src="/assets/aistudio/tekchita1_f32b7100.jpeg"
                  alt="Takchita Zellige a due pezzi sovrapposti"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
                <span className="comparison-tag comparison-tag-left">
                  Takchita Due Pezzi
                </span>
              </div>

              <div
                className="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Confronta Takchita e Caftano"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 340ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M8 7L3 12L8 17M16 7L21 12L16 17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="atelier-copy">
              <div className="kicker">
                <span>Sartoria &amp; Accoglienza</span>
                <span aria-hidden="true">·</span>
                <span>Borgosesia (VC)</span>
              </div>

              <h2 className="section-title">
                Visita la boutique in Viale Carlo Fassò.
              </h2>

              <p className="section-sub">
                Dalla sobrietà fluida del caftano monopezzo alla ricchezza
                cerimoniale della takchita a due strati con cintura mdamma:
                accogliamo ogni cliente in negozio per prove, consulenza e
                riparazioni sartoriali dedicate.
              </p>

              <div className="filter-tabs" style={{ alignSelf: 'flex-start' }}>
                <button
                  type="button"
                  className={`filter-tab${splitPct >= 95 ? ' is-active' : ''}`}
                  onClick={() => updateSplit(100, true)}
                >
                  Vedi Takchita
                </button>
                <button
                  type="button"
                  className={`filter-tab${
                    splitPct > 5 && splitPct < 95 ? ' is-active' : ''
                  }`}
                  onClick={() => updateSplit(50, true)}
                >
                  Confronta
                </button>
                <button
                  type="button"
                  className={`filter-tab${splitPct <= 5 ? ' is-active' : ''}`}
                  onClick={() => updateSplit(0, true)}
                >
                  Vedi Caftano
                </button>
              </div>

              <div className="boutique-card">
                <canvas
                  ref={specsCanvasRef}
                  className="specs-canvas"
                  aria-hidden="true"
                />

                <div className="boutique-card-inner">
                  <div className="boutique-info-grid">
                    <div>
                      <div className="boutique-label">Indirizzo Verificato</div>
                      <div className="boutique-value">{BOUTIQUE.address}</div>
                    </div>
                    <div>
                      <div className="boutique-label">Orari di Apertura</div>
                      <div className="boutique-value tabular">
                        {BOUTIQUE.hours}
                      </div>
                    </div>
                    <div>
                      <div className="boutique-label">Reputazione Google</div>
                      <div className="boutique-value tabular">
                        {BOUTIQUE.rating}
                      </div>
                    </div>
                    <div>
                      <div className="boutique-label">
                        Pagamenti &amp; Accesso
                      </div>
                      <div className="boutique-value">{BOUTIQUE.payments}</div>
                    </div>
                  </div>

                  <div className="boutique-actions">
                    <a
                      href={BOUTIQUE.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Apri su Google Maps
                    </a>
                    <a
                      href={BOUTIQUE.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      {BOUTIQUE.instagramHandle}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER SOBRIO A RIGA SINGOLA */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">{BOUTIQUE.brandName}</span>
          <span>
            {BOUTIQUE.address} · Tel. {BOUTIQUE.phoneDisplay}
          </span>
          <div className="footer-actions">
            <button
              type="button"
              className="theme-switch-btn"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Tema Sera' : 'Tema Avorio'}
            </button>
            <span>© 2026 Maison Karima</span>
          </div>
        </div>
      </footer>

      {/* DRAWER LATERALE: SELEZIONE CAPI & RICHIESTA PROVA IN BOUTIQUE */}
      <div
        className="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Selezione per la Prova
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="Chiudi pannello selezione"
            onClick={() => setDrawerOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6L18 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {confirmedBooking ? (
            <div className="order-receipt">
              <div className="kicker">
                <span>Richiesta {confirmedBooking.reference} Registrata</span>
                <span aria-hidden="true">·</span>
                <span>Borgosesia</span>
              </div>
              <h3 className="order-receipt-title">
                Grazie, {confirmedBooking.customerName}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Abbiamo preparato la tua selezione di{' '}
                {confirmedBooking.itemCount}{' '}
                {confirmedBooking.itemCount === 1 ? 'capo' : 'capi'} per la
                prova ({confirmedBooking.preferredDay}). Per conferma immediata
                puoi chiamare il {BOUTIQUE.phoneDisplay}.
              </p>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  marginTop: 6,
                }}
              >
                <a href={BOUTIQUE.phoneHref} className="btn btn-primary">
                  Chiama {BOUTIQUE.phoneDisplay}
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setDrawerOpen(false);
                  }}
                >
                  Torna alle Collezioni
                </button>
              </div>
            </div>
          ) : selection.length === 0 ? (
            <div className="drawer-empty">
              <p>Non hai ancora selezionato alcun caftano o takchita.</p>
              <a
                href="#collezioni"
                className="btn btn-primary"
                onClick={() => setDrawerOpen(false)}
              >
                Sfoglia le Collezioni
              </a>
            </div>
          ) : (
            <>
              <div>
                {selection.map((item, idx) => {
                  const garment = GARMENTS.find(
                    (g) => g.id === item.garmentId
                  );
                  if (!garment) return null;
                  return (
                    <div
                      key={`${item.garmentId}-${item.mode}-${item.size}-${item.customNote ?? ''}`}
                      className="bag-item"
                    >
                      <img
                        src={garment.image}
                        alt={garment.name}
                        className="bag-item-thumb"
                        referrerPolicy="no-referrer"
                      />
                      <div className="bag-item-info">
                        <div className="bag-item-name">{garment.name}</div>
                        <div className="bag-item-meta">
                          {item.mode} · Taglia {item.size}
                          {item.customNote ? ` (${item.customNote})` : ''}
                        </div>
                        <div className="bag-qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Riduci quantità"
                            onClick={() => updateQty(idx, -1)}
                          >
                            -
                          </button>
                          <span className="tabular" style={{ fontSize: 14 }}>
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Aumenta quantità"
                            onClick={() => updateQty(idx, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                id="booking-form"
                className="checkout-form"
                onSubmit={handleBookingSubmit}
              >
                <div className="kicker">
                  <span>Prenotazione Prova</span>
                  <span aria-hidden="true">·</span>
                  <span>Viale Carlo Fassò, 28</span>
                </div>
                <div className="field-group">
                  <label htmlFor="cust-name" className="field-label">
                    Nome e Cognome
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    placeholder="Salma Benjelloun"
                    className="field-input"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="cust-phone" className="field-label">
                    Telefono
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    placeholder="+39 329 000 0000"
                    className="field-input"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="cust-day" className="field-label">
                    Giorno e Fascia Oraria Preferiti
                  </label>
                  <input
                    id="cust-day"
                    type="text"
                    required
                    placeholder="Sabato pomeriggio, 16:00"
                    className="field-input"
                    value={preferredDay}
                    onChange={(e) => setPreferredDay(e.target.value)}
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {selection.length > 0 && !confirmedBooking && (
          <div className="drawer-footer">
            <div className="drawer-total-row">
              <span>Capi selezionati per la prova</span>
              <span className="tabular" style={{ fontSize: 18, fontWeight: 700 }}>
                {totalQty}
              </span>
            </div>
            <button
              type="submit"
              form="booking-form"
              className="btn btn-primary btn-full"
            >
              Prenota Prova in Boutique
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
