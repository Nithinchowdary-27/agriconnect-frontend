# AgriConnect: Smart Agriculture Product & Market Information Platform

AgriConnect is a responsive web application designed for farmers, rural agricultural store owners, and agricultural officers across Telangana. It enables farmers to look up real-time certified seed and fertilizer inventories, compare prices across nearby dealers, navigate to stores via Google Maps, and track daily APMC mandi market rates.

---

## Tech Stack
- **Framework**: React.js 18 with [Vite](https://vitejs.dev/)
- **Routing**: React Router v6
- **Styling**: Tailwind CSS (custom agriculture palette: `#1F6F43`, `#1B3A2D`, `#F7FAF7`)
- **Mapping**: [Leaflet](https://leafletjs.com/) + OpenStreetMap with Google Maps Navigation integration
- **Charts**: [Recharts](https://recharts.org/) for APMC crop mandi price comparison
- **Icons**: [lucide-react](https://lucide.dev/)
- **State & Context**: Context API for Auth, Toast notifications, and Multilingual i18n
- **API Client**: Axios

---

## Demo Credentials

All accounts use password: `demo123`

| Role | Email | Password | Description |
| :--- | :--- | :--- | :--- |
| **Farmer** | `farmer@demo.com` | `demo123` | Searches inputs, views nearby dealers, tracks APMC rates |
| **Store Owner** | `owner@demo.com` | `demo123` | Manages stock quantities, edits prices, updates store profile |
| **Admin** | `admin@demo.com` | `demo123` | Approves store license requests, manages users, publishes crop rates |

*(A quick-fill button bar is also available directly on the login page for one-click testing.)*

---

## Quick Start & Running the Project

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run local development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:3000`.

3. **Build for production**:
   ```bash
   npm run build
   ```

---

## Switching from Mock Data to Live Flask REST API

The application strictly adheres to the service layer pattern. In [src/services/api.js](file:///Users/nithinchowdarybikkasani/Desktop/agriconnect-frontend/src/services/api.js):

```javascript
// Toggle this single flag to switch between mock state and Flask backend
export const USE_MOCK = true; // Set to false to connect live backend
```

When set to `false`, every API call uses an Axios instance with base URL from `VITE_API_URL` (default: `http://localhost:5000/api`) and automatically attaches the JWT from `localStorage` under `Authorization: Bearer <token>`.

---

## Expected Flask REST API Specification

To plug in a Flask + MySQL backend, implement the following REST endpoints:

### 1. Authentication
- `POST /api/auth/login`
  - **Request**: `{ "email": "farmer@demo.com", "password": "demo123" }`
  - **Response**: `{ "token": "jwt-token-string", "user": { "user_id": "usr-1", "name": "...", "email": "...", "role": "farmer", "phone": "..." } }`
- `POST /api/auth/register`
  - **Request**: `{ "name": "...", "email": "...", "phone": "...", "password": "...", "role": "farmer|store_owner", "storeName": "...", "address": "...", "lat": 17.38, "lng": 78.48 }`
  - **Response**: `{ "token": "jwt-token-string", "user": { ... } }`
- `GET /api/auth/me`
  - **Headers**: `Authorization: Bearer <token>`
  - **Response**: `{ "user": { ... } }`

### 2. Products & Search
- `GET /api/products/search?query=Urea&category=Fertilizer&userLat=17.38&userLng=78.48&sortBy=distance`
  - **Response**: Array of inventory records joined with product and store details:
    ```json
    [
      {
        "inventory_id": "store-1-prod-1",
        "product_id": "prod-1",
        "product_name": "Neem Coated Urea (45 kg)",
        "category": "Fertilizer",
        "product_desc": "Govt subsidized 46% Nitrogen...",
        "product_image": "https://...",
        "unit": "45 kg Bag",
        "store_id": "store-1",
        "store_name": "Kisan Seva Kendra - Shamshabad",
        "store_address": "Opp. Agriculture Market Yard, Shamshabad",
        "store_phone": "+91 98480 12345",
        "store_lat": 17.2403,
        "store_lng": 78.4294,
        "price": 266.0,
        "stock": 150,
        "distance": 16.5,
        "isLowestPrice": true
      }
    ]
    ```
- `GET /api/products`
  - **Response**: List of all catalog products (`product_id, name, category, description, unit, image`).

### 3. Stores & Locations
- `GET /api/stores/nearby?lat=17.3850&lng=78.4867&radius=100`
  - **Response**: Array of approved store records with computed distance, total products, and stock counts.
- `GET /api/stores/<store_id>`
  - **Response**: Store record including `inventory` array populated with product details.
- `PUT /api/stores/<store_id>`
  - **Request**: `{ "address": "...", "phone": "...", "lat": 17.24, "lng": 78.42 }`
  - **Response**: Updated store object.

### 4. Store Owner Inventory Management
- `GET /api/stores/<store_id>/inventory`
  - **Response**: Array of inventory items: `[{ "store_id", "product_id", "price", "stock", "product_name", "category", "unit" }]`
- `POST /api/stores/<store_id>/inventory`
  - **Request**: `{ "product_id": "prod-1", "price": 266, "stock": 100 }`
  - **Response**: `{ "success": true }`
- `PUT /api/stores/<store_id>/inventory/<product_id>`
  - **Request**: `{ "price": 270, "stock": 80 }`
  - **Response**: `{ "success": true }`
- `DELETE /api/stores/<store_id>/inventory/<product_id>`
  - **Response**: `{ "success": true }`

### 5. APMC Crop Market Prices
- `GET /api/crop-prices?crop=Paddy&lat=17.38&lng=78.48`
  - **Response**:
    ```json
    {
      "crop": "Paddy",
      "highestPrice": 2410,
      "lowestPrice": 2280,
      "marketsCount": 7,
      "prices": [
        {
          "id": "cp-6",
          "crop": "Paddy",
          "market": "Bowenpally (Hyderabad)",
          "price": 2410,
          "date": "2026-11-26",
          "variety": "Fine Super",
          "distance": 9.7,
          "isBestMarket": true
        }
      ]
    }
    ```
- `POST /api/crop-prices`
  - **Request**: `{ "crop": "Paddy", "market": "Warangal AMC", "price": 2350, "variety": "Fine", "date": "2026-11-26" }`
  - **Response**: Created record.
- `DELETE /api/crop-prices/<id>`
  - **Response**: `{ "success": true }`

### 6. Admin Governance
- `GET /api/admin/stats`
  - **Response**: `{ "totalUsers": 5, "totalStores": 10, "approvedStores": 8, "pendingStores": 2, "totalProducts": 23, "totalCropPrices": 29 }`
- `GET /api/admin/stores`
  - **Response**: All store records (both pending and approved).
- `POST /api/admin/stores/<store_id>/approve`
  - **Response**: Updated store object (`status: "approved"`).
- `POST /api/admin/stores/<store_id>/reject`
  - **Response**: Updated store object (`status: "rejected"`).
- `GET /api/admin/users?search=`
  - **Response**: List of users matching search term.
- `DELETE /api/admin/users/<user_id>`
  - **Response**: `{ "success": true }`

---

## Project Structure
```text
src/
├── components/
│   ├── ErrorBoundary.jsx   # Error boundary for smooth crash prevention
│   ├── Footer.jsx          # Agri footer with 24/7 toll-free Kisan Call Center
│   ├── Loader.jsx          # Spinner and skeleton loaders for cards
│   ├── MapView.jsx         # Leaflet OpenStreetMap with custom markers & directions
│   ├── Navbar.jsx          # Sticky nav with role-based routing, lang toggle & mobile menu
│   ├── PriceChart.jsx      # Recharts bar chart comparing mandi rates
│   ├── ProductCard.jsx     # Input card with lowest-price badge and Google Maps directions
│   ├── ProtectedRoute.jsx  # Role-based route guard
│   ├── StockBadge.jsx      # Badges for In Stock, Low Stock, and Out of Stock
│   └── StoreCard.jsx       # Dealer card with phone call and navigation links
├── context/
│   ├── AuthContext.jsx     # Session hydration, login, register, logout, role state
│   ├── LanguageContext.jsx # Multi-language translations (EN, Telugu, Hindi)
│   └── ToastContext.jsx    # Floating animated toast notification system
├── data/
│   └── mockData.js         # 8+ Hyderabad stores, 23 products, inventory & 7 APMC mandis
├── i18n/
│   ├── en.json             # English translations
│   ├── te.json             # Telugu translations (తెలుగు)
│   └── hi.json             # Hindi translations (हिंदी)
├── pages/
│   ├── AdminDashboard.jsx  # Store approval workflow, user management, crop price manager
│   ├── CropMarket.jsx      # APMC rates comparison, Recharts visualization, best selling mandi
│   ├── FarmerDashboard.jsx # Namaste banner, recent searches, quick links, helpline
│   ├── Landing.jsx         # Hero, 4 category cards, highlights, quick search
│   ├── Login.jsx           # Role tabs, demo accounts quick pill buttons, validation
│   ├── NearbyMap.jsx       # Leaflet map with stores, user GPS pin, list/map mobile toggle
│   ├── NotFound.jsx        # 404 handler
│   ├── OwnerDashboard.jsx  # Inline inventory editor, low stock alerts, profile editor
│   ├── ProductSearch.jsx   # Filters, geolocation GPS button, haversine distance, sorting
│   ├── Profile.jsx         # User profile viewer and editor
│   ├── Register.jsx        # Farmer and Store Owner registration with GPS coordinates
│   └── StoreDetails.jsx    # Full store inventory list, mini Leaflet map, call button
├── services/
│   └── api.js              # Service layer with USE_MOCK flag and Axios Flask client
└── utils/
    ├── distance.js         # Haversine distance formula & Google Maps directions URL
    └── formatters.js       # Indian Rupee currency (₹), stock badges, and dates
```

---

## Key Features & User Experience
1. **Farmer-Friendly UI**: High contrast, large click/tap targets, intuitive wording, and dual script support (English, Telugu, Hindi).
2. **True Geolocation & Distance Calculation**: Haversine formula determines straight-line kilometers from the farmer's GPS or manual city choice, sorted from closest to farthest.
3. **Open in Google Maps**: 1-click button using `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG` for driving directions.
4. **Lowest Price Highlight**: Automatically tags the cheapest distributor selling a particular product with a "Lowest Price" badge.
5. **Low Stock Alerts**: Notifies store owners whenever stock drops to 10 units or less.
