import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { HistoryEntry } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface HistoryProps {
  theme: Theme;
  ui: UIComponents;
  history: HistoryEntry[];
  onShare: (from: string, to: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function History({ theme, ui, history, onShare, onDelete, onClearAll }: HistoryProps) {
  const { Card } = ui;
  return <><View style={styles.titleRow}><View style={{flex:1}}><Text style={[styles.heading,{color:theme.dark}]}>Conversion history</Text><Text style={[styles.subheading,{color:theme.muted}]}>{history.length} saved conversions</Text></View><TouchableOpacity onPress={onClearAll}><Text style={{color:theme.red,fontFamily:fontFor(800),fontWeight:'800'}}>CLEAR ALL</Text></TouchableOpacity></View>{history.length===0?<Card><Text style={[styles.cardTitle,{color:theme.dark}]}>No conversions yet</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,lineHeight:21}}>Your saved calculations will appear here. Go to Convert and choose Save to History.</Text></Card>:history.map(item=><Card key={item.id}><View style={styles.titleRow}><Text style={{fontFamily:fontFor(900),fontWeight:'900',color:theme.green,flex:1}}>{item.label}</Text><Text style={{fontFamily:fontFor(400),color:theme.muted,fontSize:10}}>{new Date(item.date).toLocaleDateString()}</Text></View><Text style={[styles.cardTitle,{color:theme.dark}]}>{item.source}</Text><Text style={{color:theme.gold,fontSize:19,fontFamily:fontFor(900),fontWeight:'900'}}>{item.output}</Text><TouchableOpacity onPress={()=>onShare(item.source,item.output)} style={{alignSelf:'flex-start',paddingTop:10}}><Text style={{color:theme.green,fontFamily:fontFor(800),fontWeight:'800'}}>SHARE</Text></TouchableOpacity><TouchableOpacity onPress={()=>onDelete(item.id)} style={{alignSelf:'flex-start',paddingTop:10,paddingLeft:18}}><Text style={{color:theme.red,fontFamily:fontFor(800),fontWeight:'800'}}>DELETE</Text></TouchableOpacity></Card>)}</>;
}
