import React from 'react';
import { View } from 'react-native';
import { s } from '../theme';

export default function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}
