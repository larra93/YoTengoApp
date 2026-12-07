import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText, Screen } from '@/components/ui';
import { palette } from '@/theme/tokens';

const FAQ: { icon: keyof typeof Ionicons.glyphMap; question: string; answer: string }[] = [
  {
    icon: 'sparkles-outline',
    question: '¿Qué es YoTengoApp?',
    answer:
      'Un marketplace comunitario de demanda inversa: publicas lo que necesitas (arriendo, préstamo o trueque) y otros vecinos te envían ofertas. También puedes buscar pedidos abiertos para ofrecer lo que tienes.',
  },
  {
    icon: 'add-circle-outline',
    question: '¿Cómo publico un pedido?',
    answer:
      'Ve a la pestaña Publicar, completa título, categoría, tipo de acuerdo, fechas y una foto. Si activas tu ubicación, el pedido aparecerá para los vecinos cercanos y en el mapa.',
  },
  {
    icon: 'pricetag-outline',
    question: '¿Cómo ofrezco por un pedido?',
    answer:
      'En Explorar toca un pedido y presiona “Ofrecer”. Envía tu oferta con precio o detalles según el tipo de acuerdo. Si el autor la acepta, se abre el chat para coordinar.',
  },
  {
    icon: 'cash-outline',
    question: '¿Cómo se acuerda el pago?',
    answer:
      'Directo entre vecinos: el precio y la entrega se coordinan por chat. YoTengoApp no procesa pagos ni cobros.',
  },
  {
    icon: 'star-outline',
    question: '¿Cómo funcionan las reseñas?',
    answer:
      'Al completar un trato, ambos vecinos se califican de 1 a 5 estrellas. Tu promedio y tus reseñas aparecen en tu perfil público.',
  },
  {
    icon: 'shield-checkmark-outline',
    question: '¿Qué datos se comparten?',
    answer:
      'Solo lo que escribes en cada pedido o mensaje. Tu correo nunca se muestra y tu ubicación se usa de forma aproximada para mostrar pedidos cercanos.',
  },
];

export default function HelpScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View className="flex-row items-center gap-3 px-5 py-2">
        <Pressable
          accessibilityLabel="Volver"
          className="h-10 w-10 items-center justify-center rounded-full border border-line bg-surface"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={19} color={palette.ink} />
        </Pressable>
        <View className="flex-1">
          <AppText variant="subtitle">Ayuda y soporte</AppText>
          <AppText variant="caption">Preguntas frecuentes</AppText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="mt-2 gap-3 px-5">
          {FAQ.map((item) => (
            <View key={item.question} className="rounded-card border border-line bg-surface p-4">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-full bg-brand-soft">
                  <Ionicons name={item.icon} size={17} color={palette.brandDark} />
                </View>
                <AppText variant="subtitle" className="flex-1 text-[13px]">
                  {item.question}
                </AppText>
              </View>
              <AppText className="mt-2 text-[13px] leading-5 text-slate-600">{item.answer}</AppText>
            </View>
          ))}

          <AppText variant="caption" className="mt-2 text-center">
            ¿Necesitas ayuda con un pedido específico? Coordinalo por el chat con tu vecino.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}
