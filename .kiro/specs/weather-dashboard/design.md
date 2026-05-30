# Design Document — Weather Dashboard

## Overview

Weather Dashboard adalah aplikasi React + Vite yang menampilkan data cuaca statis lokal dengan estetika Apple Pro (dark mode, glassmorphism, tipografi SF Pro). Tidak ada pemanggilan API eksternal; seluruh data bersumber dari array of objects JavaScript di `src/data/weatherData.js`.

Tujuan utama proyek ini adalah sebagai media pembelajaran konsep-konsep inti React modern:
- Komponen fungsional dengan `useState`
- Aliran data satu arah: props down, callbacks up (Lifting State Up)
- CSS Modules untuk styling terisolasi per komponen
- Rendering dinamis dengan `.map()` dan `.filter()`
- Immutability — tidak ada mutasi langsung pada state atau data

---

## Architecture

### Prinsip Arsitektur

1. **Unidirectional Data Flow** — State utama (`selectedCity`, `searchQuery`, `activeFilter`) hidup di `App.jsx`. Data mengalir ke bawah via props; event mengalir ke atas via callback.
2. **Lifting State Up** — `CityList` tidak menyimpan state kota aktif; ia hanya memanggil `onCitySelect(city)` yang diterima dari `App.jsx`.
3. **Immutability** — Semua transformasi data menggunakan `.map()`, `.filter()`, spread operator. Tidak ada `.push()` atau mutasi langsung.
4. **CSS Modules** — Setiap komponen memiliki file `.module.css` tersendiri; tidak ada class global yang bocor.

### Diagram Aliran Data

```
App.jsx (state: selectedCity, searchQuery, activeFilter)
│
├── props: weatherData, searchQuery, activeFilter, selectedCity
│   callbacks: onCitySelect, onSearchChange, onFilterChange
│   └── CityList
│       ├── SearchBar (state lokal: inputValue → onSearchChange ke atas)
│       ├── FilterBar (onFilterChange ke atas)
│       └── WeatherCard × N (onCitySelect ke atas)
│
└── props: selectedCity
    └── HeroSection
        └── StatCard × 4 (humidity, windSpeed, uvIndex, feelsLike)
```

### Struktur File

```
src/
├── App.jsx                          # Komponen induk, state utama
├── App.module.css                   # Layout dashboard
├── main.jsx                         # Entry point
├── index.css                        # Global reset & CSS variables
├── data/
│   └── weatherData.js               # Array of objects, 6+ kota
└── components/
    ├── HeroSection/
    │   ├── HeroSection.jsx
    │   └── HeroSection.module.css
    ├── CityList/
    │   ├── CityList.jsx
    │   └── CityList.module.css
    ├── WeatherCard/
    │   ├── WeatherCard.jsx
    │   └── WeatherCard.module.css
    ├── SearchBar/
    │   ├── SearchBar.jsx
    │   └── SearchBar.module.css
    ├── FilterBar/
    │   ├── FilterBar.jsx
    │   └── FilterBar.module.css
    └── StatCard/
        ├── StatCard.jsx
        └── StatCard.module.css
```

---

## Components and Interfaces

### 1. `App.jsx` — Dashboard Induk

**Tanggung jawab:** Menyimpan seluruh state utama, mengkomposisi layout, mendistribusikan data dan callback.

```jsx
// State
const [selectedCity, setSelectedCity] = useState(weatherData[0]);
const [searchQuery, setSearchQuery]   = useState('');
const [activeFilter, setActiveFilter] = useState('All');

// Derived data (tidak perlu state tambahan)
const filteredCities = weatherData
  .filter(city => activeFilter === 'All' || city.condition === activeFilter)
  .filter(city => city.city.toLowerCase().includes(searchQuery.toLowerCase()));
```

**Props yang diteruskan:**
| Ke komponen | Props |
|---|---|
| `HeroSection` | `city={selectedCity}` |
| `CityList` | `cities={filteredCities}`, `selectedCity`, `onCitySelect`, `searchQuery`, `onSearchChange`, `activeFilter`, `onFilterChange`, `allConditions` |

---

### 2. `src/data/weatherData.js`

**Tanggung jawab:** Sumber data tunggal (single source of truth) untuk seluruh data cuaca.

```js
export const weatherData = [ /* array of objects */ ];
export const CONDITIONS = ['All', 'Sunny', 'Cloudy', 'Rainy', 'Stormy', 'Windy'];
```

---

### 3. `HeroSection.jsx`

**Tanggung jawab:** Menampilkan detail lengkap kota aktif + baris StatCard.

**Props interface:**
```jsx
function HeroSection({ city }) {
  const { city: cityName, country, temperature, condition, icon,
          humidity, windSpeed, uvIndex, feelsLike } = city;
  // ...
}
```

