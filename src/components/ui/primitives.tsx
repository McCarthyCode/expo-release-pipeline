import { useRouter, type Href } from 'expo-router';
import { Children, isValidElement, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { safeImageUrl } from '@/lib/format';

import { DEFAULT_AVATAR_SVG } from './defaultAvatar';
import { colors } from './theme';
import type {
  AProps,
  BoxProps,
  ButtonProps,
  FieldProps,
  FormProps,
  ImgProps,
  PageProps,
  TxtProps,
} from './types';

/** Wraps bare strings in Text: React Native can't render text in a View. */
function wrapText(children: ReactNode): ReactNode {
  return Children.map(children, (child) =>
    typeof child === 'string' || typeof child === 'number' ? (
      <Text style={styles.text}>{child}</Text>
    ) : (
      child
    ),
  );
}

function isTextOnly(children: ReactNode): boolean {
  return Children.toArray(children).every(
    (child) =>
      typeof child === 'string' ||
      typeof child === 'number' ||
      (isValidElement(child) && child.type === Txt),
  );
}

export function Box({ tag, ns, children }: BoxProps) {
  if (tag === 'hr') {
    return <View style={[styles.hr, ns]} />;
  }
  return <View style={ns}>{wrapText(children)}</View>;
}

export function Page({ ns, children }: PageProps) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={ns} keyboardShouldPersistTaps="handled">
      {wrapText(children)}
    </ScrollView>
  );
}

const TEXT_TAGS = {
  h1: { role: 'header', style: { fontSize: 28, fontWeight: '600' } },
  h4: { role: 'header', style: { fontSize: 20, fontWeight: '600' } },
} as const;

export function Txt({ tag = 'span', ns, children }: TxtProps) {
  const heading = tag === 'h1' || tag === 'h4' ? TEXT_TAGS[tag] : undefined;
  if (tag === 'i') {
    // Icon placeholders from the web templates (ionicons); not shown natively.
    return null;
  }
  return (
    <Text accessibilityRole={heading?.role} style={[styles.text, heading?.style, ns]}>
      {children}
    </Text>
  );
}

export function A({ href, ns, replace, children }: AProps) {
  const router = useRouter();
  const go = () => (replace ? router.replace(href as Href) : router.push(href as Href));
  if (isTextOnly(children)) {
    return (
      <Text accessibilityRole="link" onPress={go} style={[styles.text, styles.link, ns]}>
        {children}
      </Text>
    );
  }
  return (
    <Pressable accessibilityRole="link" onPress={go} style={ns}>
      {wrapText(children)}
    </Pressable>
  );
}

export function Img({ src, size, ns }: ImgProps) {
  const uri = safeImageUrl(src);
  const style = [
    { width: size, height: size, borderRadius: size / 2, overflow: 'hidden' as const },
    ns,
  ];
  if (!uri) {
    return (
      <View style={style}>
        <SvgXml xml={DEFAULT_AVATAR_SVG} width={size} height={size} />
      </View>
    );
  }
  return <Image source={{ uri }} style={style} accessibilityIgnoresInvertColors />;
}

export function Field({ type = 'text', placeholder, value, onChangeText, disabled }: FieldProps) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      value={value}
      onChangeText={onChangeText}
      editable={!disabled}
      secureTextEntry={type === 'password'}
      autoCapitalize="none"
      autoCorrect={false}
      keyboardType={type === 'email' ? 'email-address' : 'default'}
      textContentType={
        type === 'password' ? 'password' : type === 'email' ? 'emailAddress' : 'username'
      }
    />
  );
}

export function Button({ ns, textNs, onPress, disabled, children }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.button, ns, (pressed || disabled) && styles.dimmed]}>
      {Children.map(children, (child) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <Text style={[styles.buttonText, textNs]}>{child}</Text>
        ) : (
          child
        ),
      )}
    </Pressable>
  );
}

export function Form({ ns, children }: FormProps) {
  return <View style={ns}>{children}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  text: { color: colors.text, fontSize: 16 },
  link: { color: colors.primary },
  hr: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: colors.text,
    marginBottom: 14,
  },
  button: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderRadius: 4,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonText: { color: '#fff', fontSize: 18 },
  dimmed: { opacity: 0.6 },
});
