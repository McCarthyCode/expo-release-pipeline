import { fakeArticle } from '../__fixtures__/api';
import { addTag, articleInput, EMPTY_FORM, formFromArticle, removeTag } from '../editor';

describe('editor form', () => {
  it('adds trimmed tags once and ignores empty ones', () => {
    expect(addTag([], '  react ')).toEqual(['react']);
    expect(addTag(['react'], 'react')).toEqual(['react']);
    expect(addTag(['react'], '   ')).toEqual(['react']);
    expect(addTag(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('removes a tag', () => {
    expect(removeTag(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
    expect(removeTag(['a'], 'x')).toEqual(['a']);
  });

  it('fills the form from an article, copying its tags', () => {
    const form = formFromArticle(fakeArticle);
    expect(form).toEqual({
      title: 'Hello world',
      description: 'A first post',
      body: '# Hello\n\nIt works.',
      tagList: ['intro'],
      tagInput: '',
    });
    expect(form.tagList).not.toBe(fakeArticle.tagList);
    expect(formFromArticle({ ...fakeArticle, body: undefined }).body).toBe('');
  });

  it('sends the typed tag too, and [] when there are no tags', () => {
    expect(articleInput({ ...EMPTY_FORM, title: 'T', tagList: ['a'], tagInput: ' b ' })).toEqual({
      title: 'T',
      description: '',
      body: '',
      tagList: ['a', 'b'],
    });
    expect(articleInput(EMPTY_FORM).tagList).toEqual([]);
  });
});
