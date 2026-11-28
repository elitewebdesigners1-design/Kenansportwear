import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { KitCanvas, type KitType, type Pattern } from '@/components/KitCanvas';
import { getSupabaseClient } from '@/lib/supabase';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';

type Page = 'home' | 'shop' | 'custom' | 'story' | 'contact';
type Category = 'All' | 'Football kits' | 'Tracksuits' | 'Training wear';
type Product = {
  id: number;
  name: string;
  category: Exclude<Category, 'All'>;
  price: number;
  image: string;
  tag: string;
  description: string;
  colors: string[];
  fabric: string;
  fit: string;
  crest: string;
  care: string;
};
type CustomDesign = {
  palette: string;
  body: string;
  sleeves: string;
  collar: string;
  accent: string;
  text: string;
  number: string;
  playerName: string;
  playerNumber: string;
  crest: string | null;
};
type CartItem = { product: Product; quantity: number; size: string; custom?: CustomDesign };

type Palette = {
  name: string;
  colors: [string, string, string, string];
};

const palettes: Palette[] = [
  { name: 'Classic Black & White', colors: ['#0A0A0A', '#FFFFFF', '#262626', '#A3A3A3'] },
  { name: 'Royal & Gold', colors: ['#1D4ED8', '#EAB308', '#0F172A', '#FFFFFF'] },
  { name: 'Crimson & Obsidian', colors: ['#DC2626', '#111111', '#525252', '#F5F5F5'] },
  { name: 'Forest & Cream', colors: ['#15803D', '#FEF3C7', '#052E16', '#D97706'] },
  { name: 'Volt & Slate', colors: ['#84CC16', '#1E293B', '#334155', '#FFFFFF'] },
  { name: 'Burgundy & Champagne', colors: ['#881337', '#FDE68A', '#4C0519', '#FFFBEB'] },
  { name: 'Cobalt & Ice', colors: ['#2563EB', '#BAE6FD', '#090D16', '#FFFFFF'] },
  { name: 'Sunset Orange & Carbon', colors: ['#EA580C', '#171717', '#737373', '#F5F5F4'] },
  { name: 'Purple & Hyper Pink', colors: ['#7E22CE', '#EC4899', '#1E102A', '#FFFFFF'] },
  { name: 'Teal & Sand', colors: ['#0D9488', '#E7E5E4', '#134E4A', '#1C1917'] },
];

const colorSwatches = [
  '#000000', '#FFFFFF', '#111111', '#262626', '#525252', '#A3A3A3', '#F5F5F5', '#FFFBEB',
  '#DC2626', '#EA580C', '#EAB308', '#FDE68A', '#84CC16', '#15803D', '#0D9488', '#134E4A',
  '#1D4ED8', '#2563EB', '#BAE6FD', '#0F172A', '#090D16', '#7E22CE', '#EC4899', '#881337',
];

const categoryPhotoSlots: Record<Exclude<Category, 'All'>, string[]> = {
  'Football kits': [
    '/assets/images/fe0a426b7e49e9a4c69c8f9f69d1c1fa.webp',
    '/assets/images/753b0aff971bdf7542f0b529ba4bb665.webp',
    '/assets/images/07355e7eb5d7861fa564565173e970c0.webp',
  ],
  Tracksuits: ['/assets/images/d52b87f05ff163606e4a9dbf8674b719.webp'],
  'Training wear': ['/assets/images/footballer-jersey.webp'],
};

const brand = {
  name: 'KENEAN',
  descriptor: 'SPORTSWEAR',
  instagram: 'https://www.tiktok.com/@keneansportswear',
};

const products: Product[] = [
  {
    id: 1,
    name: 'Origin Match Jersey',
    category: 'Football kits',
    price: 1850,
    image: categoryPhotoSlots['Football kits'][0],
    tag: 'Signature',
    description: 'A bold match-day silhouette built around the geometric identity of the Ethiopian game.',
    colors: ['#15171a', '#e95d45', '#164f46'],
    fabric: 'Recycled polyester moisture-wicking mesh',
    fit: 'Athletic / tailored match fit',
    crest: 'Embroidered woven crest & sponsor',
    care: 'Cold wash, inside out, no tumble dry',
  },
  {
    id: 2,
    name: 'Collective Team Kit',
    category: 'Football kits',
    price: 3200,
    image: categoryPhotoSlots['Football kits'][1],
    tag: 'Teamwear',
    description: 'A complete visual language for teams who want to arrive as one.',
    colors: ['#15171a', '#e95d45', '#e1a928'],
    fabric: 'Performance double-knit mesh',
    fit: 'Relaxed team fit',
    crest: 'Heat-pressed crest application',
    care: 'Cold wash, do not iron print',
  },
  {
    id: 3,
    name: 'Sideline Track Set',
    category: 'Tracksuits',
    price: 3650,
    image: categoryPhotoSlots.Tracksuits[0],
    tag: 'New season',
    description: 'Presentation layers that keep the team identity sharp before and after the whistle.',
    colors: ['#171b20', '#d7e4df', '#d7a74e'],
    fabric: 'Brushed cotton-blend fleece',
    fit: 'Regular / unisex',
    crest: 'Embroidered chest mark',
    care: 'Cold wash, hang dry',
  },
  {
    id: 4,
    name: 'Training Core Top',
    category: 'Training wear',
    price: 1450,
    image: categoryPhotoSlots['Training wear'][0],
    tag: 'Everyday',
    description: 'Lightweight, expressive training wear for sessions that demand more.',
    colors: ['#111315', '#2d8173', '#df6046'],
    fabric: 'Stretch performance jersey',
    fit: 'Slim athletic fit',
    crest: 'Woven label',
    care: 'Cold wash, do not bleach',
  },
];

