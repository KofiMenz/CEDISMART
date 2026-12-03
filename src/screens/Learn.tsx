import React from 'react';
import { Text } from 'react-native';
import { historyFacts } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface LearnProps {
  theme: Theme;
  ui: UIComponents;
}

export default function Learn({ theme, ui }: LearnProps) {
  const { Card } = ui;
  return <><Text style={[styles.heading,{color:theme.dark}]}>Ghana currency history</Text><Text style={[styles.subheading,{color:theme.muted}]}>A short guide to the cedi and the 2007 redenomination.</Text>{historyFacts.map(f=><Card key={f.year}><Text style={{color:theme.gold,fontFamily:fontFor(900),fontWeight:'900'}}>{f.year}</Text><Text style={[styles.cardTitle,{color:theme.dark}]}>{f.title}</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:22}}>{f.body}</Text></Card>)}<Card><Text style={[styles.cardTitle,{color:theme.dark}]}>How the conversion works</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:23}}>Old cedis ÷ 10,000 = new cedis. New cedis × 10,000 = old cedis. For example, ¢50,000 = GH₵5.00.</Text></Card><Text style={[styles.smallNote,{color:theme.muted}]}>For authoritative historical details, consult the Bank of Ghana's publications.</Text></>;
}
