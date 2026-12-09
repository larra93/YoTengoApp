import { format, parseISO } from 'date-fns';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { cn } from '@/lib/cn';
import { palette } from '@/theme/tokens';
import type { ChatMessageWithSender } from '@/types';

export interface MessageBubbleProps {
  message: ChatMessageWithSender;
  mine: boolean;
  showSender?: boolean;
}

export function MessageBubble({ message, mine, showSender }: MessageBubbleProps) {
  const [imageNonce, setImageNonce] = useState(0);
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <View
      className={cn('max-w-[82%] gap-1', mine ? 'items-end self-end' : 'items-start self-start')}
    >
      {showSender && !mine ? (
        <AppText variant="caption" className="px-1">
          {message.sender?.full_name ?? 'Vecino'}
        </AppText>
      ) : null}
      <View
        className={cn(
          'gap-1.5 rounded-2xl px-3.5 py-2.5',
          mine ? 'rounded-br-md bg-brand' : 'rounded-bl-md border border-line bg-surface',
        )}
      >
        {message.image_url ? (
          <View className="h-48 w-56 overflow-hidden rounded-xl bg-slate-100">
            <Image
              key={imageNonce}
              source={{ uri: message.image_url }}
              className="h-48 w-56"
              contentFit="cover"
              onLoad={() => setImageStatus('loaded')}
              onError={() => setImageStatus('error')}
              accessibilityLabel="Foto del mensaje"
            />
            {imageStatus === 'loading' ? (
              <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
                <ActivityIndicator size="small" color={palette.muted} />
              </View>
            ) : null}
            {imageStatus === 'error' ? (
              <Pressable
                accessibilityLabel="Reintentar cargar foto"
                className="absolute inset-0 items-center justify-center gap-1.5"
                onPress={() => {
                  setImageStatus('loading');
                  setImageNonce((nonce) => nonce + 1);
                }}
              >
                <Ionicons name="image-outline" size={22} color={palette.muted} />
                <AppText className="text-[10px] font-semibold text-slate-500">
                  Toca para reintentar
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {message.message ? (
          <AppText className={cn('text-sm leading-5', mine ? 'text-white' : 'text-ink')}>
            {message.message}
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" className="px-1 text-[10px]">
        {format(parseISO(message.created_at), 'HH:mm')}
      </AppText>
    </View>
  );
}