const sizes = ['XS', 'S', 'M', 'L', 'XL'];
const money = (value: number) => `ETB ${value.toLocaleString()}`;

function App() {
  const [page, setPage] = useState<Page>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kenean-cart') ?? '[]') as CartItem[];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [sort, setSort] = useState('featured');
  const [search, setSearch] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('kenean-cart', JSON.stringify(cart));
  }, [cart]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setMenuOpen(false);
    setDetailProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product, size = 'M', custom?: CustomDesign) => {
    setCart((current) => {
      const existing = current.find(
        (item) => item.product.id === product.id && item.size === size && !custom && !item.custom,
      );
      if (existing) return current.map((item) => (item === existing ? { ...item, quantity: item.quantity + 1 } : item));
      return [...current, { product, quantity: 1, size, custom }];
    });
    setNotice(`${product.name} added to your bag`);
    setCartOpen(true);
    setTimeout(() => setNotice(''), 2600);
  };

  const updateQuantity = (index: number, amount: number) =>
    setCart((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item,
      ),
    );
  const removeItem = (index: number) => setCart((current) => current.filter((_, itemIndex) => itemIndex !== index));

  return (
    <div className="app-shell">
      <div className="announcement">
        MADE FOR THE ONES WHO MOVE DIFFERENTLY <span>•</span> ETHIOPIA / 2026 COLLECTION
      </div>
      <Header cartCount={cartCount} menuOpen={menuOpen} onMenu={() => setMenuOpen(!menuOpen)} onCart={() => setCartOpen(true)} navigate={navigate} />
      {menuOpen && <MobileMenu navigate={navigate} onClose={() => setMenuOpen(false)} />}
      <main>
        {page === 'home' && (
          <Home
            navigate={navigate}
            onProduct={(product) => setDetailProduct(product)}
            onQuick={(product) => setQuickProduct(product)}
            onAdd={addToCart}
          />
        )}
        {page === 'shop' && (
          <Shop
            search={search}
            setSearch={setSearch}
            category={selectedCategory}
            setCategory={setSelectedCategory}
            sort={sort}
            setSort={setSort}
            onProduct={(product) => setDetailProduct(product)}
            onAdd={addToCart}
          />
        )}
        {page === 'custom' && <Customizer onBack={() => navigate('home')} onAdd={addToCart} />}
        {page === 'story' && <Story navigate={navigate} />}
        {page === 'contact' && <Contact />}
      </main>
      <Footer navigate={navigate} />
      {detailProduct && (
        <ProductDetail
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAdd={addToCart}
          navigate={navigate}
        />
      )}
      {quickProduct && (
        <ProductModal product={quickProduct} onClose={() => setQuickProduct(null)} onAdd={addToCart} />
      )}
      {cartOpen && (
        <CartDrawer
          cart={cart}
          total={cartTotal}
          onClose={() => setCartOpen(false)}
          onUpdate={updateQuantity}
          onRemove={removeItem}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
          navigate={navigate}
        />
      )}
      {checkoutOpen && <Checkout total={cartTotal} cart={cart} onClose={() => setCheckoutOpen(false)} />}
      {notice && (
        <div className="toast">
          <Check size={16} /> {notice}
        </div>
      )}
    </div>
  );
}

function Header({
  cartCount,
  menuOpen,
  onMenu,
  onCart,
  navigate,
}: {
  cartCount: number;
  menuOpen: boolean;
  onMenu: () => void;
  onCart: () => void;
  navigate: (page: Page) => void;
}) {
  return (
    <header className="site-header">
      <div className="header-left">
        <button className="mobile-menu-button" aria-label="Open menu" onClick={onMenu}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className="desktop-nav">
          <button onClick={() => navigate('shop')}>Shop</button>
          <button onClick={() => navigate('custom')}>Custom</button>
          <button onClick={() => navigate('story')}>Story</button>
        </nav>
      </div>
      <button className="wordmark" onClick={() => navigate('home')}>
        <span>KENEAN</span>
        <small>SPORTSWEAR</small>
      </button>
      <div className="header-actions">
        <button className="bag-button" onClick={onCart}>
          <ShoppingBag size={18} />
          <span>
            Bag {cartCount > 0 && <b>{cartCount}</b>}
          </span>
        </button>
      </div>
    </header>
  );
}

function MobileMenu({ navigate, onClose }: { navigate: (page: Page) => void; onClose: () => void }) {
  return (
    <div className="mobile-menu">
      <button onClick={() => navigate('shop')}>
        Shop <ArrowRight size={16} />
      </button>
      <button onClick={() => navigate('custom')}>
        Custom kits <ArrowRight size={16} />
      </button>
      <button onClick={() => navigate('story')}>
        Our story <ArrowRight size={16} />
      </button>
      <button onClick={() => navigate('contact')}>
        Contact <ArrowRight size={16} />
      </button>
      <button className="mobile-close" onClick={onClose}>
        Close menu <X size={16} />
      </button>
    </div>
  );
}

