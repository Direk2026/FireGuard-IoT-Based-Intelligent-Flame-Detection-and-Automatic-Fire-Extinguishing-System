import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import Header from './src/components/Header';
import Pill from './src/components/Pill';
import HomeScreen from './src/screens/home/HomeScreen';
import ControlsScreen from './src/screens/controls/ControlsScreen';
import HistoryScreen from './src/screens/history/HistoryScreen';
import { SEED_LOGS } from './src/data/seedLogs';
import { angleLabel, now, waterPercent, MIST_SECONDS } from './src/utils';
import useEsp32 from './src/useEsp32';
import { setServo, mistOn, setAuto, setManual } from './src/api';
import { s, C } from './src/theme';

const TABS = ['Home', 'Controls', 'History'];

function Main() {
  const insets = useSafeAreaInsets(); // bottom = system nav bar height (0 when hidden)
  const [tab, setTab] = useState('Home');
  const [pending, setPending] = useState(null);   // mode requested, awaiting confirmation
  const [notice, setNotice] = useState(null);
  const [angle, setAngle] = useState(90);
  const [sens, setSens] = useState(1);
  const { connected, flame, status } = useEsp32();
  // The controller is the source of truth for the mode.
  const deviceMode = status?.mode; // 'AUTO' | 'MANUAL' | undefined (old ESP32 sketch)
  const deviceUi = deviceMode ? (deviceMode === 'MANUAL' ? 'Manual' : 'Auto') : null;
  const mode = deviceUi ?? 'Auto'; // only switches once the controller confirms
  const firmwareOld = connected && !!status && !status.mode;
  const deviceUiRef = useRef(deviceUi);
  deviceUiRef.current = deviceUi;
  const pendTimer = useRef(null);
  const pump = connected && status?.mist === 'ON'; // real mist state from the device
  const water = connected ? waterPercent(status) : null; // tank level %, null when unknown
  const [testing, setTesting] = useState(false);  // request sent, waiting for the Uno to report MIST ON
  const [mistLeft, setMistLeft] = useState(0);     // seconds left in the current 10 s run
  // The ESP32 also reports mistLocked (running, request in flight, or 5 s cooldown).
  const mistLocked = connected && (pump || Number(status?.mistLocked) === 1);
  const mistBusy = testing || mistLocked;
  const [logs, setLogs] = useState(SEED_LOGS);

  const addLog = (type, title, desc) =>
    setLogs((p) => [{ id: Date.now(), type, time: now(), title, desc }, ...p]);

  // Countdown for the 10 s run, started when the device reports the mist ON.
  useEffect(() => {
    if (!pump) { setMistLeft(0); return; }
    const t0 = Date.now();
    const tick = () => setMistLeft(Math.max(0, MIST_SECONDS - Math.floor((Date.now() - t0) / 1000)));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [pump]);

  // Sync the nozzle slider with the device once, on first connect.
  const synced = useRef(false);
  useEffect(() => {
    if (connected && status && !synced.current) {
      synced.current = true;
      if (Number.isFinite(status.servoAngle)) setAngle(status.servoAngle);
    }
  }, [connected, status]);

  // Clear the pending state once the controller confirms the new mode.
  useEffect(() => {
    if (pending && deviceUi === pending) {
      clearTimeout(pendTimer.current);
      setPending(null);
      setNotice(null);
    }
  }, [deviceUi, pending]);

  // Log each new flame detection (rising edge only).
  const prevFlame = useRef(false);
  useEffect(() => {
    if (flame && !prevFlame.current) addLog('Fire Alert', 'Flame Detected', 'Flame sensor triggered.');
    prevFlame.current = flame;
  }, [flame]);

  const deleteLog = (id) => setLogs((p) => p.filter((l) => l.id !== id));
  const clearLogs = () => setLogs([]);

  const run = async (fn, errTitle) => {
    try { await fn(); return true; }
    catch { addLog('Pump', errTitle, 'Could not reach the ESP32. Check the Wi-Fi connection.'); return false; }
  };

  // Debounced servo command so dragging the slider doesn't flood the ESP32.
  const servoTimer = useRef(null);
  const changeAngle = (v) => {
    if (mode !== 'Manual') return;
    setAngle(v);
    clearTimeout(servoTimer.current);
    servoTimer.current = setTimeout(() => run(() => setServo(v), 'Nozzle Command Failed'), 150);
  };

  const changeMode = async (m) => {
    if (m === mode) return;
    clearTimeout(pendTimer.current);
    setNotice(null);
    setPending(m);
    try {
      await (m === 'Auto' ? setAuto() : setManual());
    } catch (e) {
      setPending(null);
      setNotice(
        e.status === 404
          ? 'The ESP32 has no /api/manual. Upload the new ESP32 sketch.'
          : 'Could not reach the ESP32. Check the Wi-Fi connection.'
      );
      return;
    }
    pendTimer.current = setTimeout(() => {
      if (deviceUiRef.current === m) return;
      setPending(null);
      setNotice(
        'The ESP32 accepted the command but the controller did not switch to ' + m +
        '. Upload the new Uno sketch and check wiring (ESP32 GPIO17 to Uno pin 10, common GND).'
      );
    }, 3500);
  };

  // One press = one MIST_SECONDS run. The Uno stops it by itself and refuses new requests
  // while it runs or cools down (the ESP32 answers 200 with success:false in that case).
  const sprayOnce = async () => {
    try {
      const r = await mistOn();
      if (r && r.success === false) {
        setNotice('Mist is busy. Wait for the current run and the short cooldown to finish.');
        setTimeout(() => setNotice(null), 3000);
        return false;
      }
      return true;
    } catch {
      addLog('Pump', 'Pump Command Failed', 'Could not reach the ESP32. Check the Wi-Fi connection.');
      return false;
    }
  };

  // Lock the buttons until the device's own status (pump / mistLocked) takes over.
  const holdPending = () => {
    setTesting(true);
    setTimeout(() => setTesting(false), 1500);
  };

  // Manual only: spray from the Home screen.
  const sprayPump = async () => {
    if (mode !== 'Manual' || mistBusy) return;
    holdPending();
    await sprayOnce();
  };

  // Manual only: spray test.
  const testPump = async () => {
    if (mode !== 'Manual' || mistBusy) return;
    holdPending();
    const ok = await sprayOnce();
    if (ok) addLog('Pump', 'Manual Water Pump Test', `Nozzle aimed at ${angleLabel(angle)} (${angle}°), ${MIST_SECONDS}s spray.`);
  };

  const headerRight =
    tab === 'Home' ? <Pill text={connected ? 'Connected' : 'Not Connected'} bg={connected ? C.greenBg : C.amberBg} color={connected ? C.green : C.amber} /> :
    tab === 'Controls' ? <Pill text={`${mode} Mode`} bg={C.greenBg} color={C.green} /> :
    <TouchableOpacity onPress={() => addLog('Pump', 'Manual Note', 'Entry added from the app.')}>
      <Pill text="+ Add Log" bg={C.soft} color={C.ink} />
    </TouchableOpacity>;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      {(notice || firmwareOld) && (
        <TouchableOpacity
          onPress={() => setNotice(null)}
          style={{ backgroundColor: C.amberBg, marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: 10 }}
        >
          <Text style={{ color: C.amber, fontSize: 12, fontWeight: '600' }}>
            {notice || 'The ESP32 sketch is outdated: it does not report the mode. Upload the new ESP32 sketch.'}
          </Text>
        </TouchableOpacity>
      )}
      <Header title={tab === 'Home' ? 'Flame Protector' : tab} right={headerRight} />

      <View style={{ flex: 1 }}>
        {tab === 'Home' && (
          <HomeScreen flame={flame} connected={connected} mode={mode} pump={pump} water={water} sprayPump={sprayPump} busy={mistBusy} mistLeft={mistLeft} angle={angle} setAngle={changeAngle} />
        )}
        {tab === 'Controls' && (
          <ControlsScreen
            mode={mode} setMode={changeMode} angle={angle} setAngle={changeAngle}
            sens={sens} setSens={setSens} testPump={testPump} busy={mistBusy} spraying={pump} mistLeft={mistLeft} water={water}
          />
        )}
        {tab === 'History' && <HistoryScreen logs={logs} onDelete={deleteLog} onClearAll={clearLogs} />}
      </View>

      <View style={[s.tabs, { paddingBottom: insets.bottom }]}>
        {TABS.map((t) => (
          <TouchableOpacity key={t} style={s.tab} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && { color: C.ink, fontWeight: '700' }]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}
