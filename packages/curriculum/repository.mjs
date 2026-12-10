import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
import {isReferenceCode} from './references.mjs';
const candidateSchema=z.object({code:z.string().refine(isReferenceCode,'Unsupported source reference format.'),kind:z.enum(['indicator','standard','assessment']),page:z.number().int().positive(),context:z.string().max(5000),occurrences:z.array(z.object({page:z.number().int().positive(),context:z.string().max(5000)})).optional()});
const extractionSchema=z.object({source:z.object({id:z.string().regex(/^[a-z0-9-]+$/),title:z.string().min(1),url:z.url(),subject:z.string().optional(),subjectCandidate:z.string().optional(),stage:z.string().optional()}).passthrough(),sha256:z.string().regex(/^[a-f0-9]{64}$/),bytes:z.number().int().positive(),retrievedAt:z.iso.datetime(),parserVersion:z.string(),pages:z.array(z.object({page:z.number().int().positive(),text:z.string()})).min(1).max(2000),records:z.array(candidateSchema).max(15000)});
export async function importExtraction(db,input,pdfBytes){
 const d=extractionSchema.parse(input),url=new URL(d.source.url);
 if(url.protocol!=='https:'||!['nacca.gov.gh','www.nacca.gov.gh','curriculumresources.edu.gh','ges.gov.gh','moe.gov.gh','waecgh.org'].includes(url.hostname)||url.username||url.password||url.port)throw new Error('Untrusted source URL.');
 if(!Buffer.isBuffer(pdfBytes)||pdfBytes.subarray(0,5).toString()!=='%PDF-'||pdfBytes.length!==d.bytes||createHash('sha256').update(pdfBytes).digest('hex')!==d.sha256)throw new Error('PDF hash or byte count does not match extraction evidence.');
 const pages=new Set(d.pages.map(p=>p.page));if(pages.size!==d.pages.length)throw new Error('Duplicate source pages.');
 const codes=new Set();for(const record of d.records){if(codes.has(record.code))throw new Error('Duplicate candidate code.');codes.add(record.code);if(!pages.has(record.page)||record.occurrences?.some(o=>!pages.has(o.page)))throw new Error('Candidate points outside the source document.');}
 return db.transaction(async tx=>{const existing=await tx.get('SELECT id FROM curriculum_documents WHERE sha256=?',d.sha256);const id=d.sha256;
 const subject=d.source.subject||d.source.subjectCandidate?.replace(/\s*curriculum\b/ig,'').trim()||d.source.title;
 if(!existing)await tx.run('INSERT INTO curriculum_documents(id,sha256,source_id,title,subject,stage,source_url,source_metadata,pages,byte_size,retrieved_at,parser_version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',id,d.sha256,d.source.id,d.source.title,subject,d.source.stage||'unknown',d.source.url,JSON.stringify(d.source),d.pages.length,d.bytes,d.retrievedAt,d.parserVersion);
 let added=0,updatedEvidence=0;
 for(const r of d.records){const cid=createHash('sha256').update(id+':'+r.code).digest('hex'),occurrences=JSON.stringify(r.occurrences||[{page:r.page,context:r.context}]);const prior=existing&&await tx.get('SELECT * FROM curriculum_candidates WHERE id=?',cid);
 if(prior){if(prior.status==='pending'&&(prior.source_context!==r.context||prior.occurrences!==occurrences||prior.source_page!==r.page)){await tx.run('UPDATE curriculum_candidates SET source_page=?,source_context=?,occurrences=?,revision=revision+1 WHERE id=? AND status=?',r.page,r.context,occurrences,cid,'pending');updatedEvidence++;}continue;}
 await tx.run('INSERT INTO curriculum_candidates(id,document_id,code,kind,source_page,source_context,occurrences) VALUES(?,?,?,?,?,?,?)',cid,id,r.code,r.kind,r.page,r.context,occurrences);added++;
 }
 await tx.run('UPDATE curriculum_documents SET parser_version=? WHERE id=?',d.parserVersion,id);
 return {documentId:id,imported:!existing,candidates:added,updatedEvidence};});
}
export async function curriculumCatalogue(db){
 const documents=await db.all(`SELECT d.id,d.title,d.subject,d.stage,d.source_url,d.sha256,d.pages,d.byte_size,d.retrieved_at,d.license_status,
 COUNT(c.id) AS candidate_count,
 COALESCE(SUM(CASE WHEN c.kind='indicator' THEN 1 ELSE 0 END),0) AS indicator_count,
 COALESCE(SUM(CASE WHEN c.status='accepted' THEN 1 ELSE 0 END),0) AS accepted_count
 FROM curriculum_documents d LEFT JOIN curriculum_candidates c ON c.document_id=d.id
 GROUP BY d.id,d.title,d.subject,d.stage,d.source_url,d.sha256,d.pages,d.byte_size,d.retrieved_at,d.license_status ORDER BY d.stage,d.subject`);
 return {documents:documents.map(d=>({...d,applicability_note:/our.world.and.our.people/i.test(d.title)?'Historical reference: NaCCA states that the standalone primary Our World Our People module ceased from the 2024/2025 academic year. Verify content migration before reuse.':null,candidate_count:Number(d.candidate_count),indicator_count:Number(d.indicator_count),accepted_count:Number(d.accepted_count)})),summary:{documents:documents.length,pages:documents.reduce((n,d)=>n+d.pages,0),candidateCodes:documents.reduce((n,d)=>n+Number(d.candidate_count),0),acceptedExtractions:documents.reduce((n,d)=>n+Number(d.accepted_count),0),verifiedPublishedIndicators:0,totalVerifiedIndicators:null,coveragePercentage:null}};
}
export const reviewSchema=z.object({decision:z.enum(['accepted','rejected']),revision:z.number().int().nonnegative(),notes:z.string().trim().min(10).max(2000),definition:z.string().trim().min(10).max(4000).optional(),strand:z.string().trim().min(1).max(200).optional(),subStrand:z.string().trim().min(1).max(200).optional()}).superRefine((d,ctx)=>{if(d.decision==='accepted'&&(!d.definition||!d.strand||!d.subStrand))ctx.addIssue({code:'custom',message:'Acceptance requires a checked definition, strand and sub-strand.'})});
export async function reviewCandidate(db,id,reviewer,input){
 const d=reviewSchema.parse(input);return db.transaction(async tx=>{const candidate=await tx.get('SELECT * FROM curriculum_candidates WHERE id=?',id);if(!candidate)return {error:'Candidate not found.',status:404};if(candidate.revision!==d.revision)return {error:'This candidate has changed. Reload before reviewing.',status:409};
 const now=new Date().toISOString();const updated=await tx.run('UPDATE curriculum_candidates SET status=?,definition=?,strand=?,sub_strand=?,review_notes=?,reviewer_id=?,reviewed_at=?,revision=revision+1 WHERE id=? AND revision=?',d.decision,d.definition||null,d.strand||null,d.subStrand||null,d.notes,reviewer,now,id,d.revision);
 if(Number(updated.changes??updated.rowCount)!==1)throw new Error('Concurrent review conflict.');
 await tx.run('INSERT INTO curriculum_review_events(id,candidate_id,reviewer_id,decision,notes,revision,created_at) VALUES(?,?,?,?,?,?,?)',randomUUID(),id,reviewer,d.decision,d.notes,d.revision+1,now);
 return {id,status:d.decision,revision:d.revision+1};});
}
