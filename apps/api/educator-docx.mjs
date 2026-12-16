import {crc32} from 'node:zlib';

function zipRecord(length,fields){
 const record=Buffer.alloc(length);
 for(const [offset,value,bytes] of fields)record.writeUIntLE(value,offset,bytes);
 return record;
}

function zip(parts){
 const files=[],directory=[];
 let offset=0,centralSize=0;
 for(const [name,text] of Object.entries(parts)){
  const path=Buffer.from(name),data=Buffer.from(text),checksum=crc32(data);
  const local=zipRecord(30,[[0,0x04034b50,4],[4,20,2],[14,checksum,4],[18,data.length,4],[22,data.length,4],[26,path.length,2]]);
  const central=zipRecord(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[16,checksum,4],[20,data.length,4],[24,data.length,4],[28,path.length,2],[42,offset,4]]);
  files.push(local,path,data);
  directory.push(central,path);
  offset+=local.length+path.length+data.length;
  centralSize+=central.length+path.length;
 }
 const count=Object.keys(parts).length;
 const end=zipRecord(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,centralSize,4],[16,offset,4]]);
 return Buffer.concat([...files,...directory,end]);
}

const escapeXml=text=>text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function paragraph(text,heading=false){
 const formatting=heading?'<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>':'';
 return '<w:p><w:r>'+formatting+'<w:t xml:space="preserve">'+escapeXml(text)+'</w:t></w:r></w:p>';
}

export function teachingDocx(title,content){
 const body=paragraph(title,true)+paragraph('Makers EduVerse')+content.split(/\r?\n/).map(line=>paragraph(line)).join('');
 return zip({
  '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  '_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':'<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>'
 });
}
