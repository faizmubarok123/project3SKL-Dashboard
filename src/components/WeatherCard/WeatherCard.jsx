import styles from './WeatherCard.module.css';

/**
 * WeatherCard — compact card for a single city in the city list.
 *
 * @param {object}   city     - WeatherCity object
 * @param {boolean}  isActive - Whether this card is the currently selected city
 * @param {function} onSelect - Callback invoked with the city object when clicked
 */
function WeatherCard({ city, isActive, onSelect }) {
  const {
    city: cityName = 'Unknown',
    condition = '—',
    temperature = '—',
    icon = '🌡️',
  } = city ?? {};

  return (
    <button
      type="button"
      className={`${styles.card} ${isActive ? styles.active : ''}`}
      onClick={() => onSelect(city)}
      aria-pressed={isActive}
    >
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <div className={styles.info}>
        <span className={styles.cityName}>{cityName}</span>
        <span className={styles.condition}>{condition}</span>
      </div>
      <span className={styles.temperature}>
        {temperature}
        {typeof temperature === 'number' && <span className={styles.unit}>°C</span>}
      </span>
    </button>
  );
}

export default WeatherCard;
