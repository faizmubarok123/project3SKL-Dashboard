import SearchBar from '../SearchBar/SearchBar';
import FilterBar from '../FilterBar/FilterBar';
import WeatherCard from '../WeatherCard/WeatherCard';
import styles from './CityList.module.css';

function CityList({
  cities,
  selectedCity,
  onCitySelect,
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  allConditions,
}) {
  return (
    <aside className={styles.container}>
      <div className={styles.controls}>
        <SearchBar value={searchQuery} onChange={onSearchChange} />
        <FilterBar
          conditions={allConditions}
          activeFilter={activeFilter}
          onFilterChange={onFilterChange}
        />
      </div>

      <div className={styles.list}>
        {cities.length === 0 ? (
          <p className={styles.empty}>Tidak ada kota yang cocok dengan pencarian.</p>
        ) : (
          cities.map((city) => (
            <WeatherCard
              key={city.id}
              city={city}
              isActive={city.id === selectedCity?.id}
              onSelect={onCitySelect}
            />
          ))
        )}
      </div>
    </aside>
  );
}

export default CityList;
