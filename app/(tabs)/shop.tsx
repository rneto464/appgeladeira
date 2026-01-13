import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../constants/appColors';

export default function ShopScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View>
        <Text style={styles.text}>Tela da Loja</Text>
        <Text style={styles.subtext}>Aqui você poderá comprar ingredientes.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.background,
  },
  text: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppColors.text,
  },
  subtext: {
    fontSize: 16,
    color: AppColors.secondary,
    marginTop: 8,
    textAlign: 'center',
  }
});