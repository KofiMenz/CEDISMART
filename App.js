import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, StyleSheet, Share, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const C = { green:'#075B3B', dark:'#183B2C', gold:'#D5A62E', ivory:'#F7F5EF', white:'#FFFFFF', muted:'#718078', pale:'#E8F0E9', line:'#E2E9E3', red:'#A34A3A' };
const RATE = 10000;
const STORAGE_KEY = '@cedismart/history_v1';
const FX_CACHE_PREFIX = '@cedismart/fx_rates_v1:';
const CURRENCIES = [
  { code:'GHS', name:'Ghana Cedi', flag:'🇬🇭' },
  { code:'USD', name:'US Dollar', flag:'🇺🇸' },
  { code:'GBP', name:'British Pound', flag:'🇬🇧' },
  { code:'EUR', name:'Euro', flag:'🇪🇺' },
  { code:'NGN', name:'Nigerian Naira', flag:'🇳🇬' },
  { code:'XOF', name:'West African CFA Franc', flag:'🇨🇮' },
  { code:'CAD', name:'Canadian Dollar', flag:'🇨🇦' },
  { code:'AED', name:'UAE Dirham', flag:'🇦🇪' },
  { code:'ZAR', name:'South African Rand', flag:'🇿🇦' },
  { code:'CNY', name:'Chinese Yuan', flag:'🇨🇳' },
  { code:'JPY', name:'Japanese Yen', flag:'🇯🇵' },
  { code:'AUD', name:'Australian Dollar', flag:'🇦🇺' },
  { code:'INR', name:'Indian Rupee', flag:'🇮🇳' },
];
const money = n => Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const parseAmount = value => { const n = Number(value); return value.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null; };

const historyFacts = [
  { year:'Before July 2007', title:'Old Ghana cedi', body:'Ghana used the cedi before the 2007 redenomination. Amounts in this currency are often called old cedis in everyday conversation.' },
  { year:'1 July 2007', title:'Cedi redenomination', body:'Ghana introduced the Ghana cedi (GH₵), replacing 10,000 old cedis with 1 new Ghana cedi. The change simplified prices and accounting.' },
  { year:'After redenomination', title:'New Ghana cedi', body:'The Ghana cedi is divided into 100 pesewas. The old-to-new conversion is a fixed denomination conversion, not an inflation adjustment.' },
];
const banknotes = [
  { value:'¢1,000', name:'Old cedi banknote', period:'Pre-2007', detail:'An example of the old cedi denomination family. Collectors should verify series, signatures and issue dates from reliable numismatic references.' },
  { value:'¢5,000', name:'Old cedi banknote', period:'Pre-2007', detail:'A higher old-cedi denomination used before redenomination. This app provides educational text rather than reproducing official note artwork.' },
  { value:'¢10,000', name:'Old cedi banknote', period:'Pre-2007', detail:'10,000 old cedis corresponded to GH₵1 under the 2007 redenomination ratio.' },
  { value:'GH₵1', name:'New Ghana cedi', period:'From 2007', detail:'The new cedi replaced 10,000 old cedis on 1 July 2007.' },
];

