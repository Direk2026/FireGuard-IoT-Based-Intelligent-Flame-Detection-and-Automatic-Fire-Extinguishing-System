import React from 'react';
import { View, Text } from 'react-native';
import { s } from '../theme';

export default function Pill({ text, bg, color, style }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }, style]}>
      <Text style={[s.pillText, { color }]}>{text}</Text>
    </View>
  );
}
