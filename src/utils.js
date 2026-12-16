export const SENS = ['Low', 'Medium', 'High'];

export const angleLabel = (a) => (a === 90 ? 'Center' : a > 90 ? 'Left' : 'Right');

export const now = () =>
  'Today, ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Water tank level as a 0-100 number, or null when unknown.
// Uses status.waterPercent / status.water if the ESP32 sends a percentage,
// otherwise converts waterRaw using the same 0-650 range as the Uno sketch.
export const waterPercent = (status) => {
  if (!status) return null;
  const pct = Number(status.waterPercent ?? status.water);
  if (Number.isFinite(pct)) return Math.max(0, Math.min(100, Math.round(pct)));
  const raw = Number(status.waterRaw);
  if (!Number.isFinite(raw)) return null;
  const p = (Math.max(0, Math.min(650, raw)) / 650) * 100;
  return Math.max(0, Math.min(100, Math.round(p)));
};

export const WATER_LOW = 20; // same threshold as the Uno low-water buzzer

export const waterState = (pct) =>
  pct == null ? 'Unknown' : pct <= WATER_LOW ? 'Low' : pct <= 50 ? 'Medium' : 'Good';

// One mist burst on the Uno lasts this long, then it stops by itself.
export const MIST_SECONDS = 10;
