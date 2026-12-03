import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView, StatusBar, Share, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme, Theme } from './src/theme';
import { RATE, STORAGE_KEY, FX_CACHE_PREFIX, FX_API_BASE, FX_TIMEOUT_MS, money, parseAmount, HistoryEntry } from './src/data';
import { styles, createUI, UIComponents } from './src/ui';
import Converter, { Direction } from './src/screens/Converter';
import FXConverter from './src/screens/FXConverter';
import Historical from './src/screens/Historical';
import Learn from './src/screens/Learn';
import Gallery from './src/screens/Gallery';
import History from './src/screens/History';
import Settings from './src/screens/Settings';
import { fontFor, useAppFonts } from './src/fonts';

const NAV_ITEMS = [{id:'Convert',icon:'⇄'},{id:'FX',icon:'🌐'},{id:'Historical',icon:'▤'},{id:'Learn',icon:'◉'},{id:'Gallery',icon:'▧'},{id:'History',icon:'◷'},{id:'Settings',icon:'⚙'}];

export default function App() {
  const [tab, setTab] = useState('Convert');
  const [direction, setDirection] = useState<Direction>('newToOld');
  const [amount, setAmount] = useState('1');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const historyRef = useRef<HistoryEntry[]>([]);
  const [year, setYear] = useState('2006');
  const [price, setPrice] = useState('100000');
  const [darkMode, setDarkMode] = useState(false);
  const [fxFrom, setFxFrom] = useState('GHS');
  const [fxTo, setFxTo] = useState('USD');
  const [fxAmount, setFxAmount] = useState('100');
  const [fxRates, setFxRates] = useState<Record<string, number> | null>(null);
  const [fxUpdated, setFxUpdated] = useState('');
  const [fxLoading, setFxLoading] = useState(false);
  const [fxError, setFxError] = useState('');
  const [fxReload, setFxReload] = useState(0);
  const [fontsLoaded] = useAppFonts();
  const theme: Theme = getTheme(darkMode);
  const ui: UIComponents = createUI(theme);
  const { Header } = ui;

  useEffect(() => { (async () => { try { const saved = await AsyncStorage.getItem(STORAGE_KEY); if (saved) { const parsed = JSON.parse(saved) as HistoryEntry[]; historyRef.current = parsed; setHistory(parsed); } } catch (e) { console.warn('History load failed', e); } })(); }, []);
  const saveHistory = async (next: HistoryEntry[]) => { historyRef.current = next; setHistory(next); try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (e) { Alert.alert('Storage issue', 'Your conversion worked, but history could not be saved.'); } };
  const validAmount = parseAmount(amount);
  const result = useMemo(() => validAmount === null ? null : direction === 'newToOld' ? validAmount * RATE : validAmount / RATE, [validAmount, direction]);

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
        const timeout = setTimeout(() => controller.abort(), FX_TIMEOUT_MS);
        let response;
        try {
          response = await fetch(`${FX_API_BASE}/${fxFrom}`, { signal: controller.signal });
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
        const err = e as Error;
        if (!cancelled) setFxError(hasCache ? 'Could not refresh. Showing your last saved reference rate.' : (err && err.name === 'AbortError' ? 'The exchange-rate request timed out. Check your connection and try again.' : 'Exchange rates are unavailable. Check your internet connection and try again.'));
      } finally { if (!cancelled) setFxLoading(false); }
    };
    loadRates();
    return () => { cancelled = true; };
  }, [fxFrom, fxReload]);

  const addHistory = async (source: string, output: string, label: string) => {
    const entry: HistoryEntry = { id: `${Date.now()}-${Math.random()}`, source, output, label, date: new Date().toISOString() };
    await saveHistory([entry, ...historyRef.current].slice(0, 100));
  };
  const share = async (from: string, to: string) => Share.share({ message: `${from} = ${to}\nCediSmart by MindsEYE Cr8tive Ltd.\nHistorical redenomination ratio: ¢10,000 = GH₵1.` });
  const swap = () => { if (result !== null && validAmount !== null) setAmount(String(Number((direction === 'newToOld' ? validAmount * RATE : validAmount / RATE).toPrecision(12)))); setDirection(direction === 'newToOld' ? 'oldToNew' : 'newToOld'); };
  const clearHistory = () => Alert.alert('Clear conversion history?', 'This cannot be undone.', [{ text:'Cancel', style:'cancel' }, { text:'Clear', style:'destructive', onPress:() => saveHistory([]) }]);
  const deleteHistoryItem = (id: string) => saveHistory(historyRef.current.filter(h => h.id !== id));

  const screens: Record<string, React.JSX.Element> = {
    Convert: <Converter theme={theme} ui={ui} direction={direction} setDirection={setDirection} amount={amount} setAmount={setAmount} validAmount={validAmount} result={result} onSwap={swap} onSave={addHistory} onShare={share} />,
    FX: <FXConverter theme={theme} ui={ui} fxFrom={fxFrom} setFxFrom={setFxFrom} fxTo={fxTo} setFxTo={setFxTo} fxAmount={fxAmount} setFxAmount={setFxAmount} fxRates={fxRates} fxUpdated={fxUpdated} fxLoading={fxLoading} fxError={fxError} onReload={()=>setFxReload(value=>value+1)} onSave={addHistory} />,
    Historical: <Historical theme={theme} ui={ui} year={year} setYear={setYear} price={price} setPrice={setPrice} onSave={addHistory} />,
    Learn: <Learn theme={theme} ui={ui} />,
    Gallery: <Gallery theme={theme} ui={ui} />,
    History: <History theme={theme} ui={ui} history={history} onShare={share} onDelete={deleteHistoryItem} onClearAll={clearHistory} />,
    Settings: <Settings theme={theme} ui={ui} darkMode={darkMode} onToggleDark={()=>setDarkMode(!darkMode)} />,
  };
  if (!fontsLoaded) return null;
  return <SafeAreaView style={[styles.safe,{backgroundColor:theme.ivory}]}><StatusBar {...({ backgroundColor: theme.green } as Record<string, unknown>)} barStyle="light-content"/><Header/><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView key={tab} contentContainerStyle={styles.content}>{screens[tab]}</ScrollView></KeyboardAvoidingView><View style={[styles.nav,{backgroundColor:theme.white,borderColor:theme.line}]}><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.navScroll}>{NAV_ITEMS.map(n=><TouchableOpacity key={n.id} onPress={()=>setTab(n.id)} style={styles.navItem}><Text style={{fontSize:19,color:tab===n.id?theme.green:theme.muted,fontFamily:fontFor(900),fontWeight:'900'}}>{n.icon}</Text><Text style={{fontSize:9,fontFamily:fontFor(tab===n.id?900:600),fontWeight:tab===n.id?'900':'600',color:tab===n.id?theme.green:theme.muted,marginTop:3}}>{n.id}</Text></TouchableOpacity>)}</ScrollView></View></SafeAreaView>;
}
