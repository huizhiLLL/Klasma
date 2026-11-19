import test from 'node:test'
import assert from 'node:assert/strict'
import type { Media } from '../src/app/data/model.ts'
import { mediaColumnWidth, mediaThumbnailSize, usesPortraitMedia } from '../src/app/features/tools/mediaLayout.ts'

function image(width:number,height:number):Media {
 return { id:`${width}x${height}`,label:'',caption:'',variant:'clean',width,height }
}

const portrait = [image(390,844),image(430,860),image(390,844)]
const landscape = [image(1280,800),image(1280,800),image(1280,800)]

test('portrait sequences use the widest fitted image and release remaining width to prose', () => {
 const narrow = mediaColumnWidth(portrait,1000,600,66,48)!
 assert.equal(narrow,600 * .5 + 112)
 assert.ok(narrow < mediaColumnWidth(landscape,1000,600,66,48)!)
 assert.equal(narrow,mediaColumnWidth([...portrait].reverse(),1000,600,66,48))
 assert.ok(narrow > mediaColumnWidth([portrait[0]],1000,600,66,48)!)
})

test('only all-portrait sequences use side controls, with full height and no strip reservation', () => {
 assert.equal(usesPortraitMedia(portrait),true)
 assert.equal(usesPortraitMedia([]),false)
 assert.equal(usesPortraitMedia([...portrait,landscape[0]]),false)
 assert.equal(mediaColumnWidth(portrait,1000,600,0,48),mediaColumnWidth(portrait,1000,600,100,48))
 assert.equal(mediaColumnWidth([portrait[1]],1000,600,0,48),300)
})

test('thumbnail frames follow image proportions while retaining usable pointer targets', () => {
 for (const media of [...portrait,...landscape]) {
  const size = mediaThumbnailSize(media)
  assert.ok(Math.abs(size.width / size.height - media.width / media.height) < 1e-10)
  assert.ok(size.buttonWidth >= 44 && size.buttonHeight >= 44)
  assert.ok(size.buttonWidth >= size.width + 8 && size.buttonHeight >= size.height + 8)
 }
 assert.ok(mediaThumbnailSize(portrait[0]).buttonWidth < mediaThumbnailSize(landscape[0]).buttonWidth)
})

test('media fitting preserves a readable story column and handles absent media', () => {
 assert.equal(mediaColumnWidth(landscape,700,900,66,24),700 - 24 - 280)
 assert.equal(mediaColumnWidth(landscape,1000,20,66,48),0)
 assert.equal(mediaColumnWidth([],1000,600,0,48),undefined)
})
