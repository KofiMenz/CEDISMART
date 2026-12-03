import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { money, QUICK_AMOUNTS } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';
import AdSlider from '../AdSlider';

export type Direction = 'newToOld' | 'oldToNew';

export interface ConverterProps {
  theme: Theme;
  ui: UIComponents;
  direction: Direction;
  setDirection: (v: Direction) => void;
  amount: string;
  setAmount: (v: string) => void;
  validAmount: number | null;
  result: number | null;
  onSwap: () => void;
  onSave: (source: string, output: string, label: string) => void;
  onShare: (from: string, to: string) => void;
}

export default function Converter({ theme, ui, direction, setDirection, amount, setAmount, validAmount, result, onSwap, onSave, onShare }: ConverterProps) {
  const { Card, Label, Button, Field } = ui;
  const convert = () => {
    if (result === null || validAmount === null) return Alert.alert('Enter an amount', 'Please enter a valid amount greater than or equal to zero.');
    onSave(`${direction === 'newToOld' ? 'GH₵' : '¢'} ${money(validAmount)}`, `${direction === 'newToOld' ? '¢' : 'GH₵'} ${money(result)}`, direction === 'newToOld' ? 'New to old' : 'Old to new');
    Alert.alert('Saved', 'This conversion has been added to your history.');
  };
  return <>
    <AdSlider theme={theme} />
    <Text style={[styles.heading,{color:theme.dark}]}>Convert Ghana cedis</Text><Text style={[styles.subheading,{color:theme.muted}]}>A simple, offline converter for the 2007 redenomination.</Text>
    <Card>
      <Label>CONVERSION DIRECTION</Label>
      <View style={[styles.segment,{backgroundColor:theme.ivory}]}>{(['newToOld','oldToNew'] as Direction[]).map((v,i)=><TouchableOpacity key={v} onPress={()=>setDirection(v)} style={[styles.segmentItem,direction===v&&{backgroundColor:theme.green}]}><Text style={{fontFamily:fontFor(800),fontWeight:'800',color:direction===v?'#FFFFFF':theme.muted}}>{i===0?'New → Old':'Old → New'}</Text></TouchableOpacity>)}</View>
      <Label>AMOUNT</Label><Field value={amount} onChangeText={setAmount} placeholder="Enter amount" prefix={direction==='newToOld'?'GH₵':'¢'} />
      <TouchableOpacity onPress={onSwap} style={styles.swap}><Text style={{color:theme.green,fontFamily:fontFor(900),fontWeight:'900'}}>⇅  SWAP CONVERSION</Text></TouchableOpacity>
      <View style={[styles.result,{backgroundColor:theme.green}]}><Text style={styles.resultLabel}>CONVERTED AMOUNT</Text><Text adjustsFontSizeToFit numberOfLines={1} style={styles.resultNumber}>{result===null?'—':`${direction==='newToOld'?'¢':'GH₵'} ${money(result)}`}</Text><Text style={styles.resultLabel}>{direction==='newToOld'?'OLD GHANA CEDIS':'NEW GHANA CEDIS'}</Text></View>
      <View style={styles.buttonRow}><View style={{flex:1}}><Button title="SAVE TO HISTORY" onPress={convert}/></View><View style={{flex:1}}><Button title="SHARE RESULT" secondary onPress={()=>result!==null&&validAmount!==null&&onShare(`${direction==='newToOld'?'GH₵':'¢'} ${money(validAmount)}`,`${direction==='newToOld'?'¢':'GH₵'} ${money(result)}`)}/></View></View>
      <TouchableOpacity onPress={()=>setAmount('')} style={{alignSelf:'center',padding:12}}><Text style={{color:theme.red,fontFamily:fontFor(800),fontWeight:'800'}}>CLEAR AMOUNT</Text></TouchableOpacity>
    </Card>
    <Card><Label>QUICK AMOUNTS · NEW CEDIS</Label><View style={styles.chips}>{QUICK_AMOUNTS.map(v=><TouchableOpacity key={v} onPress={()=>{setDirection('newToOld');setAmount(v)}} style={[styles.chip,{backgroundColor:theme.pale}]}><Text style={{color:theme.green,fontFamily:fontFor(800),fontWeight:'800'}}>GH₵{v}</Text></TouchableOpacity>)}</View></Card>
    <View style={[styles.notice,{backgroundColor:theme.pale}]}><Text style={{fontFamily:fontFor(900),fontWeight:'900',color:theme.green}}>THE 2007 CONVERSION RULE</Text><Text style={{fontFamily:fontFor(400),color:theme.dark,marginTop:7,lineHeight:21}}>¢10,000 old cedis = GH₵1.00 new cedi. This is a denomination conversion, not a measure of today's purchasing power.</Text></View>
  </>;
}
