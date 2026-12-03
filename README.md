# CediSmart — MindsEYE Cr8tive Ltd.

GHANA CURRENCY CONVERTER — Expo / React Native app for Ghana's historical cedi redenomination, currency education and international currency conversion.

## Features

- New Ghana cedi ↔ old cedi conversion using the fixed 10,000:1 redenomination ratio
- Global FX converter for GHS, USD, GBP, EUR, NGN, XOF, CAD, AED, ZAR, CNY, JPY, AUD and INR
- Latest available reference exchange rates from the open.er-api.com service
- Cached exchange rates for previously loaded base currencies (offline fallback)
- Historical price denomination calculator (nominal conversion only; no inflation adjustment)
- Ghana currency history and educational notes
- Local conversion history using AsyncStorage (persistent, per-item delete)
- Educational old-banknote gallery records
- Share conversions and light/dark appearance toggle

## Project structure

```
App.js                  App orchestrator: state, FX fetching, navigation
src/
  theme.js              Brand palette + dark-mode overrides
  data.js               Currencies, constants, education/banknote content, formatters
  ui.js                 Shared stylesheet + Header/Card/Label/Button/Field
  screens/              One file per tab: Converter, FXConverter, Historical,
                        Learn, Gallery, History, Settings
```

## Getting started

```bash
npm install
npx expo start
```

Use `npx expo start --tunnel` if device and computer are not on the same network.

## The 2007 conversion rule

On 1 July 2007, GH₵1 replaced ¢10,000. Therefore:

- New to old: multiply by 10,000.
- Old to new: divide by 10,000.

This is a denomination conversion, not an inflation or purchasing-power calculator.

## Global FX notes

- FX rates require an internet connection to refresh; the last fetched rate table is cached per base currency and shown when offline.
- Requests time out after 15 seconds and surface a clear error.
- Reference rates are indicative and may not match bank, forex bureau, card, remittance or mobile-money rates. Fees and buy/sell spreads are not included.
- Rate availability and update frequency depend on the exchange-rate service (`https://open.er-api.com/v6/latest/{BASE}`).

## Production preparation

- Confirm legal/business details, privacy policy, support contact and app-store listing.
- Review exchange-rate provider terms, availability and attribution requirements before commercial launch.
- Add retry/backoff, network timeout tuning and provider-fallback strategy before public release.
- Verify historical currency facts and banknote descriptions against Bank of Ghana archival publications.
- Obtain licensed/public-domain banknote imagery before adding actual note scans.
- Test Android/iOS, offline behaviour, accessibility, small screens and storage recovery.
- Add automated tests, EAS Build configuration, release signing, crash reporting and store compliance review.
