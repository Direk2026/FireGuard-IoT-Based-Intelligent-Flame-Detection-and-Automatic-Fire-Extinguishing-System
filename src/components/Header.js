import React from 'react';
import { View, Text } from 'react-native';
import { s } from '../theme';

export default function Header({ title, right }) {
  return (
    <View style={s.header}>
      <View>
        <Text style={s.brand}>FireGuard IoT</Text>
        <Text style={s.title}>{title}</Text>
      </View>
      {right}
    </View>
  );
}
