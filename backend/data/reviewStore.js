import { nanoid } from 'nanoid'
import Review from '../models/Review.js'
import { isDBConnected } from '../lib/db.js'
import { getSettings } from '../lib/settings.js'

// MongoDB when connected, in-memory otherwise. Reviews have a moderation
// status (pending / approved / rejected) and an optional admin reply.
const mem = new Map() // id -> review

const sortNew = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)

export async function getAllReviews() {
  const list = isDBConnected() ? await Review.find().lean() : [...mem.values()]
  return list.sort(sortNew)
}
export async function getReviews(productId) {
  return (await getAllReviews()).filter((r) => r.productId === productId && (r.status || 'approved') === 'approved')
}
export async function getApprovedReviews() {
  return (await getAllReviews()).filter((r) => (r.status || 'approved') === 'approved')
}
export async function addReview(productId, { name, rating, comment }) {
  const { reviews } = await getSettings()
  const review = { id: nanoid(8), productId, name, rating: Number(rating), comment, status: reviews.autoApprove ? 'approved' : 'pending', reply: '', replyAt: '', createdAt: new Date().toISOString() }
  if (isDBConnected()) return (await Review.create(review)).toObject()
  mem.set(review.id, review)
  return review
}
export async function updateReview(id, changes) {
  if (isDBConnected()) return Review.findOneAndUpdate({ id }, { $set: changes }, { new: true }).lean()
  const r = mem.get(id)
  if (!r) return null
  Object.assign(r, changes)
  return r
}
export async function deleteReview(id) {
  if (isDBConnected()) return (await Review.deleteOne({ id })).deletedCount > 0
  return mem.delete(id)
}
export async function getAverageRating(productId) {
  const list = await getReviews(productId)
  if (list.length === 0) return null
  return { average: list.reduce((a, r) => a + r.rating, 0) / list.length, count: list.length }
}