/* =================== HOME =================== */
function Home({
  navigate,
  onProduct,
  onQuick,
  onAdd,
}: {
  navigate: (page: Page) => void;
  onProduct: (product: Product) => void;
  onQuick: (product: Product) => void;
  onAdd: (product: Product, size?: string) => void;
}) {
  return (
    <>
      {/* 1. FULL-BLEED HERO */}
      <section className="hero-scene">
        <img className="hero-bg" src="/assets/images/406d8e70f83cac95549e6d9ce6fca8de.webp" alt="Footballer playing on an outdoor pitch" />
        <div className="hero-copy">
          <p className="eyebrow light">KENEAN / EST. 2026</p>
          <h1>
            BUILT
            <br />
            <em>FOR THE</em>
            <br />
            GAME.
          </h1>
          <div className="hero-cta">
            <button className="button button-light" onClick={() => navigate('shop')}>
              Shop Collection <ArrowDownRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* 3. FEATURED 4-COLUMN ROW */}
      <section className="featured-row">
        <div className="section-heading-row">
          <h2 className="section-heading">
            Featured <span>Pieces</span>
          </h2>
          <button className="text-button dark-text" onClick={() => navigate('shop')}>
            View all <ArrowRight size={15} />
          </button>
        </div>
        <div className="featured-grid">
          {products.map((product) => (
            <article className="featured-card" key={product.id} onClick={() => onQuick(product)}>
              <div className="card-image">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="card-meta">
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.category}</p>
                </div>
                <strong>{money(product.price)}</strong>
              </div>
              <button className="card-add-button" onClick={(event) => { event.stopPropagation(); onAdd(product); }}>
                Add to cart <Plus size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 4. ASYMMETRICAL EDITORIAL LOOKBOOK */}
      <section className="lookbook">
        <div className="lookbook-intro">
          <div>
            <p className="eyebrow">Lookbook / 2026</p>
            <h2 className="section-heading">
              The Field
              <br />
              <span>Is Yours.</span>
            </h2>
          </div>
          <p>Editorial moments from the 2026 collection — jerseys styled in real-world settings, built for movement and identity.</p>
        </div>
        <div className="lookbook-grid">
          <div className="lookbook-cell lb-tall">
            <img src="/assets/images/fe0a426b7e49e9a4c69c8f9f69d1c1fa.webp" alt="Kenean football team in black match jerseys" />
          </div>
          <div className="lookbook-cell lb-wide">
            <img src="/assets/images/753b0aff971bdf7542f0b529ba4bb665.webp" alt="Kenean team portrait in blue tracksuits" />
          </div>
          <div className="lookbook-cell lb-square">
            <img src="/assets/images/bbb.jpg" alt="Kenean brand mark" />
          </div>
          <div className="lookbook-cell lb-offset">
            <img src="/assets/images/d52b87f05ff163606e4a9dbf8674b719.webp" alt="Kenean team walking in blue tracksuits" />
          </div>
          <div className="lookbook-cell lb-mid">
            <img src="/assets/images/07355e7eb5d7861fa564565173e970c0.webp" alt="Kenean team in white match jerseys" />
          </div>
        </div>
      </section>

      {/* 5. SHOP COLLECTION GRID */}
      <section className="shop-page">
        <div className="shop-title">
          <p className="eyebrow">The Collection / 2026</p>
          <h1>
            SHOP <span>COLLECTION</span>
          </h1>
          <p>Real kit. Clear identity. Built for the game in front of you.</p>
        </div>
        <div className="shop-layout">
          <aside className="shop-filters">
            <div className="filter-label">Category</div>
            <div className="filter-list">
              {(['All', 'Football kits', 'Tracksuits', 'Training wear'] as Category[]).map((item) => (
                <button key={item} onClick={() => navigate('shop')}>
                  {item}
                </button>
              ))}
            </div>
            <div className="filter-label">Sort</div>
            <label className="sort-box">
              <SlidersHorizontal size={14} />
              <select defaultValue="featured">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </aside>
          <div>
            <div className="shop-count">
              {products.length} pieces <span>Available now</span>
            </div>
            <div className="shop-grid">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} onProduct={onProduct} onAdd={onAdd} />
              ))}
            </div>
          </div>
        </div>
        <section className="team-order">
          <div>
            <p className="eyebrow">For the whole squad</p>
            <h2>
              Need a custom
              <br />
              <span>team order?</span>
            </h2>
          </div>
          <div>
            <p>Bring your colours, crest, and character. Our kit studio is the fastest way to get started.</p>
            <button className="button button-dark" onClick={() => navigate('custom')}>
              Enter the kit studio <ArrowUpRight size={15} />
            </button>
          </div>
        </section>
      </section>
    </>
  );
}

function ProductCard({
  product,
  index,
  onProduct,
  onAdd,
}: {
  product: Product;
  index: number;
  onProduct: (product: Product) => void;
  onAdd: (product: Product, size?: string) => void;
}) {
  return (
    <article className="product-card" onClick={() => onProduct(product)}>
      <div className="product-image">
        <img src={product.image} alt={product.name} />
        <span className="product-index">0{index + 1}</span>
        <span className="product-tag">{product.tag}</span>
      </div>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.category}</p>
        </div>
        <strong>{money(product.price)}</strong>
      </div>
      <button className="card-add-button" onClick={(event) => { event.stopPropagation(); onAdd(product); }}>
        Add to cart <Plus size={14} />
      </button>
    </article>
  );
}

