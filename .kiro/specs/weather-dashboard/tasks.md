# Implementation Plan: Weather Dashboard

## Overview

Implementasi Weather Dashboard React + Vite dengan data cuaca statis lokal, UI bergaya Apple Pro (dark mode, glassmorphism), dan arsitektur komponen unidirectional. Setiap task dibangun secara inkremental — mulai dari data dan utilitas, lalu komponen dasar, kemudian komponen komposit, dan terakhir wiring di `App.jsx`.

## Tasks

- [x] 1. Setup dependency dan konfigurasi testing
  - Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, dan `fast-check` sebagai devDependencies
  - Tambahkan script `"test": "vitest --run"` ke `package.json`
  - Konfigurasi Vitest di `vite.config.js`: tambahkan `test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' }`
  - Buat file `src/setupTests.js` yang mengimpor `@testing-library/jest-dom`
  - _Requirements: —_ (prasyarat teknis)

- [-] 2. Buat data cuaca statis dan utilitas filter
  - [-] 2.1 Buat `src/data/weatherData.js`
    - Definisikan dan ekspor `weatherData` sebagai array of objects dengan 6+ kota (Jakarta, Tokyo, London, New York, Sydney, Dubai)
    - Setiap objek memuat: `id`, `city`, `country`, `temperature`, `condition`, `humidity`, `windSpeed`, `uvIndex`, `feelsLike`, `icon`
    - Ekspor juga konstanta `CONDITIONS = ['All', 'Sunny', 'Cloudy', 'Rainy', 'Stormy', 'Windy']`
    - _Requirements: 1.1, 1.2_

  - [ ] 2.2 Buat `src/utils/filterCities.js`
    - Implementasikan pure function `filterCities(cities, condition, query)` yang mengembalikan array kota hasil filter
    - Filter kondisi: jika `condition !== 'All'`, hanya kembalikan kota dengan `city.condition === condition`
    - Filter nama: hanya kembalikan kota yang `city.city.toLowerCase().includes(query.toLowerCase())`
    - Kedua filter diterapkan secara bersamaan (AND)
    - Fungsi tidak boleh memutasi array input
    - _Requirements: 5.2, 5.4, 5.5, 8.4, 8.5_

  - [ ]* 2.3 Tulis property tests untuk `filterCities` (`src/utils/filterCities.test.js`)
    - **Property 2: Filter nama bersifat case-insensitive substring**
    - **Validates: Requirements 5.2**
    - **Property 3: Filter kondisi bersifat subset ketat**
    - **Validates: Requirements 5.4**
    - **Property 4: Filter gabungan bersifat konjungtif (AND)**
    - **Validates: Requirements 5.5**
    - **Property 5: Filter tidak memutasi data asli**
    - **Validates: Requirements 8.4, 8.5**
    - Gunakan `fc.string()` dan `fc.constantFrom(...CONDITIONS)` sebagai arbitrary
    - Minimum 100 iterasi per property

  - [ ]* 2.4 Tulis property test untuk validasi struktur `weatherData`
    - **Property 1: Validasi struktur data WeatherCity**
    - **Validates: Requirements 1.2**
    - Iterasi setiap objek di `weatherData`, verifikasi semua properti wajib ada dengan tipe yang benar
    - `humidity` bernilai 0–100, `uvIndex` bernilai 0–11, `condition` adalah salah satu dari 5 nilai valid

- [x] 3. Checkpoint — Pastikan semua tests utilitas lulus
  - Pastikan semua tests lulus, tanyakan ke user jika ada pertanyaan.

- [x] 4. Buat global styles dan CSS variables
  - Tulis ulang `src/index.css` dengan global reset dan CSS custom properties
  - Definisikan CSS variables: `--bg-primary`, `--bg-secondary`, `--bg-glass`, `--text-primary`, `--text-secondary`, `--accent-blue`, `--border-color`, `--blur-amount`, `--radius-card`, `--radius-button`
  - Gunakan palet dark mode bergaya Apple Pro (background `#0a0a0f`, aksen biru `#0a84ff`)
  - Tambahkan `font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif` pada `body`
  - Tambahkan `@media (prefers-color-scheme: dark)` block
  - _Requirements: 7.2, 7.5, 2.5_

- [x] 5. Implementasi komponen `StatCard`
  - [x] 5.1 Buat `src/components/StatCard/StatCard.jsx`
    - Terima props: `label`, `value`, `unit`, `icon`
    - Gunakan destructuring pada props
    - Render layout vertikal: icon → label → value + unit
    - _Requirements: 6.1, 6.2, 6.3, 8.6_

  - [x] 5.2 Buat `src/components/StatCard/StatCard.module.css`
    - Styling glassmorphism: `background: var(--bg-glass)`, `backdrop-filter: blur(var(--blur-amount))`
    - `border-radius: var(--radius-card)`, border tipis semi-transparan
    - Layout vertikal dengan flexbox, padding konsisten
    - _Requirements: 6.4, 7.1, 7.3_

  - [x]* 5.3 Tulis property test untuk `StatCard`
    - **Property 7: StatCard merender semua field yang diperlukan**
    - **Validates: Requirements 6.1, 6.2**
    - Generate props acak (`label`, `value`, `unit`, `icon`) dengan `fc.string()` dan `fc.oneof(fc.string(), fc.integer())`
    - Verifikasi semua field tampil di DOM menggunakan `@testing-library/react`

