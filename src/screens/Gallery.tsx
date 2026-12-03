import React from 'react';
import { View, Text } from 'react-native';
import { banknotes } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface GalleryProps {
  theme: Theme;
  ui: UIComponents;
}

export default function Gallery({ theme, ui }: GalleryProps) {
  const { Card } = ui;
  return <><Text style={[styles.heading,{color:theme.dark}]}>Old banknote gallery</Text><Text style={[styles.subheading,{color:theme.muted}]}>Explore denomination records and learn about Ghana's currency.</Text><View style={[styles.notice,{backgroundColor:theme.pale}]}><Text style={{fontFamily:fontFor(900),fontWeight:'900',color:theme.green}}>EDUCATIONAL COLLECTION</Text><Text style={{fontFamily:fontFor(400),color:theme.dark,lineHeight:21,marginTop:6}}>This initial gallery uses text records rather than official banknote images. Images can be added after obtaining properly licensed or public-domain reference material.</Text></View>{banknotes.map((b,i)=><Card key={b.value}><View style={[styles.noteVisual,{backgroundColor:i===3?theme.green:'#D7C28B'}]}><Text style={{fontSize:11,fontFamily:fontFor(900),fontWeight:'900',color:i===3?'#F8E9B5':'#59451F'}}>BANK OF GHANA · CURRENCY ARCHIVE</Text><Text style={{fontSize:26,fontFamily:fontFor(900),fontWeight:'900',color:i===3?'#FFFFFF':'#493A20',marginVertical:10}}>{b.value}</Text><Text style={{fontSize:11,fontFamily:fontFor(800),fontWeight:'800',color:i===3?'#F8E9B5':'#59451F'}}>{b.period.toUpperCase()}</Text></View><Text style={[styles.cardTitle,{color:theme.dark}]}>{b.name}</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:21}}>{b.detail}</Text></Card>)}</>;
}
