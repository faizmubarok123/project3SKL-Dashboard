import StatCard from '../StatCard/StatCard';
import styles from './HeroSection.module.css';

function HeroSection({ city }) {
  const {
    city: cityName = 'Unknown',
    country = '—',
    temperature = '—',
    condition = '—',
    icon = '🌡️',
    humidity = 0,
    windSpeed = 0,
    uvIndex = 0,
    feelsLike = '—',
  } = city ?? {};

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <section className={styles.hero}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.cityName}>{cityName}</h2>
          <span className={styles.country}>{country}</span>
        </div>
        <p className={styles.date}>{today}</p>
      </div>

      <div className={styles.main}>
        <span className={styles.weatherIcon} aria-hidden="true">{icon}</span>
        <div className={styles.tempBlock}>
          <span className={styles.temperature}>
            {temperature}
            {typeof temperature === 'number' && <span className={styles.unit}>°C</span>}
          </span>
          <span className={styles.condition}>{condition}</span>
        </div>
      </div>

      <div className={styles.stats}>
        <StatCard label="Kelembaban" value={humidity} unit="%" icon="💧" />
        <StatCard label="Angin" value={windSpeed} unit="km/h" icon="💨" />
        <StatCard label="UV Index" value={uvIndex} unit="" icon="☀️" />
        <StatCard label="Feels Like" value={feelsLike} unit="°C" icon="🌡️" />
      </div>
    </section>
  );
}

export default HeroSection;
