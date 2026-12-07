import { useCallback, useState } from 'react';

import type { Comment } from './types';

/** Comments posted and deleted on this screen since it loaded the list. */
export interface CommentChanges {
  added: Comment[];
  removed: number[];
}

export const NO_CHANGES: CommentChanges = { added: [], removed: [] };

/**
 * The list to show: comments posted here first (newest first), then the
 * loaded ones, without the deleted ones. Changes survive the loaded list
 * arriving (or reloading) after them, so a comment posted while the list
 * was still loading isn't lost; one the reload already has isn't doubled.
 */
export function mergeComments(
  loaded: Comment[] | undefined,
  changes: CommentChanges,
): Comment[] | undefined {
  if (loaded === undefined && changes.added.length === 0) {
    return undefined;
  }
  const addedIds = new Set(changes.added.map((comment) => comment.id));
  const removed = new Set(changes.removed);
  return [
    ...changes.added,
    ...(loaded ?? []).filter((comment) => !addedIds.has(comment.id)),
  ].filter((comment) => !removed.has(comment.id));
}

/** The comments of one article, with the ones posted and deleted here applied. */
export function useCommentList(loaded: Comment[] | undefined) {
  const [changes, setChanges] = useState(NO_CHANGES);
  const add = useCallback(
    (comment: Comment) =>
      setChanges((current) => ({ ...current, added: [comment, ...current.added] })),
    [],
  );
  const remove = useCallback(
    (id: number) => setChanges((current) => ({ ...current, removed: [...current.removed, id] })),
    [],
  );
  return { comments: mergeComments(loaded, changes), add, remove };
}
