import { openOfficeFile } from 'droid:document';
const pptx = await openOfficeFile('/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx');
console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(pptx)));
