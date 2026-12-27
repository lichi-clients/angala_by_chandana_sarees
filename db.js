// SQLite database: schema + first-run seed data.
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

// Vercel's filesystem is read-only except /tmp (and /tmp is wiped between instances).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/angala-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'angala.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
-- "services" holds the Edits: Chandana's showcase reels , each linked to part of the shop
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, summary TEXT DEFAULT '',
  description TEXT DEFAULT '', video TEXT DEFAULT '', poster TEXT DEFAULT '', shop_link TEXT DEFAULT '',
  sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY, title TEXT DEFAULT '', media_type TEXT DEFAULT 'image', file TEXT NOT NULL,
  poster TEXT DEFAULT '', tag TEXT DEFAULT '', sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, description TEXT DEFAULT '', badge TEXT DEFAULT '',
  image TEXT DEFAULT '', valid_till TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER DEFAULT 5, text TEXT NOT NULL,
  active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY, kind TEXT DEFAULT 'inquiry', name TEXT NOT NULL, phone TEXT NOT NULL,
  email TEXT DEFAULT '', service TEXT DEFAULT '', product TEXT DEFAULT '', preferred_date TEXT DEFAULT '',
  message TEXT DEFAULT '', status TEXT DEFAULT 'new', notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ---------- online shop ----------
