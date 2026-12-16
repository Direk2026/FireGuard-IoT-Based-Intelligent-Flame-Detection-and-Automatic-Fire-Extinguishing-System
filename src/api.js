// ESP32 REST client. The phone must be connected to the "FIRE_SYSTEM_ESP32" Wi-Fi.
export const BASE_URL = 'http://192.168.1.1';

async function request(path, method = 'GET', timeoutMs = 2500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(BASE_URL + path, { method, signal: ctrl.signal });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const getStatus = () => request('/api/status');            // {fire, waterRaw, servoAngle, mist, mode}
export const setServo = (angle) => request(`/api/servo?angle=${angle}`, 'POST');
export const mistOn = () => request('/api/mist/on', 'POST');
export const mistOff = () => request('/api/mist/off', 'POST');
export const buzzerOn = () => request('/api/buzzer/on', 'POST');
export const buzzerOff = () => request('/api/buzzer/off', 'POST');
export const setAuto = () => request('/api/auto', 'POST');
export const setManual = () => request('/api/manual', 'POST');
