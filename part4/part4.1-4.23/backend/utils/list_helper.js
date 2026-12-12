const dummy = (blogs) => 1

const totalLikes = (blogs) =>
  blogs.reduce((total, blog) => total + (blog.likes || 0), 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) return null

  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) return null

  const blogCounts = blogs.reduce((counts, blog) => {
    counts.set(blog.author, (counts.get(blog.author) || 0) + 1)
    return counts
  }, new Map())

  return [...blogCounts.entries()]
    .map(([author, count]) => ({ author, blogs: count }))
    .reduce((most, current) => current.blogs > most.blogs ? current : most)
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) return null

  const authorLikes = blogs.reduce((totals, blog) => {
    totals.set(blog.author, (totals.get(blog.author) || 0) + (blog.likes || 0))
    return totals
  }, new Map())

  return [...authorLikes.entries()]
    .map(([author, likes]) => ({ author, likes }))
    .reduce((most, current) => current.likes > most.likes ? current : most)
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
