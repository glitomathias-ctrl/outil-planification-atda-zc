function getVisibleActivities(items = []) {
  return items.filter((item) => !item.isDeleted);
}

export function countBy(items, key) {
  return getVisibleActivities(items).reduce((accumulator, item) => {
    const value = item[key] || 'Non renseigne';
    accumulator[value] = (accumulator[value] || 0) + 1;
    return accumulator;
  }, {});
}

export function getExecutionRate(total, executed) {
  if (!total) {
    return 0;
  }

  return Math.round((executed / total) * 100);
}

export function calculateExecutionRate(data = []) {
  const visibleActivities = getVisibleActivities(data);
  const executed = visibleActivities.filter((activity) => activity.niveauExecution === 'Exécutée').length;
  return getExecutionRate(visibleActivities.length, executed);
}

export function getActivitiesKpis(activities = []) {
  const visibleActivities = getVisibleActivities(activities);
  const totalActivities = visibleActivities.length;
  const executedActivities = visibleActivities.filter((activity) => activity.niveauExecution === 'Exécutée').length;
  const plannedActivities = visibleActivities.filter((activity) => activity.niveauExecution === 'Planifiée').length;
  const nonExecutedActivities = visibleActivities.filter((activity) => activity.niveauExecution === 'Non exécutée').length;
  const nonPlannedExecutedActivities = visibleActivities.filter((activity) => activity.niveauExecution === 'Non planifiée exécutée').length;
  const inProgressActivities = visibleActivities.filter((activity) => activity.niveauExecution === 'En cours').length;

  return {
    totalActivities,
    executedActivities,
    plannedActivities,
    nonExecutedActivities,
    nonPlannedExecutedActivities,
    inProgressActivities,
    executionRate: calculateExecutionRate(visibleActivities)
  };
}

export function groupActivitiesByDirection(data = []) {
  const groups = getVisibleActivities(data).reduce((accumulator, activity) => {
    const key = activity.direction || 'Non renseigne';

    if (!accumulator[key]) {
      accumulator[key] = {
        label: key,
        totalActivities: 0,
        executedActivities: 0,
        plannedActivities: 0,
        nonExecutedActivities: 0,
        nonPlannedExecutedActivities: 0,
        inProgressActivities: 0
      };
    }

    accumulator[key].totalActivities += 1;

    if (activity.niveauExecution === 'Exécutée') {
      accumulator[key].executedActivities += 1;
    }

    if (activity.niveauExecution === 'Planifiée') {
      accumulator[key].plannedActivities += 1;
    }

    if (activity.niveauExecution === 'Non exécutée') {
      accumulator[key].nonExecutedActivities += 1;
    }

    if (activity.niveauExecution === 'Non planifiée exécutée') {
      accumulator[key].nonPlannedExecutedActivities += 1;
    }

    if (activity.niveauExecution === 'En cours') {
      accumulator[key].inProgressActivities += 1;
    }

    return accumulator;
  }, {});

  return Object.values(groups)
    .map((group) => ({
      ...group,
      executionRate: getExecutionRate(group.totalActivities, group.executedActivities)
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

export function groupActivitiesByStatus(data = []) {
  return Object.entries(countBy(data, 'niveauExecution')).map(([label, value]) => ({
    label,
    value
  }));
}

export function groupActivitiesByFunding(data = []) {
  return Object.entries(countBy(data, 'financement')).map(([label, value]) => ({
    label,
    value
  }));
}

export function calculateExecutionRateByDirection(data = []) {
  return groupActivitiesByDirection(data).map((group) => ({
    label: group.label,
    executionRate: group.executionRate,
    executedActivities: group.executedActivities,
    totalActivities: group.totalActivities
  }));
}

export function groupActivitiesByFundingAnalysis(data = []) {
  const groups = getVisibleActivities(data).reduce((accumulator, activity) => {
    const key = activity.financement || 'Non renseigne';

    if (!accumulator[key]) {
      accumulator[key] = {
        label: key,
        totalActivities: 0,
        executedActivities: 0
      };
    }

    accumulator[key].totalActivities += 1;

    if (activity.niveauExecution === 'ExÃ©cutÃ©e') {
      accumulator[key].executedActivities += 1;
    }

    return accumulator;
  }, {});

  return Object.values(groups)
    .map((group) => ({
      ...group,
      executionRate: getExecutionRate(group.totalActivities, group.executedActivities)
    }))
    .sort((left, right) => right.totalActivities - left.totalActivities);
}

export function groupActivitiesByMonth(data = []) {
  const groups = getVisibleActivities(data).reduce((accumulator, activity) => {
    const key = activity.mois || 'Non renseigne';

    if (!accumulator[key]) {
      accumulator[key] = {
        label: key,
        totalActivities: 0,
        executedActivities: 0
      };
    }

    accumulator[key].totalActivities += 1;

    if (activity.niveauExecution === 'ExÃ©cutÃ©e') {
      accumulator[key].executedActivities += 1;
    }

    return accumulator;
  }, {});

  return Object.values(groups)
    .map((group) => ({
      ...group,
      executionRate: getExecutionRate(group.totalActivities, group.executedActivities)
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}
