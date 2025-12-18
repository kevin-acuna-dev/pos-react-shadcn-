# POS System - Sistema de Punto de Venta

Point of sale system developed with Next.js, TypeScript, and shadcn/ui.

Sistema de punto de venta desarrollado con Next.js, TypeScript y shadcn/ui.

## Features / Características

- Product management with variants (sizes, colors, etc.) / Gestión de productos con variantes (tallas, colores, etc.)
- Point of sale (POS) with shopping cart / Punto de venta (POS) con carrito de compras
- Customer management / Gestión de clientes
- Sales history / Historial de ventas
- Invoice generation / Generación de facturas
- Barcode generation and scanning / Códigos de barras (generación y escaneo)
- Inventory with low stock alerts / Inventario con alertas de stock bajo
- Sales reports / Reportes de ventas
- SQLite database / Base de datos SQLite
- Responsive design / Diseño responsive

## Requirements / Requisitos

- Node.js 18 or higher / Node.js 18 o superior
- npm or yarn

## Installation / Instalación

1. Clone the repository / Clonar el repositorio:
```bash
git clone <repository-url>
cd shadcdn
```

2. Install dependencies / Instalar dependencias:
```bash
npm install
```

3. Run the development server / Ejecutar el servidor de desarrollo:
```bash
npm run dev
```

4. Open in browser / Abrir en el navegador:
```
http://localhost:3000
```

## Project Structure / Estructura del Proyecto

```
shadcdn/
├── app/                    # Next.js routes and pages / Rutas y páginas de Next.js
│   ├── api/               # API routes
│   └── page.tsx           # Main page / Página principal
├── components/            # React components / Componentes React
│   ├── ui/               # shadcn/ui components / Componentes de shadcn/ui
│   ├── pos/              # POS components / Componentes del POS
│   ├── products/         # Product management / Gestión de productos
│   ├── customers/        # Customer management / Gestión de clientes
│   └── ...
├── hooks/                # Custom hooks
├── lib/                  # Utilities and business logic / Utilidades y lógica de negocio
│   ├── db.ts            # Database configuration / Configuración de base de datos
│   ├── data.ts          # Data access / Acceso a datos
│   └── services/        # API services / Servicios API
├── types/                # TypeScript definitions / Definiciones TypeScript
└── data/                 # SQLite database (auto-generated) / Base de datos SQLite (generada automáticamente)
```

## Technologies Used / Tecnologías Utilizadas

- Next.js 14
- React 18
- TypeScript
- shadcn/ui
- Tailwind CSS
- SQLite (better-sqlite3)
- ZXing (barcode scanning / escaneo de códigos de barras)
- JsBarcode (barcode generation / generación de códigos de barras)

## Available Scripts / Scripts Disponibles

- `npm run dev` - Start development server / Inicia el servidor de desarrollo
- `npm run build` - Build for production / Construye la aplicación para producción
- `npm run start` - Start production server / Inicia el servidor de producción
- `npm run lint` - Run linter / Ejecuta el linter

## Database / Base de Datos

The system uses SQLite as database. The file `data/pos.db` is automatically created when running the application for the first time.

El sistema utiliza SQLite como base de datos. El archivo `data/pos.db` se crea automáticamente al ejecutar la aplicación por primera vez.

## Configuration / Configuración

The system is configured for Colombia / El sistema está configurado para Colombia:
- Currency: Colombian Pesos (COP) / Moneda: Pesos Colombianos (COP)
- Tax rate: 19% / IVA: 19%
- Phone format: +57 XXX XXX XXXX / Formato de teléfono: +57 XXX XXX XXXX
- Barcode prefix: 770 (Colombia) / Prefijo de código de barras: 770 (Colombia)

## License / Licencia

This project is open source and available under the MIT License.

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
