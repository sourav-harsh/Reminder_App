import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

interface QrScannerProps {
  qrCode: string;
  onScanned: () => void;
  size?: number;
}

export function QrScanner({ qrCode, onScanned, size = 220 }: QrScannerProps) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, [qrCode]);

  if (!qrCode) {
    return (
      <View style={[styles.skeleton, { width: size, height: size }]} />
    );
  }

  return (
    <View style={styles.container}>
      {isReady ? (
        <QRCode
          value={qrCode}
          size={size}
          color="#0f172a"
          backgroundColor="#ffffff"
        />
      ) : (
        <View style={[styles.skeleton, { width: size, height: size }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  skeleton: { backgroundColor: '#f1f5f9', borderRadius: 8 },
});