**Render:**
- Nama kota + kode negara
- Ikon cuaca besar + suhu + kondisi
- Baris 4 `StatCard`: humidity, windSpeed, uvIndex, feelsLike

---

### 4. `CityList.jsx`

**Tanggung jawab:** Merender `SearchBar`, `FilterBar`, dan daftar `WeatherCard`.

**Props interface:**
```jsx
function CityList({
  cities, selectedCity, onCitySelect,
  searchQuery, onSearchChange,
  activeFilter, onFilterChange, allConditions
}) { /* ... */ }
```

**Render:**
- `<SearchBar value={searchQuery} onChange={onSearchChange} />`
- `<FilterBar activeFilter={activeFilter} onFilterChange={onFilterChange} conditions={allConditions} />`
- `cities.map(city => <WeatherCard key={city.id} city={city} isActive={city.id === selectedCity.id} onSelect={onCitySelect} />)`
- Jika `cities.length === 0`: pesan "Tidak ada kota yang cocok dengan pencarian."

---

### 5. `WeatherCard.jsx`

**Tanggung jawab:** Kartu satu kota; highlight jika aktif.

**Props interface:**
```jsx
function WeatherCard({ city, isActive, onSelect }) {
  const { id, city: cityName, condition, temperature, icon } = city;
  // ...
}
```

**Render:**
- Class CSS tambahan `styles.active` jika `isActive === true`
- Ikon, nama kota, kondisi, suhu
- `onClick={() => onSelect(city)}`

---

### 6. `SearchBar.jsx`

**Tanggung jawab:** Input teks pencarian. State lokal `inputValue` di-sync ke atas via `onChange`.

**Props interface:**
```jsx
function SearchBar({ value, onChange }) { /* ... */ }
```

> **Catatan desain:** `value` dikontrol dari luar (controlled component) — `App.jsx` menyimpan `searchQuery`, `SearchBar` hanya meneruskan perubahan via `onChange`. Ini memungkinkan reset filter dari luar.

---

### 7. `FilterBar.jsx`

**Tanggung jawab:** Tombol filter kondisi cuaca.

**Props interface:**
```jsx
function FilterBar({ conditions, activeFilter, onFilterChange }) {
  // conditions: ['All', 'Sunny', 'Cloudy', ...]
}
```

**Render:**
- `conditions.map(cond => <button key={cond} className={cond === activeFilter ? styles.active : ''} onClick={() => onFilterChange(cond)}>{cond}</button>)`

---

### 8. `StatCard.jsx`

**Tanggung jawab:** Kartu statistik reusable untuk satu metrik cuaca.

**Props interface:**
```jsx
function StatCard({ label, value, unit, icon }) { /* ... */ }
```

**Render (layout vertikal):**
```
[icon]
[label]
[value] [unit]
```

---

## Data Models

### WeatherCity Object

```js
{
  id: string,          // Unik, e.g. "jakarta-id"
  city: string,        // Nama kota, e.g. "Jakarta"
  country: string,     // Kode negara ISO 3166-1 alpha-2, e.g. "ID"
  temperature: number, // Celsius, e.g. 32
  condition: string,   // "Sunny" | "Cloudy" | "Rainy" | "Stormy" | "Windy"
  humidity: number,    // 0–100 (persentase)
  windSpeed: number,   // km/h
  uvIndex: number,     // 0–11
  feelsLike: number,   // Celsius
  icon: string         // Emoji, e.g. "☀️"
}
```

### Contoh Data (6 kota)

```js
export const weatherData = [
  { id: 'jakarta-id',   city: 'Jakarta',    country: 'ID', temperature: 32, condition: 'Sunny',   humidity: 78, windSpeed: 12, uvIndex: 9,  feelsLike: 36, icon: '☀️'  },
  { id: 'tokyo-jp',     city: 'Tokyo',      country: 'JP', temperature: 18, condition: 'Cloudy',  humidity: 65, windSpeed: 20, uvIndex: 3,  feelsLike: 16, icon: '☁️'  },
  { id: 'london-gb',    city: 'London',     country: 'GB', temperature: 12, condition: 'Rainy',   humidity: 88, windSpeed: 25, uvIndex: 1,  feelsLike: 9,  icon: '🌧️' },
  { id: 'newyork-us',   city: 'New York',   country: 'US', temperature: 22, condition: 'Windy',   humidity: 55, windSpeed: 40, uvIndex: 5,  feelsLike: 19, icon: '💨'  },
  { id: 'sydney-au',    city: 'Sydney',     country: 'AU', temperature: 26, condition: 'Sunny',   humidity: 60, windSpeed: 15, uvIndex: 8,  feelsLike: 27, icon: '☀️'  },
  { id: 'dubai-ae',     city: 'Dubai',      country: 'AE', temperature: 41, condition: 'Stormy',  humidity: 45, windSpeed: 55, uvIndex: 11, feelsLike: 44, icon: '⛈️' },
];
```

