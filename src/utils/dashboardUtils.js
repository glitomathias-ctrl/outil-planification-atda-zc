import { initialDirections } from '../data/initialData.js';

export function getExecutionRate(totalActivities, executedActivities) {
  if (!totalActivities) {
    return 0;
  }

  return Math.round((executedActivities / totalActivities) * 100);
}

export function enrichDirections(directions = initialDirections) {
  return directions.map((direction) => ({
    ...direction,
    executionRate: getExecutionRate(direction.totalActivities, direction.executedActivities)
  }));
}

export function getGlobalSummary(directions = initialDirections) {
  const totals = directions.reduce(
    (accumulator, direction) => {
      accumulator.totalActivities += direction.totalActivities;
      accumulator.executedActivities += direction.executedActivities;
      accumulator.plannedActivities += direction.plannedActivities;
      return accumulator;
    },
    {
      totalActivities: 0,
      executedActivities: 0,
      plannedActivities: 0
    }
  );

  return {
    ...totals,
    directionsCount: directions.length,
    executionRate: getExecutionRate(totals.totalActivities, totals.executedActivities)
  };
}
