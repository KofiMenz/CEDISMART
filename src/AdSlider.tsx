import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, useWindowDimensions, Linking } from 'react-native';
import { styles } from './ui';
import { Theme } from './theme';
import { fontFor } from './fonts';

interface Ad {
  tag: string;
  title: string;
  body: string;
  cta?: string;
  url?: string;
}

const ADS: Ad[] = [
  {
    tag: 'MINDSEYE CR8TIVE',
    title: 'CediSmart Premium',
    body: 'Support development of Ghana-first tools. Premium removes ads and unlocks advanced converters.',
    cta: 'Learn more',
  },
  {
    tag: 'FROM THE MAKERS',
    title: 'More MindsEYE apps are coming',
    body: 'AutoCheck Ghana, ISP billing and more — built for Ghanaian businesses and consumers.',
    cta: 'Visit MindsEYE',
    url: 'https://github.com/KofiMenz',
  },
  {
    tag: 'DID YOU KNOW?',
    title: '¢10,000 = GH₵1.00',
    body: 'Since 1 July 2007, one new cedi replaced ten thousand old cedis. Explore the Learn tab for the full story.',
    cta: 'Read the history',
  },
];

export default function AdSlider({ theme }: { theme: Theme }) {
  const { width } = useWindowDimensions();
  const cardWidth = width - 36;
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = (index + 1) % ADS.length;
      ref.current?.scrollTo({ x: next * cardWidth, animated: true });
      setIndex(next);
    }, 4000);
    return () => clearInterval(timer);
  }, [index, cardWidth]);

  const openAd = (ad: Ad) => {
    if (ad.url) Linking.openURL(ad.url).catch(() => {});
  };

  return <View>
    <ScrollView
      ref={ref}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / cardWidth))}
    >
      {ADS.map((ad, i) => (
        <TouchableOpacity key={ad.title} activeOpacity={ad.url ? 0.85 : 1} onPress={() => openAd(ad)} style={{ width: cardWidth }}>
          <View style={[styles.card, { backgroundColor: theme.green, borderColor: theme.green, minHeight: 118 }]}>
            <Text style={{ color: theme.gold, fontSize: 10, fontFamily:fontFor(900),fontWeight:'900', letterSpacing: 1.4 }}>{ad.tag}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontFamily:fontFor(900),fontWeight:'900', marginTop: 6 }}>{ad.title}</Text>
            <Text style={{ fontFamily: fontFor(400), color: '#DCEBE1', fontSize: 12, lineHeight: 18, marginTop: 6 }}>{ad.body}</Text>
            {ad.cta ? <Text style={{ color: theme.gold, fontSize: 11, fontFamily:fontFor(900),fontWeight:'900', marginTop: 10, letterSpacing: 0.6 }}>{ad.cta.toUpperCase()} →</Text> : null}
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 }}>
      {ADS.map((ad, i) => (
        <View key={ad.title} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? theme.green : theme.line }} />
      ))}
    </View>
  </View>;
}
