// Format a date to "Mar 21, 2026"
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Format a date to "21 Mar"
export function formatShortDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

// Format weight with unit
export function formatWeight(value, unit) {
  return `${Number(value).toFixed(1)} ${unit}`;
}

// Convert kg to lb
export function kgToLb(kg) {
  return +(kg * 2.20462).toFixed(1);
}

// Convert lb to kg
export function lbToKg(lb) {
  return +(lb / 2.20462).toFixed(1);
}

// Days until a future date
export function daysUntil(date) {
  const diff = new Date(date) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// Capitalise first letter
export function capitalise(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
