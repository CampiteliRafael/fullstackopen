const { describe, test } = require('node:test')
const assert = require('node:assert/strict')
const listHelper = require('../backend/utils/list_helper')

const blogs = [
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/dijkstra',
    likes: 5,
  },
  {
    title: 'Canonicalization',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/canonicalization',
    likes: 7,
  },
  {
    title: 'Type systems',
    author: 'Robert C. Martin',
    url: 'https://example.com/types',
    likes: 3,
  },
  {
    title: 'Clean code',
    author: 'Robert C. Martin',
    url: 'https://example.com/clean-code',
    likes: 10,
  },
  {
    title: 'A third post',
    author: 'Robert C. Martin',
    url: 'https://example.com/third',
    likes: 4,
  },
]

describe('blog list helper', () => {
  test('dummy returns one', () => {
    assert.strictEqual(listHelper.dummy([]), 1)
  })

  test('totalLikes returns zero for an empty list', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('totalLikes returns the sum of likes', () => {
    assert.strictEqual(listHelper.totalLikes(blogs), 29)
  })

  test('favoriteBlog returns the blog with the most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[3])
  })

  test('favoriteBlog returns null for an empty list', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('mostBlogs returns the author with the most blog posts', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(blogs), {
      author: 'Robert C. Martin',
      blogs: 3,
    })
  })

  test('mostLikes returns the author with the most likes', () => {
    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Robert C. Martin',
      likes: 17,
    })
  })
})
