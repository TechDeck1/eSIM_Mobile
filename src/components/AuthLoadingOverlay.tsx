import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';

export function AuthLoadingOverlay({ visible }: { visible: boolean }) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop} accessibilityRole="progressbar" accessibilityLabel="Loading">
        <ActivityIndicator size="large" color="#157a49" />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15, 23, 42, 0.58)' },
});
