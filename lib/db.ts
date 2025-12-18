import Database from "better-sqlite3"
import { existsSync, mkdirSync } from "fs"
import { join } from "path"

const dbPath = join(process.cwd(), "data", "pos.db")

if (!existsSync(join(process.cwd(), "data"))) {
  mkdirSync(join(process.cwd(), "data"), { recursive: true })
}

const db = new Database(dbPath)

db.pragma("journal_mode = WAL")

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL,
    description TEXT,
    barcode TEXT UNIQUE,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    name TEXT NOT NULL,
    value TEXT NOT NULL,
    price_modifier REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    barcode TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE(product_id, name, value)
  );

  CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);

  CREATE TABLE IF NOT EXISTS product_variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    name TEXT NOT NULL,
    value TEXT NOT NULL,
    price_modifier REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    barcode TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE(product_id, name, value)
  );

  CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    total_purchases REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    customer_id TEXT,
    customer_name TEXT,
    subtotal REAL NOT NULL,
    tax REAL NOT NULL,
    total REAL NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    variant_id TEXT,
    variant_info TEXT,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
  );

  CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date);
  CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id);
  CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);
  CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);
  CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
`)

try {
  const tableInfo = db.prepare("PRAGMA table_info(products)").all() as any[]
  const hasVariantsColumn = tableInfo.find(col => col.name === "has_variants")
  if (!hasVariantsColumn) {
    db.exec(`ALTER TABLE products ADD COLUMN has_variants INTEGER NOT NULL DEFAULT 0`)
    console.log("Added has_variants column to products table")
  }
} catch (error) {
  console.error("Error checking/adding has_variants column:", error)
}

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      value TEXT NOT NULL,
      price_modifier REAL NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      barcode TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(product_id, name, value)
    )
  `)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id)`)
} catch (error) {
  console.log("Table product_variants already exists or error creating it:", error)
}

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      variant_id TEXT,
      variant_info TEXT,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id),
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    )
  `)
} catch (error) {
  console.log("Table sale_items already exists or error creating it:", error)
}

try {
  db.exec(`ALTER TABLE sale_items ADD COLUMN variant_id TEXT`)
} catch (error) {
  console.log("Column variant_id already exists or error adding it:", error)
}

try {
  db.exec(`ALTER TABLE sale_items ADD COLUMN variant_info TEXT`)
} catch (error) {
  console.log("Column variant_info already exists or error adding it:", error)
}

const insertDefaultProducts = db.prepare(`
  INSERT OR IGNORE INTO products (id, name, price, stock, category, barcode, active)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

const defaultProducts = [
  ["1", "Laptop Dell XPS 15", 4999999, 12, "Electrónicos", "7701234567890", 1],
  ["2", "Mouse Logitech MX Master", 399900, 45, "Accesorios", "7701234567891", 1],
  ["3", "Teclado Mecánico RGB", 599900, 28, "Accesorios", "7701234567892", 1],
  ["4", "Monitor 27\" 4K", 1799900, 15, "Electrónicos", "7701234567893", 1],
  ["5", "Auriculares Sony WH-1000XM4", 1399900, 22, "Audio", "7701234567894", 1],
  ["6", "Webcam Logitech C920", 319900, 38, "Accesorios", "7701234567895", 1],
]

const insertDefaultCustomers = db.prepare(`
  INSERT OR IGNORE INTO customers (id, name, email, phone, total_purchases)
  VALUES (?, ?, ?, ?, ?)
`)

const defaultCustomers = [
  ["1", "Juan Pérez", "juan@example.com", "+57 300 123 4567", 5249950],
  ["2", "María García", "maria@example.com", "+57 300 234 5678", 1249980],
  ["3", "Carlos López", "carlos@example.com", "+57 300 345 6789", 3299960],
]

const transaction = db.transaction(() => {
  for (const product of defaultProducts) {
    insertDefaultProducts.run(...product)
  }
  for (const customer of defaultCustomers) {
    insertDefaultCustomers.run(...customer)
  }
})

transaction()

export default db