- [-] 6. Implementasi komponen `WeatherCard`
  - [x] 6.1 Buat `src/components/WeatherCard/WeatherCard.jsx`
    - Terima props: `city`, `isActive`, `onSelect`
    - Gunakan destructuring dengan default values: `city: cityName = 'Unknown'`, `condition = '—'`, `temperature = '—'`, `icon = '🌡️'`
    - Render: icon, nama kota, kondisi, suhu
    - Tambahkan class `styles.active` secara kondisional jika `isActive === true`
    - `onClick={() => onSelect(city)}`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 1.4, 8.6_

  - [x] 6.2 Buat `src/components/WeatherCard/WeatherCard.module.css`
    - Glassmorphism card styling
    - Class `.active` dengan border biru (`var(--accent-blue)`) dan background lebih terang
    - Transisi CSS `transition: all 200ms ease` pada hover dan state aktif
    - `border-radius: var(--radius-card)`, cursor pointer
    - _Requirements: 4.3, 7.3, 7.4, 7.5_

  - [-]* 6.3 Tulis property test untuk `WeatherCard`
    - **Property 6: WeatherCard aktif hanya satu pada satu waktu**
    - **Validates: Requirements 4.3**
    - Generate array kota acak dan satu kota aktif, render seluruh daftar `WeatherCard`, verifikasi tepat satu kartu memiliki class `active`
    - **Property 10: Klik WeatherCard memanggil callback dengan kota yang benar**
    - **Validates: Requirements 4.2**
    - Generate kota acak, klik kartu, verifikasi callback dipanggil tepat sekali dengan objek kota yang benar

  - [ ]* 6.4 Tulis unit tests untuk `WeatherCard`
    - Test: class `active` ada jika `isActive=true`
    - Test: class `active` tidak ada jika `isActive=false`
    - Test: render dengan data tidak lengkap (fallback values) tidak crash
    - _Requirements: 4.3, 1.4_

- [x] 7. Implementasi komponen `SearchBar`
  - [x] 7.1 Buat `src/components/SearchBar/SearchBar.jsx`
    - Terima props: `value`, `onChange`
    - Render `<input type="text">` sebagai controlled component (`value={value}`, `onChange={e => onChange(e.target.value)}`)
    - Tambahkan placeholder "Cari kota..." dan atribut `aria-label`
    - _Requirements: 5.1, 5.7, 8.6_

  - [x] 7.2 Buat `src/components/SearchBar/SearchBar.module.css`
    - Input styling dark mode: background semi-transparan, border tipis, teks putih
    - Focus state dengan border biru (`var(--accent-blue)`)
    - `border-radius: var(--radius-button)`, padding konsisten
    - Transisi `transition: border-color 200ms ease` pada focus
    - _Requirements: 5.7, 7.1, 7.4_

- [x] 8. Implementasi komponen `FilterBar`
  - [x] 8.1 Buat `src/components/FilterBar/FilterBar.jsx`
    - Terima props: `conditions`, `activeFilter`, `onFilterChange`
    - Gunakan destructuring pada props
    - Render `conditions.map(cond => <button key={cond} ...>)` 
    - Tambahkan class `styles.active` secara kondisional jika `cond === activeFilter`
    - `onClick={() => onFilterChange(cond)}`
    - _Requirements: 5.3, 5.4, 8.6_

  - [x] 8.2 Buat `src/components/FilterBar/FilterBar.module.css`
    - Layout horizontal dengan flexbox, `gap` antar tombol
    - Tombol default: background transparan, border tipis, teks `var(--text-secondary)`
    - Tombol `.active`: background `var(--accent-blue)`, teks putih
    - Transisi `transition: all 200ms ease` pada hover dan state aktif
    - `border-radius: var(--radius-button)`
    - _Requirements: 5.7, 7.1, 7.4, 7.5_

