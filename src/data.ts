export const RATE = 10000;
export const STORAGE_KEY = '@cedismart/history_v1';
export const FX_CACHE_PREFIX = '@cedismart/fx_rates_v1:';
export const FX_API_BASE = 'https://open.er-api.com/v6/latest';
export const FX_TIMEOUT_MS = 15000;

export interface Currency {
  code: string;
  name: string;
  flag: string;
}

export const CURRENCIES: Currency[] = [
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

export const QUICK_AMOUNTS = ['1','5','10','50','100','500','1000'];
export const HISTORICAL_YEARS = ['1965','1975','1985','1995','2000','2006'];

export interface HistoryEntry {
  id: string;
  source: string;
  output: string;
  label: string;
  date: string;
}

export interface HistoryFact {
  year: string;
  title: string;
  body: string;
}

export interface Banknote {
  value: string;
  name: string;
  period: string;
  detail: string;
}

export const money = (n: number): string => Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const parseAmount = (value: string): number | null => { const n = Number(value); return value.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null; };

export const historyFacts: HistoryFact[] = [
  { year:'Before July 2007', title:'Old Ghana cedi', body:'Ghana used the cedi before the 2007 redenomination. Amounts in this currency are often called old cedis in everyday conversation.' },
  { year:'1 July 2007', title:'Cedi redenomination', body:'Ghana introduced the Ghana cedi (GH₵), replacing 10,000 old cedis with 1 new Ghana cedi. The change simplified prices and accounting.' },
  { year:'After redenomination', title:'New Ghana cedi', body:'The Ghana cedi is divided into 100 pesewas. The old-to-new conversion is a fixed denomination conversion, not an inflation adjustment.' },
];

export const banknotes: Banknote[] = [
  { value:'¢1,000', name:'Old cedi banknote', period:'Pre-2007', detail:'An example of the old cedi denomination family. Collectors should verify series, signatures and issue dates from reliable numismatic references.' },
  { value:'¢5,000', name:'Old cedi banknote', period:'Pre-2007', detail:'A higher old-cedi denomination used before redenomination. This app provides educational text rather than reproducing official note artwork.' },
  { value:'¢10,000', name:'Old cedi banknote', period:'Pre-2007', detail:'10,000 old cedis corresponded to GH₵1 under the 2007 redenomination ratio.' },
  { value:'GH₵1', name:'New Ghana cedi', period:'From 2007', detail:'The new cedi replaced 10,000 old cedis on 1 July 2007.' },
];
