import styles from './FilterBar.module.css';

function FilterBar({ conditions, activeFilter, onFilterChange }) {
  return (
    <div className={styles.bar} role="group" aria-label="Filter kondisi cuaca">
      {conditions.map((cond) => (
        <button
          key={cond}
          type="button"
          className={`${styles.btn} ${cond === activeFilter ? styles.active : ''}`}
          onClick={() => onFilterChange(cond)}
          aria-pressed={cond === activeFilter}
        >
          {cond}
        </button>
      ))}
    </div>
  );
}

export default FilterBar;