CREATE TABLE IF NOT EXISTS shop_categories (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, description TEXT DEFAULT '',
  sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS shop_products (
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL,
  category_id INTEGER REFERENCES shop_categories(id) ON DELETE SET NULL,
  description TEXT DEFAULT '', regular_price INTEGER DEFAULT 0, sale_price INTEGER DEFAULT 0,
  fabric TEXT DEFAULT '', colour TEXT DEFAULT '', length TEXT DEFAULT '', set_details TEXT DEFAULT '',
  sizes TEXT DEFAULT '', blouse_piece TEXT DEFAULT '', stock INTEGER DEFAULT 0,
  image TEXT DEFAULT '', image2 TEXT DEFAULT '', image3 TEXT DEFAULT '', image4 TEXT DEFAULT '', image5 TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 0, is_new INTEGER DEFAULT 0, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, email TEXT DEFAULT '',
  password_hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, last_login TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  name TEXT NOT NULL, phone TEXT NOT NULL, line1 TEXT NOT NULL, line2 TEXT DEFAULT '', landmark TEXT DEFAULT '',
  city TEXT NOT NULL, state TEXT NOT NULL, pincode TEXT NOT NULL, is_default INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cart_items (
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
  size TEXT NOT NULL DEFAULT '', qty INTEGER NOT NULL DEFAULT 1, added_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, product_id, size)
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY, order_no TEXT UNIQUE, customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'placed', payment_method TEXT DEFAULT 'cod', payment_status TEXT DEFAULT 'pending', payment_ref TEXT DEFAULT '',
  ship_name TEXT DEFAULT '', ship_phone TEXT DEFAULT '', ship_line1 TEXT DEFAULT '', ship_line2 TEXT DEFAULT '', ship_landmark TEXT DEFAULT '',
  ship_city TEXT DEFAULT '', ship_state TEXT DEFAULT '', ship_pincode TEXT DEFAULT '',
  subtotal INTEGER DEFAULT 0, shipping INTEGER DEFAULT 0, total INTEGER DEFAULT 0,
  customer_note TEXT DEFAULT '', admin_notes TEXT DEFAULT '', courier TEXT DEFAULT '', tracking_no TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES shop_products(id) ON DELETE SET NULL,
  code TEXT DEFAULT '', name TEXT NOT NULL, image TEXT DEFAULT '', size TEXT DEFAULT '',
  price INTEGER NOT NULL, mrp INTEGER DEFAULT 0, qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL, note TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS stock_moves (
  id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
  change INTEGER NOT NULL, stock_after INTEGER NOT NULL, reason TEXT DEFAULT '', ref TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_moves_product ON stock_moves(product_id);
CREATE INDEX IF NOT EXISTS idx_addr_customer ON addresses(customer_id);
`);

const DEFAULT_SETTINGS = {
  business_name: 'Angala by Chandana',
  tagline: 'Handpicked Sarees · Curated by Chandana',
  hero_title: 'Sarees for every celebration. Handpicked by Chandana.',
  hero_subtitle: 'Silk, handloom, cotton and designer sarees — chosen and personally showcased by our founder Chandana. Shop online from ₹1,999 with delivery across India.',
  hero_video: '/media/videos/hero.mp4',
  hero_poster: '/media/videos/hero.jpg',
  about_title: 'Named after the courtyard where every celebration begins',
  about_text: 'In Kannada homes, the angala — the front courtyard — is where the rangoli is drawn, guests are welcomed and every festival begins. Angala by Chandana brings that same warmth to saree shopping.\n\nEvery saree in our collection is handpicked by our founder, Chandana, who personally showcases each weave on our Instagram so you can see the colour, the border and the pallu before you buy. From rich silks for weddings to breezy cottons and linens for everyday wear, we choose sarees that feel special without being out of reach.',
  owner_name: 'Chandana',
  phone: '+91 63618 07462',
  whatsapp: '916361807462',
  email: 'angalabychandana@gmail.com',
  address: '',
  hours: 'Mon – Sat: 10:00 AM – 7:00 PM\nSunday: WhatsApp messages only',
  map_query: '',
  instagram: 'https://www.instagram.com/angalabychandana/',
  facebook: '',
  youtube: '',
  announcement: 'Free shipping across India · Cash on delivery available',
  // online shop
  shipping_fee: '0',
  free_shipping_above: '0',
  cod_enabled: '1',
  upi_id: '',
  upi_name: 'Angala by Chandana',
  low_stock_alert: '3',
  shop_delivery_text: 'Usually dispatched within 2–3 working days. Delivery across India; time depends on your location.',
  shop_returns_text: 'Received a damaged or wrong saree? Message us on WhatsApp within 48 hours of delivery with photos and an unboxing video, and we will make it right.',
};

function seed() {
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);

  if (!db.prepare('SELECT 1 FROM users').get()) {
    const pw = process.env.ADMIN_PASSWORD || 'angala@123';
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(process.env.ADMIN_USER || 'admin', bcrypt.hashSync(pw, 10));
  }

  if (db.prepare("SELECT value FROM settings WHERE key='_seeded'").get()) return; // already seeded
  db.prepare("INSERT INTO settings (key, value) VALUES ('_seeded', '1')").run();

  const V = (s) => `/media/videos/${s}.mp4`;
  const P = (s) => `/media/videos/${s}.jpg`;
  const F = (s, t) => `/media/frames/${s}-${t}.jpg`;
  const PH = (s) => `/media/photos/${s}.jpg`;

  // "Edits": Chandana's showcase reels, each linked to a part of the shop
  const edits = [
    ['The Kalamkari & Elephant Edit', 'kalamkari-elephant-edit', 'Printed sarees with Kalamkari florals, elephant borders and temple motifs.',
      'Chandana walks you through one of our most-loved edits: sarees printed with Kalamkari florals, rows of elephants, birds and temple motifs, finished with woven borders.\n\nThey are colourful without being loud, and easy to wear from a family function to a festive lunch. Watch the reel to see each print up close, then shop similar styles below.',
      'kalamkari-elephant', '/shop?c=handloom-cotton-sarees'],
    ['Jewel-Tone Checks & Buttas', 'jewel-tone-checks', 'Purple, magenta and wine sarees with zari checks and woven buttas.',
      'Deep purple, magenta and wine — colours that glow in evening light. In this reel Chandana unfolds sarees woven with fine zari checks and motifs scattered across the body, with rich woven pallus.\n\nThey look festive without being heavy, which makes them a smart pick for weddings, sangeets and Diwali.',
      'jewel-checks', '/shop?c=silk-sarees'],
    ['Contrast Border Classics', 'contrast-border-classics', 'Mustard, emerald, rani pink and teal — each with a contrasting border.',
      'Nothing says South Indian tradition like a contrast border. Mustard with maroon, rani pink with green, teal with navy — Chandana shows how each saree pairs a bold body with an equally bold border and pallu.\n\nThese are the sarees you will reach for again and again, for pujas, festivals and family gatherings.',
      'contrast-borders', '/shop?c=silk-sarees'],
    ['The Peacock Blue Drape', 'peacock-blue-drape', 'See how a peacock blue saree with a magenta pallu falls when draped.',
      'Photos only tell half the story. In this reel Chandana drapes a peacock blue saree with a contrasting magenta pallu, so you can see how it falls, how the border sits and how the pallu looks over the shoulder.\n\nShe also shows other colour pairings from the same collection — ask us on WhatsApp if one catches your eye.',
      'soft-silk-drape', '/shop?c=bridal-festive-sarees'],
  ];
  const svcIns = db.prepare('INSERT INTO services (title, slug, summary, description, video, poster, shop_link, sort) VALUES (?,?,?,?,?,?,?,?)');
  edits.forEach((e, i) => svcIns.run(e[0], e[1], e[2], e[3], V(e[4]), P(e[4]), e[5], i));

  const galIns = db.prepare('INSERT INTO gallery (title, media_type, file, poster, tag, sort) VALUES (?,?,?,?,?,?)');
  let s = 0;
  [['Kalamkari & elephant prints', 'kalamkari-elephant', 'Reels'], ['Jewel-tone checks', 'jewel-checks', 'Reels'],
    ['Contrast border classics', 'contrast-borders', 'Reels'], ['The peacock blue drape', 'soft-silk-drape', 'Reels']]
    .forEach(([t, slug, tag]) => galIns.run(t, 'video', V(slug), P(slug), tag, s++));
  [
    ['Chandana in a rose silk saree', PH('chandana-rose-silk'), 'Chandana'],
    ['Golden hour in marigold tissue', PH('chandana-marigold-tissue'), 'Chandana'],
    ['Lavender silk at the Angala studio', PH('chandana-lavender-silk'), 'Chandana'],
    ['Sage cotton with a block-print border', PH('chandana-sage-cotton'), 'Chandana'],
    ['Elephant-motif printed saree', F('kalamkari-elephant', 25), 'Prints'],
    ['Kalamkari florals', F('kalamkari-elephant', 15), 'Prints'],
    ['Printed saree close-up', F('kalamkari-elephant', 55), 'Prints'],
    ['Magenta with a woven border', F('kalamkari-elephant', 35), 'Prints'],
    ['Wine checks with zari buttas', F('jewel-checks', 25), 'Silks'],
    ['Purple zari checks', F('jewel-checks', 20), 'Silks'],
    ['Jewel-tone stack', F('jewel-checks', 35), 'Silks'],
    ['Mustard with a maroon border', F('contrast-borders', 40), 'Silks'],
    ['Rani pink, emerald and wine', F('contrast-borders', 55), 'Silks'],
    ['Teal with a navy border', F('contrast-borders', 70), 'Silks'],
    ['Colour stack, ready to ship', F('contrast-borders', 80), 'Silks'],
    ['Peacock blue drape', F('soft-silk-drape', 15), 'Drapes'],
    ['Magenta pallu detail', F('soft-silk-drape', 25), 'Drapes'],
    ['Teal and navy pallu', F('soft-silk-drape', 35), 'Drapes'],
  ].forEach(([t, file, tag]) => galIns.run(t, 'image', file, '', tag, s++));

  const offIns = db.prepare('INSERT INTO offers (title, description, badge, image, valid_till, sort) VALUES (?,?,?,?,?,?)');
  offIns.run('Launch prices on the online store', 'Celebrate our new website with special prices on handpicked silk, cotton and designer sarees — savings are shown on every product.', 'Launch offer', F('jewel-checks', 35), '', 0);
  offIns.run('Free shipping across India', 'Every order ships free, with cash on delivery available. Order online or message us on WhatsApp.', 'Free shipping', F('contrast-borders', 80), '', 1);
  offIns.run('See it before you buy', 'Want a closer look? Message us the saree code on WhatsApp and Chandana will send you extra photos or a short video.', 'Personal', PH('chandana-lavender-silk'), '', 2);
}

// first run of the online shop: categories + products
function seedShop() {
  if (db.prepare('SELECT 1 FROM shop_products').get()) return;
  const items = require('./shop-seed.json');
  const featured = new Set(['SAR001', 'SAR002', 'SAR004', 'SAR006', 'SAR021', 'SAR023', 'SAR024', 'SAR039']);
  const fresh = new Set(['SAR016', 'SAR019', 'SAR027', 'SAR030', 'SAR033', 'SAR034', 'SAR038', 'SAR040']);
  const CATS = [
    ['Silk Sarees', 'Kanchipuram, Banarasi, Mysore, Uppada, Gadwal and more — rich silks with zari borders and pallus.'],
    ['Bridal & Festive Sarees', 'Statement drapes for weddings, receptions and festivals.'],
    ['Handloom & Cotton Sarees', 'Handwoven cottons, linens and Kalamkari prints for everyday elegance and office wear.'],
    ['Georgette, Chiffon & Organza Sarees', 'Light, flowing sarees that are easy to drape and comfortable all day.'],
    ['Designer & Party Wear Sarees', 'Embroidered, sequinned and embellished sarees for evenings and celebrations.'],
    ['Ready-to-Wear Sarees', 'Pre-draped sarees you can wear in minutes.'],
  ];
  const catIns = db.prepare('INSERT INTO shop_categories (name, slug, description, sort) VALUES (?, ?, ?, ?)');
  const prIns = db.prepare(`INSERT INTO shop_products (code, name, slug, category_id, description, regular_price, sale_price, fabric, colour,
    length, set_details, sizes, blouse_piece, stock, image, is_featured, is_new, sort)
    VALUES (@code, @name, @slug, @category_id, @description, @regular_price, @sale_price, @fabric, @colour,
    @length, @set_details, @sizes, @blouse_piece, @stock, @image, @is_featured, @is_new, @sort)`);
  const mv = db.prepare("INSERT INTO stock_moves (product_id, change, stock_after, reason) VALUES (?, ?, ?, 'Opening stock')");
  db.transaction(() => {
    const catId = {};
    CATS.forEach(([name, desc], i) => { catId[name] = catIns.run(name, uniqueSlug('shop_categories', name), desc, i).lastInsertRowid; });
    items.forEach((p, i) => {
      if (!catId[p.category]) catId[p.category] = catIns.run(p.category, uniqueSlug('shop_categories', p.category), '', 99).lastInsertRowid;
      const id = prIns.run({ ...p, slug: uniqueSlug('shop_products', p.name), category_id: catId[p.category],
        image: `/media/shop/${p.code.toLowerCase()}.jpg`, is_featured: featured.has(p.code) ? 1 : 0, is_new: fresh.has(p.code) ? 1 : 0, sort: i }).lastInsertRowid;
      mv.run(id, p.stock, p.stock);
    });
  })();
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}

function uniqueSlug(table, base, excludeId) {
  let slug = slugify(base), n = 1;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`);
  while (q.get(slug, excludeId || 0)) slug = `${slugify(base)}-${++n}`;
  return slug;
}

function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

seed();
seedShop();

module.exports = { db, getSettings, slugify, uniqueSlug, DEFAULT_SETTINGS };
