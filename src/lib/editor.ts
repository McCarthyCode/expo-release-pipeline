import type { ArticleInput } from './api';
import type { Article } from './types';

/** The editor's fields. `tagInput` is the tag being typed, not yet added. */
export interface EditorForm {
  title: string;
  description: string;
  body: string;
  tagList: string[];
  tagInput: string;
}

export const EMPTY_FORM: EditorForm = {
  title: '',
  description: '',
  body: '',
  tagList: [],
  tagInput: '',
};

/** The form for editing an existing article. */
export function formFromArticle(article: Article): EditorForm {
  return {
    title: article.title,
    description: article.description,
    body: article.body ?? '',
    tagList: [...article.tagList],
    tagInput: '',
  };
}

/** Adds a tag (trimmed) unless it is empty or already in the list. */
export function addTag(tags: string[], tag: string): string[] {
  const trimmed = tag.trim();
  if (trimmed === '' || tags.includes(trimmed)) {
    return tags;
  }
  return [...tags, trimmed];
}

export function removeTag(tags: string[], tag: string): string[] {
  return tags.filter((item) => item !== tag);
}

/**
 * What the editor sends. A tag still in the input counts, so publishing
 * without pressing Enter keeps it. `tagList` is always present: removing
 * every tag sends `[]`.
 */
export function articleInput(form: EditorForm): ArticleInput {
  return {
    title: form.title,
    description: form.description,
    body: form.body,
    tagList: addTag(form.tagList, form.tagInput),
  };
}
