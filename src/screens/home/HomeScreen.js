import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import WaterLevel from '../../components/WaterLevel';
import { C, s } from '../../theme';
import { MIST_SECONDS, WATER_LOW } from '../../utils';

export default function HomeScreen({ flame, connected, mode, pump, sprayPump, busy, mistLeft, angle, setAngle, water }) {
  const manual = mode === 'Manual';
  return (
    <ScrollView contentContainerStyle={s.body}>
      <Card style={!connected ? { backgroundColor: C.amberBg } : { backgroundColor: flame ? C.redBg : C.greenBg, borderColor: flame ? C.redLine : C.greenLine }}>
        <View style={[s.row, { marginBottom: 12 }]}>
          <Pill text={!connected ? '● OFFLINE' : flame ? '● FLAME' : '● ALL SAFE'} bg={!connected ? C.amber : flame ? C.red : C.green} color="#fff" />
          <Text style={[s.small, { fontWeight: '600' }]}>{mode === 'Auto' ? 'Auto On' : 'Manual'}</Text>
        </View>
        <Text style={s.big}>{!connected ? 'Device Not Connected' : flame ? 'Flame Detected' : 'No Flame Detected'}</Text>
        <Text style={[s.small, { marginTop: 8 }]}>
          {connected ? 'Your flame sensor is watching the area and ready to spray water if fire appears.' : 'Join the FIRE_SYSTEM_ESP32 Wi-Fi network. Flame status is unknown until reconnected.'}
        </Text>
      </Card>

      <Card>
        <Text style={s.label}>WATER TANK</Text>
        <Text style={[s.h2, { marginBottom: 10 }]}>Water Level</Text>
        <WaterLevel level={water} />
        {water != null && water <= WATER_LOW && (
          <Text style={[s.tiny, { color: C.red, marginTop: 8, fontWeight: '600' }]}>Water is low. Refill the tank soon.</Text>
        )}
      </Card>

      <Card>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>WATER PUMP</Text>
            <Text style={s.h2}>{pump ? `Pump is On${mistLeft > 0 ? ` · ${mistLeft}s left` : ''}` : 'Pump is Off'}</Text>
            <Text style={s.tiny}>{!manual ? 'Locked in Auto mode' : pump ? 'Stops by itself' : busy ? 'Please wait a moment' : `Tap to spray for ${MIST_SECONDS} seconds`}</Text>
          </View>
          <TouchableOpacity style={[s.chipBtn, (!manual || busy) && { opacity: 0.4 }]} disabled={!manual || busy} onPress={sprayPump}>
            <Text style={s.chipBtnText}>{pump ? 'Spraying…' : busy ? 'Wait…' : `Spray ${MIST_SECONDS}s`}</Text>
          </TouchableOpacity>
        </View>
      </Card>



      <View style={s.tip}>
        <Text style={s.tipText}>
          <Text style={{ fontWeight: '700' }}>Tip: </Text>
          In Auto mode, the nozzle and water pump turn on automatically when flame is spotted.
        </Text>
      </View>
    </ScrollView>
  );
}
