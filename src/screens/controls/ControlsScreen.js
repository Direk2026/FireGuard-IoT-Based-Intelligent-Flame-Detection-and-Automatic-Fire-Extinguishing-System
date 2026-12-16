import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import SliderRow from '../../components/SliderRow';
import WaterLevel from '../../components/WaterLevel';
import { C, s } from '../../theme';
import { MIST_SECONDS, SENS, WATER_LOW } from '../../utils';

export default function ControlsScreen({ mode, setMode, angle, setAngle, sens, setSens, testPump, busy, spraying, mistLeft, water }) {
  const manual = mode === 'Manual';
  return (
    <ScrollView contentContainerStyle={s.body}>
      <Card>
        <Text style={s.h2}>System Mode</Text>
        <View style={s.segment}>
          {['Auto', 'Manual'].map((m) => (
            <TouchableOpacity key={m} style={[s.segItem, mode === m && s.segOn]} onPress={() => setMode(m)}>
              <Text style={[s.segText, mode === m && { color: C.ink }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[s.tiny, { marginTop: 10 }]}>
          {manual ? 'Manual: you control the nozzle and pump with the buttons below.' : 'Auto lets the sensor trigger the pump and nozzle when fire is detected. Switch to Manual to use the buttons.'}
        </Text>
      </Card>

        <Card>
        <View style={s.row}>
          <View>
            <Text style={s.label}>NOZZLE DIRECTION</Text>
            <Text style={s.h2}>Aim Nozzle Angle</Text>
          </View>
          <Pill text={`${angle}°`} bg={C.blueBg} color={C.blue} />
        </View>
        <SliderRow
          value={180 - angle} onChange={(v) => setAngle(180 - Math.round(v))} min={0} max={180} step={1}
          labels={['Left (180°)', 'Center (90°)', 'Right (0°)']} disabled={!manual}
        />
      </Card>

      <Card>
        <Text style={[s.h2, { marginBottom: 10 }]}>Water Level</Text>
        <WaterLevel level={water} />
        <Text style={[s.tiny, { marginTop: 8 }, water != null && water <= WATER_LOW && { color: C.red, fontWeight: '600' }]}>
          {water == null ? 'Connect to the ESP32 to read the tank level.' : water <= WATER_LOW ? 'Water is low. The pump may not spray properly until you refill.' : 'Live reading from the tank sensor.'}
        </Text>
      </Card>

      <Card>
        <Text style={s.h2}>Water Pump Check</Text>
        <Text style={[s.tiny, { marginBottom: 12 }]}>{spraying ? `Spraying…${mistLeft > 0 ? ` ${mistLeft}s left` : ''}` : busy ? 'Getting ready…' : manual ? 'Ready for quick water test' : 'Locked in Auto mode'}</Text>
        <TouchableOpacity style={[s.primary, (busy || !manual) && { opacity: 0.4 }]} disabled={busy || !manual} onPress={testPump}>
          <Text style={s.primaryText}>💧 Test Pump ({MIST_SECONDS}s Spray)</Text>
        </TouchableOpacity>
      </Card>

      <Card>
        <View style={s.row}>
          <View>
            <Text style={s.h2}>Flame Sensitivity</Text>
            <Text style={s.tiny}>How easily fire triggers an alert</Text>
          </View>
          <Pill text={SENS[sens]} bg={C.amberBg} color={C.amber} />
        </View>
        <SliderRow
          value={sens} onChange={(v) => setSens(Math.round(v))} min={0} max={2} step={1}
          labels={['Low', 'Medium', 'High']}
        />
      </Card>
    </ScrollView>
  );
}
