import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import { C, s } from '../../theme';

export default function HistoryScreen({ logs, onDelete, onClearAll }) {
  const confirmClear = () =>
    Alert.alert('Clear all logs?', 'This removes every entry from History and cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear all', style: 'destructive', onPress: onClearAll },
    ]);

  const confirmDelete = (l) =>
    Alert.alert('Delete this log?', l.title, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(l.id) },
    ]);

  const alerts = logs.filter((l) => l.type === 'Fire Alert').length;
  const sprays = logs.filter((l) => l.type === 'Pump').length;

  return (
    <ScrollView contentContainerStyle={s.body}>
      <View style={[s.row, { gap: 12 }]}>
        <View style={[s.stat, { backgroundColor: C.redBg, borderColor: C.redLine }]}>
          <Text style={[s.statNum, { color: C.red }]}>{alerts}</Text>
          <Text style={[s.statLbl, { color: C.red }]}>Fire Alerts</Text>
        </View>
        <View style={[s.stat, { backgroundColor: C.blueBg, borderColor: C.blueLine }]}>
          <Text style={[s.statNum, { color: C.blue }]}>{sprays}</Text>
          <Text style={[s.statLbl, { color: C.blue }]}>Pump Sprays</Text>
        </View>
      </View>

      <View style={s.row}>
        <Text style={s.label}>RECENT LOGS ({logs.length})</Text>
        {logs.length > 0 && (
          <TouchableOpacity onPress={confirmClear}>
            <Text style={{ color: C.red, fontWeight: '700', fontSize: 12 }}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      {logs.length === 0 && (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Text style={s.h2}>No logs yet</Text>
          <Text style={[s.tiny, { marginTop: 4 }]}>Fire alerts and pump sprays will show up here.</Text>
        </Card>
      )}

      {logs.map((l) => {
        const fire = l.type === 'Fire Alert';
        return (
          <Card key={l.id} style={{ padding: 12 }}>
            <View style={s.row}>
              <Pill text={l.type} bg={fire ? C.redBg : C.blueBg} color={fire ? C.red : C.blue} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={s.tiny}>{l.time}</Text>
                <TouchableOpacity onPress={() => confirmDelete(l)} hitSlop={10}>
                  <Text style={{ color: C.red, fontSize: 12, fontWeight: '700' }}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={[s.h2, { marginTop: 8, fontSize: 14 }]}>{l.title}</Text>
            <Text style={[s.tiny, { marginTop: 2 }]}>{l.desc}</Text>
          </Card>
        );
      })}
    </ScrollView>
  );
}