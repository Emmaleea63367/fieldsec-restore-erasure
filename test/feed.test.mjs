import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFeed } from '../tools/read-feed.mjs'

import { createDecipheriv, createHash } from 'node:crypto'

function hashPlain(vector) {
  const key = createHash('sha256').update('local-demo-key/' + vector.keyLabel).digest()
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(vector.iv, 'hex'))
  decipher.setAuthTag(Buffer.from(vector.tag, 'hex'))
  const plain = Buffer.concat([decipher.update(Buffer.from(vector.ciphertext, 'hex')), decipher.final()])
  return 'sha256:' + createHash('sha256').update(plain).digest('hex')
}

test("旧清单跨班次共用块，迟到的卷和镜像有独立记录", async () => {
  const input = await readFeed()
  assert.equal(input.manifest.filter(row => row.at(-1).includes('b1')).length, 3)
  assert.equal(input.inventory.filter(row => row[1] === 'b1').length, 2)
  assert.ok(!input.availablePacks.includes(input.arrivals[0][1]))
  for (const [, id, digest] of input.inventory) assert.equal(hashPlain(input.blocks[id]), digest)
})
