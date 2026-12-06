import { StyleSheet } from 'react-native';

import { Box, Txt } from './ui/primitives';
import { colors } from './ui/theme';

/** The `.error-messages` list of the RealWorld templates. Renders nothing when empty. */
export function ErrorList({ messages }: { messages: string[] }) {
  if (messages.length === 0) {
    return null;
  }
  return (
    <Box tag="ul" className="error-messages" ns={styles.list}>
      {messages.map((message) => (
        <Box tag="li" key={message}>
          <Txt ns={styles.item}>{message}</Txt>
        </Box>
      ))}
    </Box>
  );
}

const styles = StyleSheet.create({
  list: { marginVertical: 12 },
  item: { color: colors.danger, fontWeight: '700' },
});
