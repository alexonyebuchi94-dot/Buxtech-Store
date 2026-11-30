import mongoose from 'mongoose'
import { nanoid } from 'nanoid'
import { isDBConnected } from './db.js'

// One tiny generic store for all the admin-managed data (categories, promos,
// staff, messages, chats …). Uses MongoDB when connected, memory otherwise —
// same behaviour as the existing product/order stores.
const docSchema = new mongoose.Schema(
  { col: { type: String, index: true }, id: { type: String }, data: { type: mongoose.Schema.Types.Mixed } },
  { minimize: false }
)
docSchema.index({ col: 1, id: 1 }, { unique: true })
const Doc = mongoose.models.Doc || mongoose.model('Doc', docSchema)
const mem = new Map()
const bucket = (name) => { if (!mem.has(name)) mem.set(name, new Map()); return mem.get(name) }

export function collection(name) {
  return {
    async all() {
      if (isDBConnected()) return (await Doc.find({ col: name }).lean()).map((d) => d.data)
      return [...bucket(name).values()]
    },
    async get(id) {
      if (isDBConnected()) return (await Doc.findOne({ col: name, id }).lean())?.data || null
      return bucket(name).get(id) || null
    },
    async put(doc) {
      const data = { ...doc, id: doc.id || nanoid(8) }
      if (isDBConnected()) await Doc.findOneAndUpdate({ col: name, id: data.id }, { $set: { data } }, { upsert: true })
      else bucket(name).set(data.id, data)
      return data
    },
    async patch(id, changes) {
      const cur = await this.get(id)
      if (!cur) return null
      return this.put({ ...cur, ...changes, id })
    },
    async remove(id) {
      if (isDBConnected()) return (await Doc.deleteOne({ col: name, id })).deletedCount > 0
      return bucket(name).delete(id)
    },
  }
}
