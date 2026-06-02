function toDate(dateValue) {
  if (!dateValue) {
    return null;
  }

  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? null : date;
}

function padNumber(value) {
  return String(value).padStart(2, '0');
}

function getWeekNumber(date) {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil((((utcDate - yearStart) / 86400000) + 1) / 7);
}

export function getWeekLabel(dateValue) {
  const date = toDate(dateValue);
  if (!date) {
    return '';
  }

  return `Semaine ${padNumber(getWeekNumber(date))} - ${date.getFullYear()}`;
}

export function getMonthLabel(dateValue) {
  const date = toDate(dateValue);
  if (!date) {
    return '';
  }

  return date.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric'
  });
}

export function getQuarterLabel(dateValue) {
  const date = toDate(dateValue);
  if (!date) {
    return '';
  }

  const quarter = Math.ceil((date.getMonth() + 1) / 3);
  return `Trimestre ${quarter} - ${date.getFullYear()}`;
}

export function getSemesterLabel(dateValue) {
  const date = toDate(dateValue);
  if (!date) {
    return '';
  }

  const semester = date.getMonth() < 6 ? 1 : 2;
  return `Semestre ${semester} - ${date.getFullYear()}`;
}

export function getYearLabel(dateValue) {
  const date = toDate(dateValue);
  if (!date) {
    return '';
  }

  return `${date.getFullYear()}`;
}