/* =================== SHOP PAGE =================== */
function Shop({
  search,
  setSearch,
  category,
  setCategory,
  sort,
  setSort,
  onProduct,
  onAdd,
}: {
  search: string;
  setSearch: (value: string) => void;
  category: Category;
  setCategory: (value: Category) => void;
  sort: string;
  setSort: (value: string) => void;
  onProduct: (product: Product) => void;
  onAdd: (product: Product, size?: string) => void;
}) {
  const filtered = useMemo(
    () =>
      products
        .filter(
          (product) =>
            (category === 'All' || product.category === category) &&
            product.name.toLowerCase().includes(search.toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : a.id - b.id,
        ),
    [category, search, sort],
  );

  return (
    <section className="shop-page">
      <div className="shop-title">
        <p className="eyebrow">The Collection / 2026</p>
        <h1>
          SHOP <span>COLLECTION</span>
        </h1>
        <p>Real kit. Clear identity. Built for the game in front of you.</p>
      </div>
      <div className="shop-layout">
        <aside className="shop-filters">
          <div className="filter-label">Category</div>
          <div className="filter-list">
            {(['All', 'Football kits', 'Tracksuits', 'Training wear'] as Category[]).map((item) => (
              <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="filter-label">Search</div>
          <label className="search-box">
            <Search size={14} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pieces" />
          </label>
          <div className="filter-label" style={{ marginTop: '24px' }}>
            Sort by
          </div>
          <label className="sort-box">
            <SlidersHorizontal size={14} />
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
            <ChevronDown size={13} />
          </label>
        </aside>
        <div>
          <div className="shop-count">
            {filtered.length} pieces <span>Available now</span>
          </div>
          {filtered.length > 0 ? (
            <div className="shop-grid">
              {filtered.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} onProduct={onProduct} onAdd={onAdd} />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <h2>No pieces found.</h2>
              <p>Try another search or category.</p>
            </div>
          )}
        </div>
      </div>
      <section className="team-order">
        <div>
          <p className="eyebrow">For the whole squad</p>
          <h2>
            Need a custom
            <br />
            <span>team order?</span>
          </h2>
        </div>
        <div>
          <p>Bring your colours, crest, and character. Our kit studio is the fastest way to get started.</p>
          <button className="button button-dark" onClick={() => onAdd(products[1])}>
            Add a team kit <Plus size={15} />
          </button>
        </div>
      </section>
    </section>
  );
}

/* =================== PRODUCT DETAIL (split view) =================== */
function ProductDetail({
  product,
  onClose,
  onAdd,
  navigate,
}: {
  product: Product;
  onClose: () => void;
  onAdd: (product: Product, size?: string) => void;
  navigate: (page: Page) => void;
}) {
  const [size, setSize] = useState('M');

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div style={{ width: 'min(1100px, 100%)', maxHeight: '92vh', overflow: 'auto', background: '#fff' }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="product-detail">
          <button className="detail-back" onClick={onClose}>
            <ArrowLeft size={15} /> Back to collection
          </button>
          <div className="detail-layout">
            {/* LEFT: stacked large images */}
            <div className="detail-gallery">
              <div className="gallery-img">
                <img src={product.image} alt={`${product.name} on model`} />
              </div>
              <div className="gallery-img short">
                <img src={product.image} alt={`${product.name} detail`} />
              </div>
              <div className="gallery-img short">
                <img src={product.image} alt={`${product.name} studio flat`} />
              </div>
            </div>

            {/* RIGHT: sticky info */}
            <div className="detail-sticky">
              <p className="eyebrow">
                {product.category} / {product.tag}
              </p>
              <h2>{product.name}</h2>
              <strong className="detail-price">{money(product.price)}</strong>
              <p className="detail-desc">{product.description}</p>

              <div className="detail-block">
                <span className="detail-label">Select size</span>
                <div className="size-picker">
                  {sizes.map((item) => (
                    <button key={item} className={size === item ? 'active' : ''} onClick={() => setSize(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="detail-block">
                <span className="detail-label">Available colourways</span>
                <div className="swatches">
                  {product.colors.map((color) => (
                    <span key={color} style={{ background: color }} />
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '24px' }}>
                <button
                  className="button button-dark full-button"
                  onClick={() => {
                    onAdd(product, size);
                    onClose();
                  }}
                >
                  Add to cart <ShoppingBag size={16} />
                </button>
                <button
                  className="modal-link"
                  style={{ display: 'flex', justifyContent: 'center', marginTop: '14px' }}
                  onClick={() => {
                    onClose();
                    navigate('custom');
                  }}
                >
                  Need a custom version? <span>Start a team enquiry <ArrowRight size={14} /></span>
                </button>
              </div>

              <div className="detail-specs">
                <ul>
                  <li>
                    <b>Fabric</b> {product.fabric}
                  </li>
                  <li>
                    <b>Fit</b> {product.fit}
                  </li>
                  <li>
                    <b>Crest</b> {product.crest}
                  </li>
                  <li>
                    <b>Care</b> {product.care}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =================== QUICK VIEW MODAL =================== */
function ProductModal({
  product,
  onClose,
  onAdd,
}: {
  product: Product;
  onClose: () => void;
  onAdd: (product: Product, size?: string) => void;
}) {
  const [size, setSize] = useState('M');
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="product-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="modal-image">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="modal-copy">
          <p className="eyebrow">
            {product.category} / {product.tag}
          </p>
          <h2>{product.name}</h2>
          <strong className="modal-price">{money(product.price)}</strong>
          <p>{product.description}</p>
          <div className="detail-block">
            <span className="detail-label">Select size</span>
            <div className="size-picker">
              {sizes.map((item) => (
                <button key={item} className={size === item ? 'active' : ''} onClick={() => setSize(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="detail-block">
            <span className="detail-label">Available colourways</span>
            <div className="swatches">
              {product.colors.map((color) => (
                <span key={color} style={{ background: color }} />
              ))}
            </div>
          </div>
          <button
            className="button button-dark full-button"
            onClick={() => {
              onAdd(product, size);
              onClose();
            }}
          >
            Add to bag <ShoppingBag size={16} />
          </button>
          <div className="modal-link">
            Need a custom version? <span>Start a team enquiry <ArrowRight size={14} /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =================== CART DRAWER =================== */
function CartDrawer({
  cart,
  total,
  onClose,
  onUpdate,
  onRemove,
  onCheckout,
  navigate,
}: {
  cart: CartItem[];
  total: number;
  onClose: () => void;
  onUpdate: (index: number, amount: number) => void;
  onRemove: (index: number) => void;
  onCheckout: () => void;
  navigate: (page: Page) => void;
}) {
  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <p className="eyebrow">Your selection</p>
            <h2>
              Bag <span>({cart.length})</span>
            </h2>
          </div>
          <button onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={28} />
            <h3>Your bag is waiting.</h3>
            <p>Explore the collection and find your starting piece.</p>
            <button
              className="button button-dark"
              onClick={() => {
                onClose();
                navigate('shop');
              }}
            >
              Explore pieces <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item, index) => (
                <div className="cart-item" key={`${item.product.id}-${item.size}`}>
                  <img src={item.product.image} alt={item.product.name} />
                  <div className="cart-item-copy">
                    <p>{item.product.category}</p>
                    <h3>{item.product.name}</h3>
                    <span>Size {item.size}</span>
                    {item.custom && <small className="cart-custom-summary">{item.custom.palette} · {item.custom.playerName || 'Custom player'}</small>}
                    <div className="quantity">
                      <button onClick={() => onUpdate(index, -1)}>
                        <Minus size={12} />
                      </button>
                      <b>{item.quantity}</b>
                      <button onClick={() => onUpdate(index, 1)}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-price">
                    <strong>{money(item.product.price * item.quantity)}</strong>
                    <button onClick={() => onRemove(index)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-summary">
              <div>
                <span>Subtotal</span>
                <strong>{money(total)}</strong>
              </div>
              <p>Delivery calculated with your order enquiry.</p>
              <button className="button button-dark full-button" onClick={onCheckout}>
                Continue to enquiry <ArrowRight size={16} />
              </button>
              <button className="continue-link" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* =================== CHECKOUT =================== */
function Checkout({ total, cart, onClose }: { total: number; cart: CartItem[]; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };
  if (sent)
    return (
      <div className="modal-backdrop">
        <div className="confirmation">
          <div className="confirmation-icon">
            <Check size={26} />
          </div>
          <p className="eyebrow">Enquiry ready</p>
          <h2>
            Your order brief
            <br />
            <span>is prepared.</span>
          </h2>
          <p>This demo is ready for the company's WhatsApp number to be connected. No message has been sent yet.</p>
          <button className="button button-dark" onClick={onClose}>
            Back to the collection <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="checkout-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="checkout-intro">
          <p className="eyebrow">Order enquiry</p>
          <h2>
            Make it <span>yours.</span>
          </h2>
          <p>Tell us where to send the pieces. We'll prepare the next step with you.</p>
          <div className="checkout-total">
            <span>Estimated total</span>
            <strong>{money(total)}</strong>
            <small>{cart.reduce((sum, item) => sum + item.quantity, 0)} pieces selected</small>
          </div>
        </div>
        <form onSubmit={submit} className="checkout-form">
          <label>
            Full name
            <input required placeholder="Your name" />
          </label>
          <div className="form-row">
            <label>
              Phone number
              <input required type="tel" placeholder="+251" />
            </label>
            <label>
              WhatsApp number
              <input type="tel" placeholder="Same as phone" />
            </label>
          </div>
          <label>
            City & delivery details
            <textarea required rows={3} placeholder="Where should we deliver?" />
          </label>
          <label>
            Special instructions
            <textarea rows={3} placeholder="Sizing notes, team details, anything we should know" />
          </label>
          <button className="button button-dark full-button" type="submit">
            Prepare order brief <ArrowRight size={16} />
          </button>
          <small className="form-note">WhatsApp handoff becomes active once the company contact is configured.</small>
        </form>
      </div>
    </div>
  );
}

/* =================== CUSTOMIZER =================== */
function CustomColorControl({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="custom-color-control">
      <div className="custom-color-heading">
        <span>{label}</span>
        <div className="hex-input-wrap">
          <input type="color" value={value} onChange={(event) => onChange(event.target.value.toUpperCase())} aria-label={`${label} picker`} />
          <input value={value} maxLength={7} onChange={(event) => onChange(event.target.value.toUpperCase())} aria-label={`${label} hex value`} />
        </div>
      </div>
      <div className="custom-swatch-grid">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`${label} ${option}`}
            className={value === option ? 'selected' : ''}
            style={{ background: option }}
            onClick={() => onChange(option)}
          />
        ))}
      </div>
    </div>
  );
}

type SavedDesign = {
  id: string;
  name: string;
  kit_type: string;
  configuration: Record<string, unknown>;
};

type StudioTab = 'kit' | 'colors' | 'patterns' | 'identity' | 'review';

function Customizer({
  onBack,
  onAdd,
}: {
  onBack: () => void;
  onAdd: (product: Product, size?: string, custom?: CustomDesign) => void;
}) {
  const [tab, setTab] = useState<StudioTab>('kit');
  const [kitType, setKitType] = useState<KitType>('Home kit');
  const [pattern, setPattern] = useState<Pattern>('Solid');
  const [body, setBody] = useState('#FFFFFF');
  const [secondary, setSecondary] = useState('#FFFFFF');
  const [sleeves, setSleeves] = useState('#FFFFFF');
  const [collar, setCollar] = useState('#FFFFFF');
  const [shoulders, setShoulders] = useState('#FFFFFF');
  const [sidePanel, setSidePanel] = useState('#FFFFFF');
  const [shorts, setShorts] = useState('#FFFFFF');
  const [socks, setSocks] = useState('#FFFFFF');
  const [textColor, setTextColor] = useState('#111111');
  const [numberColor, setNumberColor] = useState('#111111');
  const [patternIntensity, setPatternIntensity] = useState(0.72);
  const [playerName, setPlayerName] = useState('KENEAN');
  const [playerNumber, setPlayerNumber] = useState('10');
  const [teamName, setTeamName] = useState('KNEAN SPORTS');
  const [size, setSize] = useState('M');
  const [logo, setLogo] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoom, setZoom] = useState(4.8);
  const [designName, setDesignName] = useState('My KNEAN kit');
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [message, setMessage] = useState('');

  const configuration = {
    kitType, pattern, body, secondary, sleeves, collar, shoulders, sidePanel, shorts, socks,
    textColor, numberColor, patternIntensity, playerName, playerNumber, teamName, size, logo,
  };

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      const local = localStorage.getItem('kenean-saved-designs');
      if (local) setSavedDesigns(JSON.parse(local) as SavedDesign[]);
      return;
    }
    void client.from('saved_kit_designs').select('id, name, kit_type, configuration').order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setSavedDesigns(data as SavedDesign[]);
    });
  }, []);

  const saveDesign = async () => {
    const saved: SavedDesign = { id: crypto.randomUUID(), name: designName || 'Untitled kit', kit_type: kitType, configuration };
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('saved_kit_designs').insert({ name: saved.name, kit_type: saved.kit_type, configuration: saved.configuration });
      if (error) { setMessage('Could not save the design. It remains available in this session.'); return; }
    }
    const next = [saved, ...savedDesigns];
    setSavedDesigns(next);
    localStorage.setItem('kenean-saved-designs', JSON.stringify(next));
    setMessage('Design saved');
  };

  const loadDesign = (saved: SavedDesign) => {
    const value = saved.configuration;
    const stringValue = (key: string, fallback: string) => typeof value[key] === 'string' ? String(value[key]) : fallback;
    const numberValue = (key: string, fallback: number) => typeof value[key] === 'number' ? Number(value[key]) : fallback;
    setDesignName(saved.name);
    setKitType(stringValue('kitType', kitType) as KitType);
    setPattern(stringValue('pattern', pattern) as Pattern);
    setBody(stringValue('body', body)); setSecondary(stringValue('secondary', secondary)); setSleeves(stringValue('sleeves', sleeves));
    setCollar(stringValue('collar', collar)); setShoulders(stringValue('shoulders', shoulders)); setSidePanel(stringValue('sidePanel', sidePanel));
    setShorts(stringValue('shorts', shorts)); setSocks(stringValue('socks', socks)); setTextColor(stringValue('textColor', textColor)); setNumberColor(stringValue('numberColor', numberColor));
    setPatternIntensity(numberValue('patternIntensity', patternIntensity)); setPlayerName(stringValue('playerName', playerName)); setPlayerNumber(stringValue('playerNumber', playerNumber));
    setTeamName(stringValue('teamName', teamName)); setSize(stringValue('size', size)); setLogo(value.logo === null || typeof value.logo === 'string' ? value.logo : null);
    setMessage(`${saved.name} loaded`);
  };

  const applyPalette = (palette: Palette) => {
    setBody(palette.colors[0]); setSecondary(palette.colors[1]); setSleeves(palette.colors[0]); setCollar(palette.colors[2]);
    setShoulders(palette.colors[1]); setSidePanel(palette.colors[3]); setShorts(palette.colors[2]); setSocks(palette.colors[3]); setTextColor(palette.colors[3]); setNumberColor(palette.colors[1]);
  };

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  };

  const addCustomKit = () => {
    const custom: CustomDesign = { palette: 'Custom studio design', body, sleeves, collar, accent: secondary, text: textColor, number: numberColor, playerName, playerNumber, crest: logo };
    onAdd({
      id: Date.now(), name: `Custom ${kitType} — ${teamName || 'KNEAN'}`, category: 'Football kits', price: 0,
      image: categoryPhotoSlots['Football kits'][0], tag: '3D custom design', description: `${kitType}, ${pattern} pattern, size ${size}.`,
      colors: [body, secondary, collar, sidePanel], fabric: 'Performance fabric confirmed after quotation', fit: `${size} / custom fit`, crest: logo ? 'Uploaded team logo' : 'Team logo pending', care: 'Care instructions confirmed with final order',
    }, size, custom);
  };

  return (
    <section className="studio-page three-d-studio">
      <div className="studio-head">
        <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        <p className="eyebrow">KNEAN SPORTS / 3D KIT STUDIO</p>
        <h1>YOUR GAME.<br /><span>YOUR DESIGN.</span></h1>
        <p>Build a football kit that represents your identity. Rotate it, inspect it, and save every detail.</p>
      </div>
      <div className="three-d-workspace">
        <div className="three-d-preview">
          <div className="preview-label"><span>LIVE 3D PREVIEW</span><span>{kitType.toUpperCase()}</span></div>
          <KitCanvas body={body} secondary={secondary} sleeves={sleeves} collar={collar} shoulders={shoulders} sidePanel={sidePanel} shorts={shorts} socks={socks} textColor={textColor} numberColor={numberColor} pattern={pattern} patternIntensity={patternIntensity} kitType={kitType} playerName={playerName} playerNumber={playerNumber} teamName={teamName} logo={logo} rotation={rotation} autoRotate={autoRotate} zoom={zoom} />
          <div className="preview-controls">
            <button onClick={() => setRotation(0)}>Front</button><button onClick={() => setRotation(Math.PI)}>Back</button><button onClick={() => setRotation(-Math.PI / 2)}>Left</button><button onClick={() => setRotation(Math.PI / 2)}>Right</button><button className={autoRotate ? 'active' : ''} onClick={() => setAutoRotate(!autoRotate)}>360°</button>
            <button onClick={() => setZoom(Math.max(3.2, zoom - 0.4))}>−</button><button onClick={() => setZoom(Math.min(6.8, zoom + 0.4))}>+</button><button onClick={() => { setRotation(0); setZoom(4.8); setAutoRotate(false); }}>Reset</button>
          </div>
        </div>
        <div className="three-d-controls">
          <div className="studio-control-heading"><div><p className="eyebrow">Configure your kit</p><h2>Make your mark.</h2></div><span>STEP {tab === 'kit' ? '01' : tab === 'colors' ? '02' : tab === 'patterns' ? '03' : tab === 'identity' ? '04' : '05'} / 05</span></div>
          <div className="studio-tabs">{(['kit', 'colors', 'patterns', 'identity', 'review'] as StudioTab[]).map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>
          {tab === 'kit' && <div className="studio-panel"><span className="detail-label">Kit type</span><div className="option-grid">{(['Short sleeve', 'Long sleeve', 'Home kit', 'Away kit', 'Third kit', 'Training shirt', 'Full kit'] as KitType[]).map((item) => <button key={item} className={kitType === item ? 'selected' : ''} onClick={() => setKitType(item)}>{item}</button>)}</div><span className="detail-label panel-label">Size</span><div className="size-picker">{sizes.map((item) => <button key={item} className={size === item ? 'active' : ''} onClick={() => setSize(item)}>{item}</button>)}</div></div>}
          {tab === 'colors' && <div className="studio-panel"><span className="detail-label">Ready-made palettes</span><div className="palette-grid">{palettes.map((palette) => <button key={palette.name} onClick={() => applyPalette(palette)}><span className="palette-swatches">{palette.colors.map((color) => <i key={color} style={{ background: color }} />)}</span><strong>{palette.name}</strong></button>)}</div><CustomColorControl label="Main jersey" value={body} options={colorSwatches} onChange={setBody} /><CustomColorControl label="Secondary" value={secondary} options={colorSwatches} onChange={setSecondary} /><CustomColorControl label="Sleeves" value={sleeves} options={colorSwatches} onChange={setSleeves} /><CustomColorControl label="Collar" value={collar} options={colorSwatches} onChange={setCollar} /><CustomColorControl label="Shoulders" value={shoulders} options={colorSwatches} onChange={setShoulders} /><CustomColorControl label="Side panel" value={sidePanel} options={colorSwatches} onChange={setSidePanel} /><CustomColorControl label="Shorts" value={shorts} options={colorSwatches} onChange={setShorts} /><CustomColorControl label="Socks" value={socks} options={colorSwatches} onChange={setSocks} /></div>}
          {tab === 'patterns' && <div className="studio-panel"><span className="detail-label">Pattern</span><div className="option-grid">{(['Solid', 'Stripes', 'Vertical stripes', 'Horizontal stripes', 'Diagonal stripes', 'Geometric', 'Lightning', 'Abstract graphics'] as Pattern[]).map((item) => <button key={item} className={pattern === item ? 'selected' : ''} onClick={() => setPattern(item)}>{item}</button>)}</div><label className="range-control"><span>Pattern intensity <b>{Math.round(patternIntensity * 100)}%</b></span><input type="range" min="0.15" max="1" step="0.05" value={patternIntensity} onChange={(event) => setPatternIntensity(Number(event.target.value))} /></label><p className="panel-note">Patterns are rendered as fabric graphics on the live jersey preview.</p></div>}
          {tab === 'identity' && <div className="studio-panel"><div className="text-inputs identity-inputs"><label>Player name<input maxLength={12} value={playerName} onChange={(event) => setPlayerName(event.target.value.toUpperCase())} /></label><label>Number<input maxLength={2} value={playerNumber} onChange={(event) => setPlayerNumber(event.target.value.replace(/\D/g, ''))} /></label><label>Team name<input maxLength={20} value={teamName} onChange={(event) => setTeamName(event.target.value.toUpperCase())} /></label></div><CustomColorControl label="Text color" value={textColor} options={colorSwatches} onChange={setTextColor} /><CustomColorControl label="Number color" value={numberColor} options={colorSwatches} onChange={setNumberColor} /><label className="upload-box"><span><Plus size={15} /> Upload team logo</span><input type="file" accept="image/*" onChange={handleLogo} />{logo && <img src={logo} alt="Team logo preview" />}</label></div>}
          {tab === 'review' && <div className="studio-panel review-panel"><p className="eyebrow">Review design</p><h3>{designName}</h3><label className="design-name-input">Design name<input value={designName} onChange={(event) => setDesignName(event.target.value)} /></label><dl><dt>Kit type</dt><dd>{kitType}</dd><dt>Pattern</dt><dd>{pattern}</dd><dt>Player</dt><dd>{playerName || 'Not set'} / {playerNumber || 'Not set'}</dd><dt>Size</dt><dd>{size}</dd></dl><div className="save-actions"><button className="button button-outline" onClick={() => void saveDesign()}>Save design</button><button className="button button-dark" onClick={addCustomKit}>Add to cart <ShoppingBag size={16} /></button></div>{savedDesigns.length > 0 && <div className="saved-list"><span className="detail-label">Saved designs</span>{savedDesigns.slice(0, 4).map((saved) => <button key={saved.id} onClick={() => loadDesign(saved)}>{saved.name}<ArrowRight size={13} /></button>)}</div>}</div>}
          {message && <p className="studio-message">{message}</p>}
        </div>
      </div>
    </section>
  );
}

/* =================== STORY =================== */
function Story({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <section className="story-page">
      <div className="story-hero">
        <img src="/assets/images/bbb.jpg" alt="Kenean brand identity" />
        <div>
          <p className="eyebrow light">Our point of view</p>
          <h1>
            MORE THAN
            <br />
            <span>SPORTSWEAR.</span>
            <br />A TEAM IDENTITY.
          </h1>
        </div>
      </div>
      <div className="story-copy">
        <p className="eyebrow">The Kenean way / 01</p>
        <div className="story-grid">
          <h2>
            WEAR
            <br />
            <span>WHAT MOVES</span>
            <br />
            YOU.
          </h2>
          <div>
            <p className="lead">Kenean is a canvas for identity in motion.</p>
            <p>
              We make football and training wear for the people who show up with intent. For the team that enters
              together. For the individual who knows exactly what they want to say before the game begins.
            </p>
            <p>
              Our story is still being written — with every kit, every colour, and every person who chooses to move
              differently.
            </p>
            <button className="text-button dark-text" onClick={() => navigate('custom')}>
              Build your own signal <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
      <div className="story-image">
        <img src="/assets/images/footballer-jersey.webp" alt="Athlete in Kenean jersey" />
        <div>
          <p className="eyebrow light">Designed in Ethiopia</p>
          <h2>
            THE FIELD
            <br />
            <span>IS YOURS.</span>
          </h2>
        </div>
      </div>
    </section>
  );
}

/* =================== CONTACT =================== */
function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section className="contact-page">
      <div className="contact-title">
        <p className="eyebrow">Start a conversation</p>
        <h1>
          LET'S MAKE
          <br />
          <span>THE NEXT MOVE.</span>
        </h1>
        <p>For product questions, teamwear, or a custom idea — send a note and we'll take it from there.</p>
      </div>
      <div className="contact-grid">
        <form
          className="contact-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
        >
          <label>
            Your name
            <input required placeholder="Full name" />
          </label>
          <label>
            Phone number
            <input required type="tel" placeholder="+251" />
          </label>
          <label>
            What are you looking for?
            <textarea required rows={6} placeholder="Tell us about your team, order or idea" />
          </label>
          <button className="button button-dark" type="submit">
            {sent ? 'Message prepared' : 'Send enquiry'} <ArrowRight size={16} />
          </button>
          {sent && (
            <p className="success-note">
              <Check size={14} /> Your message is prepared. Connect the company contact to send it.
            </p>
          )}
        </form>
        <div className="contact-aside">
          <div>
            <span className="aside-label">Social</span>
            <a href={brand.instagram} target="_blank" rel="noreferrer">
              @keneansportswear <ArrowUpRight size={14} />
            </a>
          </div>
          <div>
            <span className="aside-label">WhatsApp</span>
            <p>Contact details to be configured</p>
          </div>
          <div>
            <span className="aside-label">Location</span>
            <p>Ethiopia</p>
          </div>
          <div className="contact-stamp">
            K
            <br />
            <span>/ CONTACT</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =================== FOOTER =================== */
function Footer({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <button className="wordmark footer-mark" onClick={() => navigate('home')}>
          <span>KENEAN</span>
          <small>SPORTSWEAR</small>
        </button>
        <div className="footer-cta">
          <p className="eyebrow">Ready when you are</p>
          <button onClick={() => navigate('custom')}>
            Create your kit <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
      <div className="footer-links">
        <div>
          <span className="aside-label">Explore</span>
          <button onClick={() => navigate('shop')}>Shop</button>
          <button onClick={() => navigate('custom')}>Custom kits</button>
          <button onClick={() => navigate('story')}>Our story</button>
        </div>
        <div>
          <span className="aside-label">Connect</span>
          <a href={brand.instagram} target="_blank" rel="noreferrer">
            TikTok / @keneansportswear
          </a>
          <button onClick={() => navigate('contact')}>Contact</button>
        </div>
        <div>
          <span className="aside-label">Note</span>
          <p>
            Designed for movement.
            <br />
            Made in Ethiopia.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>(c) 2026 Kenean Sportswear</span>
        <span>
          Made by <b>Become Digital.</b>
        </span>
      </div>
    </footer>
  );
}

export default App;
