import React from 'react';
import { View, Text } from 'react-native';
import Slider from '@react-native-community/slider';
import { s, C } from '../theme';

export default function SliderRow({ value, onChange, min, max, step, labels, disabled }) {
  return (
    <View style={disabled ? { opacity: 0.4 } : null}>
      <Slider
        style={{ height: 36 }}
        minimumValue={min} maximumValue={max} step={step} value={value}
        onValueChange={onChange} disabled={disabled}
        minimumTrackTintColor={C.line} maximumTrackTintColor={C.line} thumbTintColor={C.ink}
      />
      <View style={s.row}>
        {labels.map((l) => <Text key={l} style={s.tiny}>{l}</Text>)}
      </View>
    </View>
  );
}
