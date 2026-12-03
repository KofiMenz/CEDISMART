import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { money, parseAmount, CURRENCIES } from '../data';
import { styles, UIComponents } from '../ui';
import { Theme } from '../theme';
import { fontFor } from '../fonts';

export interface FXConverterProps {
  theme: Theme;
  ui: UIComponents;
  fxFrom: string;
  setFxFrom: (v: string) => void;
  fxTo: string;
  setFxTo: (v: string) => void;
  fxAmount: string;
  setFxAmount: (v: string) => void;
  fxRates: Record<string, number> | null;
  fxUpdated: string;
  fxLoading: boolean;
  fxError: string;
  onReload: () => void;
  onSave: (source: string, output: string, label: string) => void;
}

export default function FXConverter({ theme, ui, fxFrom, setFxFrom, fxTo, setFxTo, fxAmount, setFxAmount, fxRates, fxUpdated, fxLoading, fxError, onReload, onSave }: FXConverterProps) {
  const { Card, Label, Button, Field } = ui;
  const chooseCurrency = (code: string, side: 'from' | 'to') => {
    if (side === 'from') {
      if (code === fxTo) setFxTo(fxFrom);
      setFxFrom(code);
    } else {
      if (code === fxFrom) setFxFrom(fxTo);
      setFxTo(code);
    }
  };
  const CurrencyChoices = ({ side, selected }: { side: 'from' | 'to'; selected: string }) => <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{CURRENCIES.map(cur=><TouchableOpacity key={cur.code} onPress={()=>chooseCurrency(cur.code,side)} style={[styles.chip,{backgroundColor:selected===cur.code?theme.green:theme.pale,borderWidth: selected===cur.code?0:1,borderColor:theme.line}]}><Text style={{color:selected===cur.code?'#FFFFFF':theme.green,fontFamily:fontFor(800),fontWeight:'800'}}>{cur.flag} {cur.code}</Text></TouchableOpacity>)}</ScrollView>;
  const fromInfo = CURRENCIES.find(c=>c.code===fxFrom);
  const toInfo = CURRENCIES.find(c=>c.code===fxTo);
  const fxInput = parseAmount(fxAmount);
  const fxRate = fxRates && Number.isFinite(fxRates[fxTo]) ? fxRates[fxTo] : null;
  const fxResult = fxInput === null || fxRate === null ? null : fxInput * fxRate;
  return <>
    <Text style={[styles.heading,{color:theme.dark}]}>Global FX converter</Text>
    <Text style={[styles.subheading,{color:theme.muted}]}>Convert Ghana cedis and supported international currencies using the latest available reference rates.</Text>
    <Card>
      <Label>YOU SEND · FROM CURRENCY</Label>
      <CurrencyChoices side="from" selected={fxFrom}/>
      <Field value={fxAmount} onChangeText={setFxAmount} placeholder="Enter amount" prefix={fxFrom}/>
      <TouchableOpacity onPress={()=>{setFxFrom(fxTo);setFxTo(fxFrom);}} style={styles.swap}><Text style={{color:theme.green,fontFamily:fontFor(900),fontWeight:'900'}}>⇅  SWAP CURRENCIES</Text></TouchableOpacity>
      <Label>YOU RECEIVE · TO CURRENCY</Label>
      <CurrencyChoices side="to" selected={fxTo}/>
      <View style={[styles.result,{backgroundColor:theme.green,marginTop:14}]}>
        <Text style={styles.resultLabel}>CONVERTED AMOUNT</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.resultNumber}>{fxResult===null?'—':`${fxTo} ${money(fxResult)}`}</Text>
        <Text style={styles.resultLabel}>{fromInfo?.flag} {fxFrom} → {toInfo?.flag} {fxTo}</Text>
      </View>
      <View style={styles.buttonRow}>
        <View style={{flex:1}}><Button title={fxLoading?'UPDATING…':'REFRESH RATE'} onPress={onReload} secondary/></View>
        <View style={{flex:1}}><Button title="SAVE TO HISTORY" onPress={()=>{if(fxResult===null||fxInput===null)return Alert.alert('Rate unavailable','Wait for a rate or check your internet connection.');onSave(`${fxFrom} ${money(fxInput)}`,`${fxTo} ${money(fxResult)}`,`Foreign exchange · ${fxFrom}/${fxTo}`);Alert.alert('Saved','Your foreign currency conversion has been added to history.');}}/></View>
      </View>
      {fxLoading?<Text style={{fontFamily:fontFor(400),color:theme.muted,fontSize:11,marginTop:10}}>Retrieving latest available reference rate…</Text>:null}
      {fxError?<Text style={{fontFamily:fontFor(400),color:theme.red,fontSize:11,marginTop:8}}>{fxError}</Text>:null}
      {fxRate!==null?<Text style={{fontFamily:fontFor(400),color:theme.muted,fontSize:11,marginTop:8}}>1 {fxFrom} = {money(fxRate)} {fxTo}</Text>:null}
      {fxUpdated?<Text style={{fontFamily:fontFor(400),color:theme.muted,fontSize:10,marginTop:4}}>Rate source update: {fxUpdated}</Text>:null}
    </Card>
    <View style={[styles.notice,{backgroundColor:theme.pale}]}>
      <Text style={{fontFamily:fontFor(900),fontWeight:'900',color:theme.green}}>REFERENCE RATE NOTICE</Text>
      <Text style={{fontFamily:fontFor(400),color:theme.dark,lineHeight:21,marginTop:7}}>Rates are retrieved from an online exchange-rate service and may not match bank, forex bureau, card or mobile-money rates. Provider fees and buy/sell spreads are not included. Refresh while online for the latest available rate.</Text>
    </View>
    <Text style={[styles.smallNote,{color:theme.muted}]}>Supported currencies: {CURRENCIES.map(c=>c.code).join(' · ')}</Text>
  </>;
}