- [x] 9. Implementasi komponen `HeroSection`
  - [x] 9.1 Buat `src/components/HeroSection/HeroSection.jsx`
    - Terima props: `city`
    - Gunakan destructuring dengan default values untuk semua properti yang dirender
    - Render: nama kota + kode negara, ikon cuaca besar, suhu, kondisi
    - Render baris 4 `StatCard`: humidity (`💧`), windSpeed (`💨`), uvIndex (`☀️`), feelsLike (`🌡️`)
    - _Requirements: 3.1, 3.3, 3.4, 8.6_

  - [x] 9.2 Buat `src/components/HeroSection/HeroSection.module.css`
    - Glassmorphism card besar sebagai hero container
    - Layout: nama kota + negara di atas, ikon + suhu di tengah (font besar), kondisi di bawah ikon
    - Baris StatCard menggunakan flexbox horizontal dengan `gap`
    - _Requirements: 3.4, 7.1, 7.3, 7.5_

  - [ ]* 9.3 Tulis property test untuk `HeroSection`
    - **Property 8: HeroSection merender semua data kota aktif**
    - **Validates: Requirements 3.1, 3.3**
    - Generate objek `WeatherCity` acak menggunakan `fc.record({...})`
    - Verifikasi nama kota, kode negara, suhu, kondisi, ikon, dan keempat nilai StatCard tampil di DOM

- [x] 10. Implementasi komponen `CityList`
  - [x] 10.1 Buat `src/components/CityList/CityList.jsx`
    - Terima props: `cities`, `selectedCity`, `onCitySelect`, `searchQuery`, `onSearchChange`, `activeFilter`, `onFilterChange`, `allConditions`
    - Render `<SearchBar>`, `<FilterBar>`, lalu `cities.map(city => <WeatherCard key={city.id} ...>)`
    - Jika `cities.length === 0`, render `<p>Tidak ada kota yang cocok dengan pencarian.</p>`
    - _Requirements: 4.1, 4.2, 4.4, 4.5, 5.6, 8.6_

  - [x] 10.2 Buat `src/components/CityList/CityList.module.css`
    - Layout kolom vertikal dengan `gap` antar kartu
    - Container dengan `overflow-y: auto` dan `max-height` untuk scroll
    - Pesan kosong: teks `var(--text-secondary)`, teks tengah
    - _Requirements: 4.5, 7.1_

  - [ ]* 10.3 Tulis property test untuk `CityList`
    - **Property 9: CityList merender jumlah kartu yang tepat**
    - **Validates: Requirements 4.1**
    - Generate array kota acak (panjang 0–20) menggunakan `fc.array(fc.record({...}))`
    - Verifikasi jumlah `WeatherCard` yang dirender sama persis dengan panjang array

  - [ ]* 10.4 Tulis unit tests untuk `CityList`
    - Test: render pesan kosong jika `cities = []`
    - Test: render `SearchBar` dan `FilterBar`
    - _Requirements: 5.6_

- [ ] 11. Checkpoint — Pastikan semua component tests lulus
  - Pastikan semua tests lulus, tanyakan ke user jika ada pertanyaan.

- [x] 12. Wiring di `App.jsx` dan `App.module.css`
  - [x] 12.1 Tulis ulang `src/App.jsx` sebagai komponen induk
    - Impor `weatherData` dan `CONDITIONS` dari `src/data/weatherData.js`
    - Impor `filterCities` dari `src/utils/filterCities.js`
    - Impor semua komponen: `HeroSection`, `CityList`
    - Definisikan state: `selectedCity` (default `weatherData[0]`), `searchQuery` (default `''`), `activeFilter` (default `'All'`)
    - Hitung `filteredCities` menggunakan `filterCities(weatherData, activeFilter, searchQuery)` sebagai derived data (bukan state)
    - Hitung `allConditions` dari `CONDITIONS`
    - Render layout dua kolom: kolom kiri `<CityList>`, kolom kanan `<HeroSection>`
    - Teruskan semua props dan callback yang diperlukan ke masing-masing komponen
    - Render header dengan judul aplikasi dan tanggal/waktu saat ini (`new Date().toLocaleDateString('id-ID', {...})`)
    - _Requirements: 2.1, 2.4, 3.2, 3.5, 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 12.2 Buat `src/App.module.css`
    - Layout dua kolom menggunakan CSS Grid: `grid-template-columns: 380px 1fr` pada layar ≥ 768px
    - Responsive: `@media (max-width: 767px)` beralih ke satu kolom (`grid-template-columns: 1fr`)
    - Header styling: judul dan tanggal sejajar horizontal
    - Background utama menggunakan `var(--bg-primary)`
    - _Requirements: 2.1, 2.2, 2.3, 7.1_

  - [ ]* 12.3 Tulis smoke test untuk `App`
    - Test: `App` merender tanpa crash dengan data default
    - Test: header berisi judul aplikasi
    - _Requirements: 2.4_

- [x] 13. Final checkpoint — Pastikan semua tests lulus
  - Jalankan `npm test` (atau `npx vitest --run`), pastikan semua tests lulus.
  - Pastikan semua tests lulus, tanyakan ke user jika ada pertanyaan.

## Notes

- Tasks bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk keterlacakan
- Property tests menarget `filterCities` (pure function) secara langsung — tidak melalui React
- Property tests komponen UI menggunakan `@testing-library/react` + `fast-check`
- Dependency yang perlu diinstall sebelum memulai: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `fast-check`, `jsdom`
- Gunakan `npx vitest --run` untuk single execution (bukan watch mode)