export default function App() {
  const [tab, setTab] = useState('Convert');
  const [direction, setDirection] = useState('newToOld');
  const [amount, setAmount] = useState('1');
  const [history, setHistory] = useState([]);
  const historyRef = useRef([]);
  const [year, setYear] = useState('2006');
  const [price, setPrice] = useState('100000');
  const [darkMode, setDarkMode] = useState(false);
  const [ready, setReady] = useState(false);
  const [fxFrom, setFxFrom] = useState('GHS');
  const [fxTo, setFxTo] = useState('USD');
  const [fxAmount, setFxAmount] = useState('100');
  const [fxRates, setFxRates] = useState(null);
  const [fxUpdated, setFxUpdated] = useState('');
  const [fxLoading, setFxLoading] = useState(false);
  const [fxError, setFxError] = useState('');
  const [fxReload, setFxReload] = useState(0);
  const theme = darkMode ? { ...C, ivory:'#101B16', white:'#192820', dark:'#F3F7F3', muted:'#AAB9AF', pale:'#243A2D', line:'#34483B' } : C;

  useEffect(() => { (async () => { try { const saved = await AsyncStorage.getItem(STORAGE_KEY); if (saved) { const parsed = JSON.parse(saved); historyRef.current = parsed; setHistory(parsed); } } catch (e) { console.warn('History load failed', e); } finally { setReady(true); } })(); }, []);
  const saveHistory = async next => { historyRef.current = next; setHistory(next); try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (e) { Alert.alert('Storage issue', 'Your conversion worked, but history could not be saved.'); } };
  const validAmount = parseAmount(amount);
  const result = useMemo(() => validAmount === null ? null : direction === 'newToOld' ? validAmount * RATE : validAmount / RATE, [validAmount, direction]);
  const historicalInput = parseAmount(price);
  const historicalResult = historicalInput === null ? null : historicalInput / RATE;
  const fxInput = parseAmount(fxAmount);
  const fxRate = fxRates && Number.isFinite(fxRates[fxTo]) ? fxRates[fxTo] : null;
  const fxResult = fxInput === null || fxRate === null ? null : fxInput * fxRate;

  useEffect(() => {
    let cancelled = false;
    const loadRates = async () => {
      setFxLoading(true);
      setFxError('');
      setFxRates(null);
      setFxUpdated('');
      let hasCache = false;
      try {
        const cachedRaw = await AsyncStorage.getItem(`${FX_CACHE_PREFIX}${fxFrom}`);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && cached.rates && cached.rates[fxTo] !== undefined) {
            hasCache = true;
            if (!cancelled) { setFxRates(cached.rates); setFxUpdated(cached.updated || 'Saved rate'); }
          }
        }
      } catch (e) { console.warn('FX cache read failed', e); }
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        let response;
        try {
          response = await fetch(`https://open.er-api.com/v6/latest/${fxFrom}`, { signal: controller.signal });
        } finally { clearTimeout(timeout); }
        if (!response.ok) throw new Error(`Exchange-rate service returned HTTP ${response.status}`);
        const data = await response.json();
        if (data.result !== 'success' || !data.rates || typeof data.rates[fxTo] !== 'number') {
          throw new Error('The exchange-rate service did not return the requested currency.');
        }
        const updated = data.time_last_update_utc || new Date().toISOString();
        const record = { rates: data.rates, updated, base: data.base_code || fxFrom };
        await AsyncStorage.setItem(`${FX_CACHE_PREFIX}${fxFrom}`, JSON.stringify(record));
        if (!cancelled) { setFxRates(data.rates); setFxUpdated(updated); setFxError(''); }
      } catch (e) {
        if (!cancelled) setFxError(hasCache ? 'Could not refresh. Showing your last saved reference rate.' : (e && e.name === 'AbortError' ? 'The exchange-rate request timed out. Check your connection and try again.' : 'Exchange rates are unavailable. Check your internet connection and try again.'));
      } finally { if (!cancelled) setFxLoading(false); }
    };
    loadRates();
    return () => { cancelled = true; };
  }, [fxFrom, fxReload]);

  const addHistory = async (source, output, label) => {
    const entry = { id: `${Date.now()}-${Math.random()}`, source, output, label, date: new Date().toISOString() };
    await saveHistory([entry, ...historyRef.current].slice(0, 100));
  };
  const convert = async () => {
    if (result === null) return Alert.alert('Enter an amount', 'Please enter a valid amount greater than or equal to zero.');
    await addHistory(`${direction === 'newToOld' ? 'GH₵' : '¢'} ${money(validAmount)}`, `${direction === 'newToOld' ? '¢' : 'GH₵'} ${money(result)}`, direction === 'newToOld' ? 'New to old' : 'Old to new');
    Alert.alert('Saved', 'This conversion has been added to your history.');
  };
  const share = async (from, to) => Share.share({ message: `${from} = ${to}\nCediSmart by MindsEYE Cr8tive Ltd.\nHistorical redenomination ratio: ¢10,000 = GH₵1.` });
  const swap = () => { if (result !== null) setAmount(String(Number((direction === 'newToOld' ? validAmount * RATE : validAmount / RATE).toPrecision(12)))); setDirection(direction === 'newToOld' ? 'oldToNew' : 'newToOld'); };
  const clearHistory = () => Alert.alert('Clear conversion history?', 'This cannot be undone.', [{ text:'Cancel', style:'cancel' }, { text:'Clear', style:'destructive', onPress:() => saveHistory([]) }]);

  const Header = () => <View style={[s.header,{backgroundColor:theme.green}]}><View><Text style={s.brand}>CEDI<Text style={{color:theme.gold}}>SMART</Text></Text><Text style={s.tagline}>GHANA CURRENCY COMPANION</Text></View><View style={s.flag}><Text style={{fontSize:22}}>🇬🇭</Text></View></View>;
  const Card = ({ children, style }) => <View style={[s.card,{backgroundColor:theme.white,borderColor:theme.line},style]}>{children}</View>;
  const Label = ({ children }) => <Text style={[s.label,{color:theme.muted}]}>{children}</Text>;
  const Button = ({ title, onPress, secondary=false }) => <TouchableOpacity onPress={onPress} style={[s.button,{backgroundColor:secondary?theme.pale:theme.green}]}><Text style={[s.buttonText,{color:secondary?theme.green:'#FFFFFF'}]}>{title}</Text></TouchableOpacity>;
  const Field = ({ value, onChangeText, placeholder, prefix }) => <View style={[s.field,{borderColor:theme.line,backgroundColor:theme.ivory}]}>{prefix ? <Text style={[s.prefix,{color:theme.green}]}>{prefix}</Text> : null}<TextInput value={value} onChangeText={onChangeText} keyboardType="decimal-pad" placeholder={placeholder} placeholderTextColor={theme.muted} style={[s.input,{color:theme.dark}]} /></View>;

  const Converter = () => <>
    <Text style={[s.heading,{color:theme.dark}]}>Convert Ghana cedis</Text><Text style={[s.subheading,{color:theme.muted}]}>A simple, offline converter for the 2007 redenomination.</Text>
    <Card>
      <Label>CONVERSION DIRECTION</Label>
      <View style={[s.segment,{backgroundColor:theme.ivory}]}>{['newToOld','oldToNew'].map((v,i)=><TouchableOpacity key={v} onPress={()=>setDirection(v)} style={[s.segmentItem,direction===v&&{backgroundColor:theme.green}]}><Text style={{fontWeight:'800',color:direction===v?'#FFFFFF':theme.muted}}>{i===0?'New → Old':'Old → New'}</Text></TouchableOpacity>)}</View>
      <Label>AMOUNT</Label><Field value={amount} onChangeText={setAmount} placeholder="Enter amount" prefix={direction==='newToOld'?'GH₵':'¢'} />
      <TouchableOpacity onPress={swap} style={s.swap}><Text style={{color:theme.green,fontWeight:'900'}}>⇅  SWAP CONVERSION</Text></TouchableOpacity>
      <View style={[s.result,{backgroundColor:theme.green}]}><Text style={s.resultLabel}>CONVERTED AMOUNT</Text><Text adjustsFontSizeToFit numberOfLines={1} style={s.resultNumber}>{result===null?'—':`${direction==='newToOld'?'¢':'GH₵'} ${money(result)}`}</Text><Text style={s.resultLabel}>{direction==='newToOld'?'OLD GHANA CEDIS':'NEW GHANA CEDIS'}</Text></View>
      <View style={s.buttonRow}><View style={{flex:1}}><Button title="SAVE TO HISTORY" onPress={convert}/></View><View style={{flex:1}}><Button title="SHARE RESULT" secondary onPress={()=>result!==null&&share(`${direction==='newToOld'?'GH₵':'¢'} ${money(validAmount)}`,`${direction==='newToOld'?'¢':'GH₵'} ${money(result)}`)}/></View></View>
      <TouchableOpacity onPress={()=>setAmount('')} style={{alignSelf:'center',padding:12}}><Text style={{color:theme.red,fontWeight:'800'}}>CLEAR AMOUNT</Text></TouchableOpacity>
    </Card>
    <Card><Label>QUICK AMOUNTS · NEW CEDIS</Label><View style={s.chips}>{['1','5','10','50','100','500','1000'].map(v=><TouchableOpacity key={v} onPress={()=>{setDirection('newToOld');setAmount(v)}} style={[s.chip,{backgroundColor:theme.pale}]}><Text style={{color:theme.green,fontWeight:'800'}}>GH₵{v}</Text></TouchableOpacity>)}</View></Card>
    <View style={[s.notice,{backgroundColor:theme.pale}]}><Text style={{fontWeight:'900',color:theme.green}}>THE 2007 CONVERSION RULE</Text><Text style={{color:theme.dark,marginTop:7,lineHeight:21}}>¢10,000 old cedis = GH₵1.00 new cedi. This is a denomination conversion, not a measure of today's purchasing power.</Text></View>
  </>;

  const Historical = () => <>
    <Text style={[s.heading,{color:theme.dark}]}>Historical price converter</Text><Text style={[s.subheading,{color:theme.muted}]}>Translate a pre-redenomination amount into new cedis.</Text>
    <Card><Label>HISTORICAL YEAR</Label><View style={s.chips}>{['1965','1975','1985','1995','2000','2006'].map(y=><TouchableOpacity key={y} onPress={()=>setYear(y)} style={[s.chip,{backgroundColor:year===y?theme.green:theme.pale}]}><Text style={{color:year===y?'#FFF':theme.green,fontWeight:'800'}}>{y}</Text></TouchableOpacity>)}</View><Label>OLD CEDI AMOUNT</Label><Field value={price} onChangeText={setPrice} placeholder="e.g. 100000" prefix="¢"/><View style={[s.result,{backgroundColor:theme.green,marginTop:18}]}><Text style={s.resultLabel}>NOMINAL EQUIVALENT · {year}</Text><Text adjustsFontSizeToFit numberOfLines={1} style={s.resultNumber}>{historicalResult===null?'—':`GH₵ ${money(historicalResult)}`}</Text><Text style={s.resultLabel}>DIVIDED BY 10,000</Text></View><Button title="SAVE HISTORICAL CONVERSION" onPress={()=>historicalResult===null?Alert.alert('Enter an amount'):addHistory(`¢ ${money(historicalInput)} (${year})`,`GH₵ ${money(historicalResult)}`,'Historical price')}/></Card>
    <View style={[s.notice,{backgroundColor:theme.pale}]}><Text style={{fontWeight:'900',color:theme.green}}>IMPORTANT LIMITATION</Text><Text style={{color:theme.dark,lineHeight:21,marginTop:7}}>This calculates only the redenomination equivalent. It does not adjust for inflation, exchange rates, wages, or changes in purchasing power between the selected year and today.</Text></View>
  </>;

  const FXConverter = () => {
    const chooseCurrency = (code, side) => {
      if (side === 'from') {
        if (code === fxTo) setFxTo(fxFrom);
        setFxFrom(code);
      } else {
        if (code === fxFrom) setFxFrom(fxTo);
        setFxTo(code);
      }
    };
    const CurrencyChoices = ({ side, selected }) => <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{CURRENCIES.map(cur=><TouchableOpacity key={cur.code} onPress={()=>chooseCurrency(cur.code,side)} style={[s.chip,{backgroundColor:selected===cur.code?theme.green:theme.pale,borderWidth: selected===cur.code?0:1,borderColor:theme.line}]}><Text style={{color:selected===cur.code?'#FFFFFF':theme.green,fontWeight:'800'}}>{cur.flag} {cur.code}</Text></TouchableOpacity>)}</ScrollView>;
    const fromInfo = CURRENCIES.find(c=>c.code===fxFrom);
    const toInfo = CURRENCIES.find(c=>c.code===fxTo);
    return <>
      <Text style={[s.heading,{color:theme.dark}]}>Global FX converter</Text>
      <Text style={[s.subheading,{color:theme.muted}]}>Convert Ghana cedis and supported international currencies using the latest available reference rates.</Text>
      <Card>
        <Label>YOU SEND · FROM CURRENCY</Label>
        <CurrencyChoices side="from" selected={fxFrom}/>
        <Field value={fxAmount} onChangeText={setFxAmount} placeholder="Enter amount" prefix={fxFrom}/>
        <TouchableOpacity onPress={()=>{setFxFrom(fxTo);setFxTo(fxFrom);}} style={s.swap}><Text style={{color:theme.green,fontWeight:'900'}}>⇅  SWAP CURRENCIES</Text></TouchableOpacity>
        <Label>YOU RECEIVE · TO CURRENCY</Label>
        <CurrencyChoices side="to" selected={fxTo}/>
        <View style={[s.result,{backgroundColor:theme.green,marginTop:14}]}>
          <Text style={s.resultLabel}>CONVERTED AMOUNT</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={s.resultNumber}>{fxResult===null?'—':`${fxTo} ${money(fxResult)}`}</Text>
          <Text style={s.resultLabel}>{fromInfo?.flag} {fxFrom} → {toInfo?.flag} {fxTo}</Text>
        </View>
        <View style={s.buttonRow}>
          <View style={{flex:1}}><Button title={fxLoading?'UPDATING…':'REFRESH RATE'} onPress={()=>setFxReload(value=>value+1)} secondary/></View>
          <View style={{flex:1}}><Button title="SAVE TO HISTORY" onPress={()=>{if(fxResult===null)return Alert.alert('Rate unavailable','Wait for a rate or check your internet connection.');addHistory(`${fxFrom} ${money(fxInput)}`,`${fxTo} ${money(fxResult)}`,`Foreign exchange · ${fxFrom}/${fxTo}`);Alert.alert('Saved','Your foreign currency conversion has been added to history.');}}/></View>
        </View>
        {fxLoading?<Text style={{color:theme.muted,fontSize:11,marginTop:10}}>Retrieving latest available reference rate…</Text>:null}
        {fxError?<Text style={{color:theme.red,fontSize:11,marginTop:8}}>{fxError}</Text>:null}
        {fxRate!==null?<Text style={{color:theme.muted,fontSize:11,marginTop:8}}>1 {fxFrom} = {money(fxRate)} {fxTo}</Text>:null}
        {fxUpdated?<Text style={{color:theme.muted,fontSize:10,marginTop:4}}>Rate source update: {fxUpdated}</Text>:null}
      </Card>
      <View style={[s.notice,{backgroundColor:theme.pale}]}>
        <Text style={{fontWeight:'900',color:theme.green}}>REFERENCE RATE NOTICE</Text>
        <Text style={{color:theme.dark,lineHeight:21,marginTop:7}}>Rates are retrieved from an online exchange-rate service and may not match bank, forex bureau, card or mobile-money rates. Provider fees and buy/sell spreads are not included. Refresh while online for the latest available rate.</Text>
      </View>
      <Text style={[s.smallNote,{color:theme.muted}]}>Supported currencies: {CURRENCIES.map(c=>c.code).join(' · ')}</Text>
    </>;
  };

  const Education = () => <><Text style={[s.heading,{color:theme.dark}]}>Ghana currency history</Text><Text style={[s.subheading,{color:theme.muted}]}>A short guide to the cedi and the 2007 redenomination.</Text>{historyFacts.map((f,i)=><Card key={f.year}><Text style={{color:theme.gold,fontWeight:'900'}}>{f.year}</Text><Text style={[s.cardTitle,{color:theme.dark}]}>{f.title}</Text><Text style={{color:theme.muted,lineHeight:22}}>{f.body}</Text></Card>)}<Card><Text style={[s.cardTitle,{color:theme.dark}]}>How the conversion works</Text><Text style={{color:theme.muted,lineHeight:23}}>Old cedis ÷ 10,000 = new cedis. New cedis × 10,000 = old cedis. For example, ¢50,000 = GH₵5.00.</Text></Card><Text style={[s.smallNote,{color:theme.muted}]}>For authoritative historical details, consult the Bank of Ghana's publications.</Text></>;

  const Gallery = () => <><Text style={[s.heading,{color:theme.dark}]}>Old banknote gallery</Text><Text style={[s.subheading,{color:theme.muted}]}>Explore denomination records and learn about Ghana's currency.</Text><View style={[s.notice,{backgroundColor:theme.pale}]}><Text style={{fontWeight:'900',color:theme.green}}>EDUCATIONAL COLLECTION</Text><Text style={{color:theme.dark,lineHeight:21,marginTop:6}}>This initial gallery uses text records rather than official banknote images. Images can be added after obtaining properly licensed or public-domain reference material.</Text></View>{banknotes.map((b,i)=><Card key={b.value}><View style={[s.noteVisual,{backgroundColor:i===3?theme.green:'#D7C28B'}]}><Text style={{fontSize:11,fontWeight:'900',color:i===3?'#F8E9B5':'#59451F'}}>BANK OF GHANA · CURRENCY ARCHIVE</Text><Text style={{fontSize:26,fontWeight:'900',color:i===3?'#FFFFFF':'#493A20',marginVertical:10}}>{b.value}</Text><Text style={{fontSize:11,fontWeight:'800',color:i===3?'#F8E9B5':'#59451F'}}>{b.period.toUpperCase()}</Text></View><Text style={[s.cardTitle,{color:theme.dark}]}>{b.name}</Text><Text style={{color:theme.muted,lineHeight:21}}>{b.detail}</Text></Card>)}</>;

  const History = () => <><View style={s.titleRow}><View style={{flex:1}}><Text style={[s.heading,{color:theme.dark}]}>Conversion history</Text><Text style={[s.subheading,{color:theme.muted}]}>{history.length} saved conversions</Text></View><TouchableOpacity onPress={clearHistory}><Text style={{color:theme.red,fontWeight:'800'}}>CLEAR ALL</Text></TouchableOpacity></View>{history.length===0?<Card><Text style={[s.cardTitle,{color:theme.dark}]}>No conversions yet</Text><Text style={{color:theme.muted,lineHeight:21}}>Your saved calculations will appear here. Go to Convert and choose Save to History.</Text></Card>:history.map(item=><Card key={item.id}><View style={s.titleRow}><Text style={{fontWeight:'900',color:theme.green,flex:1}}>{item.label}</Text><Text style={{color:theme.muted,fontSize:10}}>{new Date(item.date).toLocaleDateString()}</Text></View><Text style={[s.cardTitle,{color:theme.dark}]}>{item.source}</Text><Text style={{color:theme.gold,fontSize:19,fontWeight:'900'}}>{item.output}</Text><TouchableOpacity onPress={()=>share(item.source,item.output)} style={{alignSelf:'flex-start',paddingTop:10}}><Text style={{color:theme.green,fontWeight:'800'}}>SHARE</Text></TouchableOpacity><TouchableOpacity onPress={()=>saveHistory(historyRef.current.filter(h=>h.id!==item.id))} style={{alignSelf:'flex-start',paddingTop:10,paddingLeft:18}}><Text style={{color:theme.red,fontWeight:'800'}}>DELETE</Text></TouchableOpacity></Card>)}</>;

  const Settings = () => <><Text style={[s.heading,{color:theme.dark}]}>Settings</Text><Card><Text style={[s.cardTitle,{color:theme.dark}]}>Appearance</Text><Text style={{color:theme.muted,marginBottom:12}}>Choose the display theme.</Text><Button title={darkMode?'SWITCH TO LIGHT MODE':'SWITCH TO DARK MODE'} secondary onPress={()=>setDarkMode(!darkMode)}/></Card><Card><Text style={[s.cardTitle,{color:theme.dark}]}>About CediSmart</Text><Text style={{color:theme.muted,lineHeight:22}}>CediSmart is a Ghanaian historical currency conversion and education app, owned by MindsEYE Cr8tive Ltd.</Text><Text style={{color:theme.muted,marginTop:10}}>Version 1.0.0 · Offline-first</Text></Card><Card><Text style={[s.cardTitle,{color:theme.dark}]}>Disclaimer</Text><Text style={{color:theme.muted,lineHeight:22}}>CediSmart provides historical denomination calculations and general educational information. It is not a bank, financial adviser or official Bank of Ghana application. Verify historical details against official publications.</Text></Card></>;

  const screens = { Convert:<Converter/>, FX:<FXConverter/>, Historical:<Historical/>, Learn:<Education/>, Gallery:<Gallery/>, History:<History/>, Settings:<Settings/> };
  const nav = [{id:'Convert',icon:'⇄'},{id:'FX',icon:'🌐'},{id:'Historical',icon:'▤'},{id:'Learn',icon:'◉'},{id:'Gallery',icon:'▧'},{id:'History',icon:'◷'},{id:'Settings',icon:'⚙'}];
  return <SafeAreaView style={[s.safe,{backgroundColor:theme.ivory}]}><StatusBar backgroundColor={theme.green} barStyle="light-content"/><Header/><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView key={tab} contentContainerStyle={s.content}>{screens[tab]}</ScrollView></KeyboardAvoidingView><View style={[s.nav,{backgroundColor:theme.white,borderColor:theme.line}]}><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.navScroll}>{nav.map(n=><TouchableOpacity key={n.id} onPress={()=>setTab(n.id)} style={s.navItem}><Text style={{fontSize:19,color:tab===n.id?theme.green:theme.muted,fontWeight:'900'}}>{n.icon}</Text><Text style={{fontSize:9,fontWeight:tab===n.id?'900':'600',color:tab===n.id?theme.green:theme.muted,marginTop:3}}>{n.id}</Text></TouchableOpacity>)}</ScrollView></View></SafeAreaView>;
}

