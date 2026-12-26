const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kathmandu',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Whole-day number of a UTC timestamp, as seen in Kathmandu. */
const dayNumber = (ms) => Date.parse(dayFormat.format(ms)) / 86_400_000;

function duration(ms) {
  const minutes = Math.floor(ms / 60_000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

module.exports = { dayNumber, duration };
