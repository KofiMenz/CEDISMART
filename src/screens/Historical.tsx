import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { money, parseAmount, RATE, CURRENCIES, HISTORICAL_YEARS } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface HistoricalProps {
  theme: Theme;
  ui: UIComponents;
  year: string;
  setYear: (v: string) => void;
  price: string;
  setPrice: (v: string) => void;
  onSave: (source: string, output: string, label: string) => void;
}

export default function Historical({ theme, ui, year, setYear, price, setPrice, onSave }: HistoricalProps) {
  const { Card, Label, Button, Field } = ui;
  const input = parseAmount(price);
  const result = input === null ? null : input / RATE;
  return <>
    <Text style={[styles.heading,{color:theme.dark}]}>Historical price converter</Text><Text style={[styles.subheading,{color:theme.muted}]}>Translate a pre-redenomination amount into new cedis.</Text>
    <Card><Label>HISTORICAL YEAR</Label><View style={styles.chips}>{HISTORICAL_YEARS.map(y=><TouchableOpacity key={y} onPress={()=>setYear(y)} style={[styles.chip,{backgroundColor:year===y?theme.green:theme.pale}]}><Text style={{color:year===y?'#FFF':theme.green,fontFamily:fontFor(800),fontWeight:'800'}}>{y}</Text></TouchableOpacity>)}</View><Label>OLD CEDI AMOUNT</Label><Field value={price} onChangeText={setPrice} placeholder="e.g. 100000" prefix="¢"/><View style={[styles.result,{backgroundColor:theme.green,marginTop:18}]}><Text style={styles.resultLabel}>NOMINAL EQUIVALENT · {year}</Text><Text adjustsFontSizeToFit numberOfLines={1} style={styles.resultNumber}>{result===null?'—':`GH₵ ${money(result)}`}</Text><Text style={styles.resultLabel}>DIVIDED BY 10,000</Text></View><Button title="SAVE HISTORICAL CONVERSION" onPress={()=>result===null||input===null?Alert.alert('Enter an amount'):onSave(`¢ ${money(input)} (${year})`,`GH₵ ${money(result)}`,'Historical price')}/></Card>
    <View style={[styles.notice,{backgroundColor:theme.pale}]}><Text style={{fontFamily:fontFor(900),fontWeight:'900',color:theme.green}}>IMPORTANT LIMITATION</Text><Text style={{fontFamily:fontFor(400),color:theme.dark,lineHeight:21,marginTop:7}}>This calculates only the redenomination equivalent. It does not adjust for inflation, exchange rates, wages, or changes in purchasing power between the selected year and today.</Text></View>
  </>;
}
