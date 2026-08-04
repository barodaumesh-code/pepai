import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listCompounds, updateCompoundOrder } from '../../../src/services/inventory';
import { VialIcon } from '../../../src/components/VialIcon';
import { Compound } from '../../../src/types/inventory';

export default function ArrangeCompounds() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    listCompounds(user.id).then(setCompounds);
  }, [user]);

  async function handleDone() {
    setSaving(true);
    try {
      await updateCompoundOrder(compounds.map((c) => c.id));
      router.back();
    } finally {
      setSaving(false);
    }
  }

  function renderItem({ item, drag, isActive }: RenderItemParams<Compound>) {
    return (
      <ScaleDecorator>
        <Pressable
          onLongPress={drag}
          disabled={isActive}
          style={[
            styles.row,
            theme.shadow,
            isActive && { backgroundColor: '#F0FBF6' },
          ]}
        >
          <VialIcon size={30} />
          <Text style={{ flex: 1, color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 15 }}>
            {item.name}
          </Text>
          <Feather name="menu" size={18} color={theme.colors.textMuted} />
        </Pressable>
      </ScaleDecorator>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Feather name="x" size={20} color={theme.colors.ink} />
        </Pressable>
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 16 }}>
          Arrange Compounds
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <Text style={{ color: theme.colors.textMuted, fontSize: 12.5, fontFamily: theme.fonts.semibold, marginBottom: 12 }}>
        Long-press and drag a compound to reorder your shelf.
      </Text>

      <DraggableFlatList
        data={compounds}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onDragEnd={({ data }) => setCompounds(data)}
        contentContainerStyle={{ gap: 10, paddingBottom: 20 }}
        ListEmptyComponent={
          <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 30, fontFamily: theme.fonts.semibold }}>
            No compounds yet.
          </Text>
        }
      />

      <Pressable
        style={[styles.doneButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleDone}
        disabled={saving}
      >
        <Text style={{ color: '#093225', textAlign: 'center', fontFamily: theme.fonts.extrabold, fontSize: 15 }}>
          {saving ? 'Saving...' : 'Done'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
  },
  doneButton: { paddingVertical: 16, borderRadius: 18, marginTop: 10 },
});
