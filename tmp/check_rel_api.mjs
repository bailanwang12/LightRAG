import { openOfficeFile } from 'droid:document';
const dst = await openOfficeFile('/Users/wangtao/project/LightRAG/outputs/TopicReport (3).docx');
console.log('addRelationship.toString:', dst.addRelationship.toString());
console.log('addPart.toString:', dst.addPart.toString());
