import type { ReactNode } from 'react';
import type { ImageStyle, StyleProp, TextStyle, ViewStyle } from 'react-native';

/*
 * The UI is written once with these primitives. On the web each renders the
 * HTML element and classes of the RealWorld templates, styled by the shared
 * Conduit stylesheet (public/styles.css), so the e2e suite's selectors match.
 * On Android and iOS each renders a React Native view, styled by `ns`.
 * `className` is web only; `ns` (native style) is native only.
 */

export type BoxTag = 'div' | 'nav' | 'ul' | 'li' | 'footer' | 'hr';
export type TextTag = 'span' | 'p' | 'h1' | 'h4' | 'i';

export interface BoxProps {
  tag?: BoxTag;
  className?: string;
  ns?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface PageProps {
  className: string;
  ns?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface TxtProps {
  tag?: TextTag;
  className?: string;
  ns?: StyleProp<TextStyle>;
  children?: ReactNode;
}

export interface AProps {
  href: string;
  className?: string;
  /** A text style for a text-only link, else a view style. */
  ns?: StyleProp<TextStyle>;
  /** Native only: replace the current screen rather than push one. */
  replace?: boolean;
  children?: ReactNode;
}

export interface ImgProps {
  src: string | null | undefined;
  className?: string;
  /** Native size in points. */
  size: number;
  ns?: StyleProp<ImageStyle>;
}

export interface FieldProps {
  name: string;
  type?: 'text' | 'email' | 'password';
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  disabled?: boolean;
}

export interface ButtonProps {
  /** On the web a submit button submits its Form; natively it calls onPress. */
  type?: 'button' | 'submit';
  className?: string;
  ns?: StyleProp<ViewStyle>;
  textNs?: StyleProp<TextStyle>;
  onPress?: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

export interface FormProps {
  onSubmit: () => void;
  ns?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface HtmlProps {
  /** Sanitized HTML (web only). */
  html: string;
  className?: string;
}
