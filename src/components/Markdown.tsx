import { Fragment } from 'react';
import { useMarkdown } from 'react-native-marked';

import { colors } from './ui/theme';

/**
 * Android and iOS: react-native-marked turns the markdown (parsed by the same
 * marked library the web uses) into native Text and View elements. Raw HTML
 * in the markdown is never executed natively.
 */
export function Markdown({ value }: { value: string }) {
  const elements = useMarkdown(value, {
    colorScheme: 'light',
    theme: {
      colors: {
        text: colors.text,
        link: colors.primary,
        code: colors.surface,
        border: colors.border,
      },
    },
  });
  return (
    <>
      {elements.map((element, index) => (
        <Fragment key={index}>{element}</Fragment>
      ))}
    </>
  );
}
