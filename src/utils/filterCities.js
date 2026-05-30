/**
 * Filters an array of city weather objects by condition and/or name query.
 *
 * @param {Array}  cities    - Array of WeatherCity objects (not mutated)
 * @param {string} condition - Condition filter: 'All' or one of the valid conditions
 * @param {string} query     - Case-insensitive substring to match against city name
 * @returns {Array} Filtered array of WeatherCity objects
 */
export function filterCities(cities, condition, query) {
  return cities.filter((city) => {
    const matchesCondition = condition === 'All' || city.condition === condition;
    const matchesQuery = city.city.toLowerCase().includes(query.toLowerCase());
    return matchesCondition && matchesQuery;
  });
}
