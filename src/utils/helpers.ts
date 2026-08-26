/**
 * Format a date string for display.
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date string with time.
 */
export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format a date string to YYYY-MM-DD for input[type=date].
 */
export function toInputDate(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().split('T')[0];
}

/**
 * Copy text to clipboard.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  }
}

/**
 * Get a readable discount label.
 */
export function getDiscountLabel(type: string, value: number): string {
  switch (type) {
    case 'percentage':
      return `${value}% OFF`;
    case 'fixed':
      return `₹${value} OFF`;
    case 'freebie':
      return 'FREE GIFT';
    default:
      return `${value}`;
  }
}

/**
 * Status badge color mapping.
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'valid':
      return 'bg-green-100 text-green-800';
    case 'redeemed':
      return 'bg-blue-100 text-blue-800';
    case 'expired':
      return 'bg-red-100 text-red-800';
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'inactive':
      return 'bg-gray-100 text-gray-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

/**
 * Generate random confetti colors.
 */
export function getRandomConfettiColor(): string {
  const colors = ['#e53e3e', '#d69e2e', '#38a169', '#3182ce', '#805ad5', '#dd6b20', '#e53e3e'];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Default segment colors for wheel.
 */
export const SEGMENT_COLORS = [
  '#e53e3e', // red
  '#d69e2e', // gold
  '#3182ce', // blue
  '#38a169', // green
  '#805ad5', // purple
  '#dd6b20', // orange
  '#e53e3e', // red-alt
  '#2b6cb0', // dark blue
  '#c05621', // dark orange
  '#2f855a', // dark green
  '#6b46c1', // dark purple
  '#c53030', // dark red
];

/**
 * Truncate text with ellipsis.
 */
export function truncate(str: string, len: number): string {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
}
