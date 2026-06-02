function isWithinDateRange(value, minDate, maxDate) {
  if (!value) {
    return false;
  }

  if (minDate && value < minDate) {
    return false;
  }

  if (maxDate && value > maxDate) {
    return false;
  }

  return true;
}

function getPeriodLabel(activity, periodType) {
  switch (periodType) {
    case 'week':
      return activity.semaine;
    case 'month':
      return activity.mois;
    case 'quarter':
      return activity.trimestre;
    case 'semester':
      return activity.semestre;
    case 'year':
      return activity.annee;
    default:
      return '';
  }
}

export function filterActivities(activities, filters = {}) {
  return activities.filter((activity) => {
    if (activity.isDeleted) {
      return false;
    }

    if (filters.direction && activity.direction !== filters.direction) {
      return false;
    }

    if (filters.status && activity.niveauExecution !== filters.status) {
      return false;
    }

    if (filters.funding && activity.financement !== filters.funding) {
      return false;
    }

    if (filters.startDateFrom || filters.startDateTo) {
      if (!isWithinDateRange(activity.dateDebut, filters.startDateFrom, filters.startDateTo)) {
        return false;
      }
    }

    if (filters.endDateFrom || filters.endDateTo) {
      if (!isWithinDateRange(activity.dateFin, filters.endDateFrom, filters.endDateTo)) {
        return false;
      }
    }

    if (filters.search) {
      const haystack = [
        activity.direction,
        activity.activite,
        activity.tache,
        activity.responsable,
        activity.niveauExecution,
        activity.financement,
        activity.lieu
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(filters.search.toLowerCase())) {
        return false;
      }
    }

    return true;
  });
}

export function filterActivitiesByPeriod(data, periodType, periodValue) {
  if (!periodType || !periodValue || periodValue === 'all') {
    return data.filter((activity) => !activity.isDeleted);
  }

  return data.filter((activity) => !activity.isDeleted && getPeriodLabel(activity, periodType) === periodValue);
}

export function getPeriodOptions(data, periodType) {
  if (!periodType) {
    return [];
  }

  return [...new Set(
    data
      .filter((activity) => !activity.isDeleted)
      .map((activity) => getPeriodLabel(activity, periodType))
      .filter(Boolean)
  )];
}