const s = StyleSheet.create({
 safe:{flex:1}, header:{paddingHorizontal:20,paddingVertical:15,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{fontSize:23,fontWeight:'900',color:'#FFFFFF',letterSpacing:.5},tagline:{fontSize:9,color:'#D8E9DE',letterSpacing:1.8,marginTop:3},flag:{width:40,height:40,borderRadius:13,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},content:{padding:18,paddingBottom:25,gap:14},heading:{fontSize:24,fontWeight:'900'},subheading:{fontSize:13,lineHeight:20,marginTop:-7,marginBottom:4},card:{padding:17,borderRadius:18,borderWidth:1,gap:12,elevation:1},label:{fontSize:10,fontWeight:'900',letterSpacing:1.2,marginTop:4},segment:{flexDirection:'row',padding:4,borderRadius:12,marginBottom:8},segmentItem:{flex:1,padding:12,alignItems:'center',borderRadius:9},field:{height:58,borderWidth:1,borderRadius:12,flexDirection:'row',alignItems:'center',paddingHorizontal:14},prefix:{fontSize:18,fontWeight:'900'},input:{flex:1,fontSize:21,fontWeight:'800',paddingHorizontal:10},swap:{alignSelf:'center',padding:9},result:{borderRadius:15,padding:19,alignItems:'center',gap:7},resultLabel:{fontSize:10,color:'#C7E0D1',fontWeight:'800',letterSpacing:1.3},resultNumber:{fontSize:29,color:'#FFF',fontWeight:'900',marginVertical:5},buttonRow:{flexDirection:'row',gap:9,marginTop:14},button:{padding:14,borderRadius:11,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:11,fontWeight:'900',textAlign:'center'},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{paddingVertical:10,paddingHorizontal:13,borderRadius:10},notice:{padding:17,borderRadius:15},cardTitle:{fontSize:17,fontWeight:'900',marginTop:2},smallNote:{fontSize:11,lineHeight:18},noteVisual:{borderRadius:12,minHeight:105,padding:15,justifyContent:'center',alignItems:'center'},titleRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},nav:{paddingTop:9,paddingBottom:8,borderTopWidth:1},navScroll:{alignItems:'center',paddingHorizontal:4},navItem:{alignItems:'center',width:62}
});
