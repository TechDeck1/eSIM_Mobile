import { ActivityIndicator, Modal, StyleSheet, View, Platform } from 'react-native';

export function AuthLoadingOverlay({ visible }: { visible: boolean }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}
    >
      <View style={styles.backdrop} accessibilityRole="progressbar" accessibilityLabel="Loading" pointerEvents="box-none">
        <View style={styles.loaderContainer} pointerEvents="box-only">
          <ActivityIndicator size="large" color="#157a49" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15, 23, 42, 0.58)' },
  loaderContainer: { backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 16, padding: 24, alignItems: 'center' },
});
