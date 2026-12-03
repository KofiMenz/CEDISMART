import React from 'react';
import { Text } from 'react-native';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface SettingsProps {
  theme: Theme;
  ui: UIComponents;
  darkMode: boolean;
  onToggleDark: () => void;
}

export default function Settings({ theme, ui, darkMode, onToggleDark }: SettingsProps) {
  const { Card, Button } = ui;
  return <><Text style={[styles.heading,{color:theme.dark}]}>Settings</Text><Card><Text style={[styles.cardTitle,{color:theme.dark}]}>Appearance</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,marginBottom:12}}>Choose the display theme.</Text><Button title={darkMode?'SWITCH TO LIGHT MODE':'SWITCH TO DARK MODE'} secondary onPress={onToggleDark}/></Card><Card><Text style={[styles.cardTitle,{color:theme.dark}]}>About CediSmart</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:22}}>CediSmart is a Ghanaian historical currency conversion and education app, owned by MindsEYE Cr8tive Ltd.</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,marginTop:10}}>Version 1.0.0 · Offline-first</Text></Card><Card><Text style={[styles.cardTitle,{color:theme.dark}]}>Disclaimer</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:22}}>CediSmart provides historical denomination calculations and general educational information. It is not a bank, financial adviser or official Bank of Ghana application. Verify historical details against official publications.</Text></Card></>;
}