### State Shape (App.jsx)

```js
selectedCity: WeatherCity   // Objek kota aktif (referensi ke item di weatherData)
searchQuery:  string        // Teks pencarian, default ''
activeFilter: string        // Kondisi aktif, default 'All'
```

### Derived Data (tidak disimpan di state)

```js
filteredCities: WeatherCity[]  // Hasil .filter() dari weatherData
allConditions:  string[]       // ['All', ...unique conditions dari weatherData]
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Validasi struktur data WeatherCity

*For any* objek di dalam array `weatherData`, objek tersebut SHALL memiliki semua properti wajib (`id`, `city`, `country`, `temperature`, `condition`, `humidity`, `windSpeed`, `uvIndex`, `feelsLike`, `icon`) dengan tipe data yang benar (`id` bertipe string, `temperature` bertipe number, `humidity` bernilai 0–100, dst.).

**Validates: Requirements 1.2**

---

### Property 2: Filter nama bersifat case-insensitive substring

*For any* string pencarian dan array kota, semua kota yang dikembalikan oleh `filterCities` SHALL memiliki nama kota yang mengandung string pencarian tersebut (case-insensitive), dan tidak ada kota yang namanya mengandung string pencarian yang tidak dikembalikan.

**Validates: Requirements 5.2**

---

### Property 3: Filter kondisi bersifat subset ketat

*For any* kondisi cuaca yang dipilih (bukan `"All"`) dan array kota, semua kota yang dikembalikan oleh `filterCities` SHALL memiliki `condition` yang sama persis dengan filter yang aktif.

**Validates: Requirements 5.4**

---

### Property 4: Filter gabungan bersifat konjungtif (AND)

*For any* kombinasi `searchQuery` dan `activeFilter`, setiap kota dalam hasil `filterCities` SHALL memenuhi KEDUA kondisi secara bersamaan: nama mengandung `searchQuery` (case-insensitive) DAN `condition` sesuai `activeFilter` (atau `activeFilter === 'All'`).

**Validates: Requirements 5.5**

---

### Property 5: Filter tidak memutasi data asli

*For any* operasi `filterCities` dengan input apapun, array `weatherData` yang dioper sebagai argumen SHALL tetap tidak berubah — panjang array dan setiap objek di dalamnya identik sebelum dan sesudah pemanggilan fungsi.

**Validates: Requirements 8.4, 8.5**

---

### Property 6: WeatherCard aktif hanya satu pada satu waktu

*For any* daftar kota dan kota yang dipilih sebagai aktif, tepat satu `WeatherCard` dalam daftar SHALL memiliki class CSS `active` — yaitu kartu yang `id`-nya sama dengan `selectedCity.id`. Semua kartu lain tidak memiliki class `active`.

**Validates: Requirements 4.3**

---

### Property 7: StatCard merender semua field yang diperlukan

*For any* kombinasi `label`, `value`, `unit`, dan `icon` yang valid, komponen `StatCard` SHALL merender keempat field tersebut dalam output-nya sehingga semuanya dapat ditemukan di DOM.

**Validates: Requirements 6.1, 6.2**

---

### Property 8: HeroSection merender semua data kota aktif

*For any* objek `WeatherCity` yang valid, komponen `HeroSection` SHALL merender nama kota, kode negara, suhu, kondisi, ikon, serta keempat StatCard (humidity, windSpeed, uvIndex, feelsLike) dengan nilai yang sesuai dari objek tersebut.

**Validates: Requirements 3.1, 3.3**

---

### Property 9: CityList merender jumlah kartu yang tepat

*For any* array kota yang dioper ke `CityList`, jumlah `WeatherCard` yang dirender SHALL sama persis dengan panjang array tersebut.

**Validates: Requirements 4.1**

---

### Property 10: Klik WeatherCard memanggil callback dengan kota yang benar

*For any* kota dalam daftar, ketika `WeatherCard` kota tersebut diklik, callback `onCitySelect` SHALL dipanggil tepat satu kali dengan objek kota yang diklik sebagai argumen.

**Validates: Requirements 4.2**

---

## Error Handling

### Data Tidak Lengkap (Requirement 1.4)

Komponen yang mengonsumsi data cuaca harus defensif terhadap properti yang hilang:

```jsx
// WeatherCard — gunakan optional chaining dan fallback
function WeatherCard({ city, isActive, onSelect }) {
  const { city: cityName = 'Unknown', condition = '—', temperature = '—', icon = '🌡️' } = city ?? {};
  // ...
}
```

Strategi:
- Gunakan default value pada destructuring untuk setiap properti yang dirender
- `HeroSection` dan `WeatherCard` tidak crash jika satu properti `undefined`
- `CityList` merender kota lain yang datanya lengkap; kota dengan data rusak tetap dirender dengan fallback

### Filter Menghasilkan Daftar Kosong (Requirement 5.6)

```jsx
{filteredCities.length === 0 && (
  <p className={styles.emptyMessage}>
    Tidak ada kota yang cocok dengan pencarian.
  </p>
)}
```

### State Awal (Requirement 3.5)

`selectedCity` diinisialisasi dengan `weatherData[0]` sehingga `HeroSection` selalu memiliki data untuk dirender saat pertama kali mount.

---

## Testing Strategy

### Penilaian PBT

Fitur ini adalah aplikasi React dengan data statis dan logika filter murni (pure functions). Logika filter di `App.jsx` (`filteredCities`) adalah fungsi murni yang menerima array + string + string dan mengembalikan array — ini **cocok untuk property-based testing**.

Komponen UI (rendering, CSS Modules, glassmorphism) **tidak cocok untuk PBT** — gunakan snapshot test.

### Library

- **Property-based testing:** [fast-check](https://github.com/dubzzz/fast-check) `^3.x`
- **Unit/snapshot testing:** Vitest + @testing-library/react

### Unit Tests (Contoh Spesifik)

| Test | Deskripsi |
|---|---|
| `filterCities('Sunny', '')` | Mengembalikan hanya kota Sunny |
| `filterCities('All', 'tok')` | Mengembalikan Tokyo |
| `filterCities('Rainy', 'xyz')` | Mengembalikan array kosong |
| `StatCard` render | Menampilkan label, value, unit |
| `WeatherCard` active | Class `active` ada jika `isActive=true` |
| `WeatherCard` inactive | Class `active` tidak ada jika `isActive=false` |

### Property-Based Tests

Setiap property test dikonfigurasi minimum **100 iterasi**.

Tag format: `Feature: weather-dashboard, Property {N}: {deskripsi}`

| Property | Tag | Target | Deskripsi |
|---|---|---|---|
| Property 1 | `Feature: weather-dashboard, Property 1: validasi struktur data` | `weatherData` | Setiap objek memiliki semua properti wajib dengan tipe benar |
| Property 2 | `Feature: weather-dashboard, Property 2: filter nama case-insensitive` | `filterCities` | Generate string pencarian acak, semua hasil mengandung string tersebut |
| Property 3 | `Feature: weather-dashboard, Property 3: filter kondisi subset` | `filterCities` | Generate kondisi acak, semua hasil memiliki kondisi tersebut |
| Property 4 | `Feature: weather-dashboard, Property 4: filter gabungan AND` | `filterCities` | Generate kombinasi filter acak, hasil memenuhi kedua kondisi |
| Property 5 | `Feature: weather-dashboard, Property 5: filter tidak memutasi data` | `filterCities` | Input filter apapun, `weatherData` tidak berubah |
| Property 6 | `Feature: weather-dashboard, Property 6: hanya satu WeatherCard aktif` | `WeatherCard` | Generate daftar kota dan kota aktif acak, tepat satu kartu aktif |
| Property 7 | `Feature: weather-dashboard, Property 7: StatCard merender semua field` | `StatCard` | Generate props acak, semua field tampil di DOM |
| Property 8 | `Feature: weather-dashboard, Property 8: HeroSection merender semua data kota` | `HeroSection` | Generate WeatherCity acak, semua field + 4 StatCard tampil |
| Property 9 | `Feature: weather-dashboard, Property 9: CityList merender jumlah kartu tepat` | `CityList` | Generate array kota acak, jumlah kartu = panjang array |
| Property 10 | `Feature: weather-dashboard, Property 10: klik WeatherCard memanggil callback` | `WeatherCard` | Generate kota acak, klik kartu, callback dipanggil dengan kota yang benar |

### Snapshot Tests

- `HeroSection` — snapshot untuk kota dengan data lengkap
- `WeatherCard` — snapshot untuk state aktif dan tidak aktif
- `FilterBar` — snapshot untuk setiap kondisi aktif
- `App` — smoke test: render tanpa crash

### Catatan Implementasi

- Ekstrak logika filter ke fungsi murni `filterCities(cities, condition, query)` di file terpisah (`src/utils/filterCities.js`) agar mudah diuji tanpa React
- Property tests menarget fungsi `filterCities` secara langsung, bukan komponen React
- Snapshot tests menggunakan `@testing-library/react` + `vitest`
