import { bookSchema } from '@shared/schemas';

describe('bookSchema', () => {
  const validBook = {
    _id: '507f1f77bcf86cd799439011',
    title: 'The TypeScript Handbook',
    author: 'Ada Lovelace',
    description: 'A practical guide to TypeScript.',
    genres: ['programming', 'software'],
    price: 49900,
    coverUrl: 'https://cdn.example.com/covers/ts-handbook.jpg',
    r2Key: 'books/ts-handbook/full.pdf',
    previewR2Key: 'books/ts-handbook/preview.pdf',
    status: 'published' as const,
    averageRating: 4.5,
    totalReviews: 12,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-01-20T12:00:00.000Z',
  };

  it('parses a valid book', () => {
    const parsed = bookSchema.parse(validBook);

    expect(parsed.title).toBe(validBook.title);
    expect(parsed.price).toBe(49900);
    expect(parsed.status).toBe('published');
    expect(parsed.createdAt).toBeInstanceOf(Date);
    expect(parsed.updatedAt).toBeInstanceOf(Date);
  });

  it('throws when given an empty object', () => {
    expect(() => bookSchema.parse({})).toThrow();
  });

  it('rejects an invalid rating', () => {
    expect(() =>
      bookSchema.parse({
        ...validBook,
        averageRating: 6,
      }),
    ).toThrow();
  });
});
