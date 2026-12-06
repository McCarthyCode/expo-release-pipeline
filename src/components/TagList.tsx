import { StyleSheet } from 'react-native';

import { Box, Txt } from './ui/primitives';
import { colors } from './ui/theme';

/** An article's tags, as outlined pills. */
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <Box tag="ul" className="tag-list" ns={styles.list}>
      {tags.map((tag) => (
        <Box tag="li" key={tag} className="tag-default tag-pill tag-outline" ns={styles.pill}>
          <Txt ns={styles.text}>{tag}</Txt>
        </Box>
      ))}
    </Box>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', flexShrink: 1 },
  pill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 1,
    marginLeft: 4,
    marginBottom: 4,
  },
  text: { color: '#aaa', fontSize: 12 },
});
