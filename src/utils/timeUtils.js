export function calculateExpiration(lastUpdatedString) {
  const lastUpdated = new Date(lastUpdatedString);
  const now = new Date();
  const diffMinutes = Math.floor((now - lastUpdated) / (1000 * 60));

  if (diffMinutes < 15) {
    return { text: 'Aktif', color: 'bg-green-100 text-green-800 border-green-300', code: 'active' };
  } else if (diffMinutes >= 15 && diffMinutes <= 30) {
    return { text: 'Perlu Perhatian', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', code: 'warning' };
  } else {
    return { text: 'Informasi mungkin sudah berubah', color: 'bg-gray-100 text-gray-800 border-gray-300', code: 'expired' };
  }
}

export function formatWIB(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';
}
