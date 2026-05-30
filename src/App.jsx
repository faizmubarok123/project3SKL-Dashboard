import { useState } from 'react';
import { weatherData, CONDITIONS } from './data/weatherData';
import { filterCities } from './utils/filterCities';
import HeroSection from './components/HeroSection/HeroSection';
import CityList from './components/CityList/CityList';
import styles from './App.module.css';

function App() {
  const [selectedCity, setSelectedCity] = useState(weatherData[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Derived — not stored in state
  const filteredCities = filterCities(weatherData, activeFilter, searchQuery);

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>🌤 Weather Dashboard</h1>
          <p className={styles.subtitle}>Data cuaca statis lokal</p>
        </div>
        <p className={styles.headerDate}>{today}</p>
      </header>

      {/* Main layout */}
      <main className={styles.layout}>
        <CityList
          cities={filteredCities}
          selectedCity={selectedCity}
          onCitySelect={setSelectedCity}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          allConditions={CONDITIONS}
        />
        <HeroSection city={selectedCity} />
      </main>
    </div>
  );
}

export default App;
