import React, { ReactNode } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Theme } from './theme';
import { fontFor } from './fonts';

export const styles = StyleSheet.create({
  safe:{flex:1}, header:{paddingHorizontal:20,paddingVertical:15,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{fontSize:23,fontFamily:fontFor(900),fontWeight:'900',color:'#FFFFFF',letterSpacing:.5},tagline:{fontSize:9,color:'#D8E9DE',letterSpacing:1.8,marginTop:3},flag:{width:40,height:40,borderRadius:13,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},content:{padding:18,paddingBottom:25,gap:14},heading:{fontSize:24,fontFamily:fontFor(900),fontWeight:'900'},subheading:{fontFamily:fontFor(400),fontSize:13,lineHeight:20,marginTop:-7,marginBottom:4},card:{padding:17,borderRadius:18,borderWidth:1,gap:12,elevation:1},label:{fontSize:10,fontFamily:fontFor(900),fontWeight:'900',letterSpacing:1.2,marginTop:4},segment:{flexDirection:'row',padding:4,borderRadius:12,marginBottom:8},segmentItem:{flex:1,padding:12,alignItems:'center',borderRadius:9},field:{height:58,borderWidth:1,borderRadius:12,flexDirection:'row',alignItems:'center',paddingHorizontal:14},prefix:{fontSize:18,fontFamily:fontFor(900),fontWeight:'900'},input:{flex:1,fontSize:21,fontFamily:fontFor(800),fontWeight:'800',paddingHorizontal:10},swap:{alignSelf:'center',padding:9},result:{borderRadius:15,padding:19,alignItems:'center',gap:7},resultLabel:{fontSize:10,color:'#C7E0D1',fontFamily:fontFor(800),fontWeight:'800',letterSpacing:1.3},resultNumber:{fontSize:29,color:'#FFF',fontFamily:fontFor(900),fontWeight:'900',marginVertical:5},buttonRow:{flexDirection:'row',gap:9,marginTop:14},button:{padding:14,borderRadius:11,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:11,fontFamily:fontFor(900),fontWeight:'900',textAlign:'center'},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{paddingVertical:10,paddingHorizontal:13,borderRadius:10},notice:{padding:17,borderRadius:15},cardTitle:{fontSize:17,fontFamily:fontFor(900),fontWeight:'900',marginTop:2},smallNote:{fontFamily:fontFor(400),fontSize:11,lineHeight:18},noteVisual:{borderRadius:12,minHeight:105,padding:15,justifyContent:'center',alignItems:'center'},titleRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},nav:{paddingTop:9,paddingBottom:8,borderTopWidth:1},navScroll:{alignItems:'center',paddingHorizontal:4},navItem:{alignItems:'center',width:62}
});

export interface CardProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export interface LabelProps {
  children?: ReactNode;
}

export interface ButtonProps {
  title: string;
  onPress: () => void;
  secondary?: boolean;
}

export interface FieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  prefix?: string;
}

export interface UIComponents {
  Header: () => React.JSX.Element;
  Card: (props: CardProps) => React.JSX.Element;
  Label: (props: LabelProps) => React.JSX.Element;
  Button: (props: ButtonProps) => React.JSX.Element;
  Field: (props: FieldProps) => React.JSX.Element;
}

export const createUI = (theme: Theme): UIComponents => {
  const Header = () => <View style={[styles.header,{backgroundColor:theme.green}]}><View><Text style={styles.brand}>CEDI<Text style={{color:theme.gold}}>SMART</Text></Text><Text style={styles.tagline}>GHANA CURRENCY COMPANION</Text></View><View style={styles.flag}><Text style={{fontSize:22}}>🇬🇭</Text></View></View>;
  const Card = ({ children, style }: CardProps) => <View style={[styles.card,{backgroundColor:theme.white,borderColor:theme.line},style]}>{children}</View>;
  const Label = ({ children }: LabelProps) => <Text style={[styles.label,{color:theme.muted}]}>{children}</Text>;
  const Button = ({ title, onPress, secondary=false }: ButtonProps) => <TouchableOpacity onPress={onPress} style={[styles.button,{backgroundColor:secondary?theme.pale:theme.green}]}><Text style={[styles.buttonText,{color:secondary?theme.green:'#FFFFFF'}]}>{title}</Text></TouchableOpacity>;
  const Field = ({ value, onChangeText, placeholder, prefix }: FieldProps) => <View style={[styles.field,{borderColor:theme.line,backgroundColor:theme.ivory}]}>{prefix ? <Text style={[styles.prefix,{color:theme.green}]}>{prefix}</Text> : null}<TextInput value={value} onChangeText={onChangeText} keyboardType="decimal-pad" placeholder={placeholder} placeholderTextColor={theme.muted} style={[styles.input,{color:theme.dark}]} /></View>;
  return { Header, Card, Label, Button, Field };
};
