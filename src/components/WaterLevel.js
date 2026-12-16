import React from 'react';
import { View, Text } from 'react-native';
import Pill from './Pill';
import { s, C } from '../theme';
import { waterState } from '../utils';

const TONE = {
  Good: { bg: C.greenBg, color: C.green, bar: C.green },
  Medium: { bg: C.blueBg, color: C.blue, bar: C.blue },
  Low: { bg: C.redBg, color: C.red, bar: C.red },
  Unknown: { bg: C.soft, color: C.mute, bar: C.line },
};

// Tank level readout: big percentage, status pill and a fill bar.
export default function WaterLevel({ level }) {
  const state = waterState(level);
  const t = TONE[state];
  return (
    <View>
      <View style={s.row}>
        <Text style={s.big}>{level == null ? '--' : `${level}%`}</Text>
        <Pill text={state === 'Unknown' ? 'No Data' : state} bg={t.bg} color={t.color} />
      </View>
      <View style={{ height: 12, backgroundColor: C.soft, borderRadius: 999, marginTop: 12, overflow: 'hidden' }}>
        <View style={{ width: `${level ?? 0}%`, height: '100%', backgroundColor: t.bar, borderRadius: 999 }} />
      </View>
      <View style={[s.row, { marginTop: 6 }]}>
        <Text style={s.tiny}>Empty</Text>
        <Text style={s.tiny}>Full</Text>
      </View>
    </View>
  );
}
