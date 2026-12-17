import { openOfficeFile } from 'droid:document';
const f = await openOfficeFile('/Users/wangtao/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/wxid_musqbchof8rv22_9931/temp/RWTemp/2026-12/52fdb760ba3b2eb290880e668eec90de/开题.pptx');
for (const k of ['addPart', 'copyPart', 'removePart', 'relationships', 'addRelationship', 'removeRelationship', 'editXml']) {
  console.log(`=== ${k} ===\n${f[k].toString()}\n`);
}
