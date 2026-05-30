import styles from './StatCard.module.css';

/**
 * StatCard — reusable metric card for a single weather statistic.
 *
 * @param {string} label  - Metric label, e.g. "Humidity"
 * @param {string|number} value - Metric value, e.g. 78
 * @param {string} unit   - Unit string, e.g. "%"
 * @param {string} icon   - Emoji icon, e.g. "💧"
 */
function StatCard({ label, value, unit, icon }) {
  return (
    <div className={styles.card}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </span>
    </div>
  );
}

export default StatCard;
