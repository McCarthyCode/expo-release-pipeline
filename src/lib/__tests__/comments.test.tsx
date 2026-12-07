import { act, renderHook } from '@testing-library/react-native';

import { fakeComment } from '../__fixtures__/api';
import { mergeComments, NO_CHANGES, useCommentList } from '../comments';

const older = { ...fakeComment, id: 1, body: 'Older' };
const newer = { ...fakeComment, id: 2, body: 'Newer' };

describe('mergeComments', () => {
  it('is undefined until something loads or is posted', () => {
    expect(mergeComments(undefined, NO_CHANGES)).toBeUndefined();
    expect(mergeComments([], NO_CHANGES)).toEqual([]);
  });

  it('puts posted comments first and leaves out deleted ones', () => {
    expect(mergeComments([older], { added: [newer], removed: [] })).toEqual([newer, older]);
    expect(mergeComments([older, newer], { added: [], removed: [1] })).toEqual([newer]);
    expect(mergeComments([older], { added: [newer], removed: [2] })).toEqual([older]);
  });

  it('keeps a comment posted before the list loaded, once', () => {
    expect(mergeComments(undefined, { added: [newer], removed: [] })).toEqual([newer]);
    expect(mergeComments([newer, older], { added: [newer], removed: [] })).toEqual([newer, older]);
  });
});

describe('useCommentList', () => {
  it('keeps posted comments when the loaded list arrives afterwards', async () => {
    const { result, rerender } = await renderHook(
      ({ loaded }: { loaded: (typeof older)[] | undefined }) => useCommentList(loaded),
      { initialProps: { loaded: undefined } },
    );
    expect(result.current.comments).toBeUndefined();
    await act(async () => result.current.add(newer));
    expect(result.current.comments).toEqual([newer]);
    await rerender({ loaded: [older] });
    expect(result.current.comments).toEqual([newer, older]);
    await act(async () => result.current.remove(1));
    expect(result.current.comments).toEqual([newer]);
  });
});
