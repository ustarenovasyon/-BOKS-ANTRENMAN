import {test,expect} from '@playwright/test';
import {createApprovedProgram} from './helpers';

function readStoredZipEntry(bytes,targetPath) {
  let offset=0;
  while(offset+30<=bytes.length&&bytes.readUInt32LE(offset)===0x04034b50) {
    const method=bytes.readUInt16LE(offset+8),size=bytes.readUInt32LE(offset+18);
    const nameLength=bytes.readUInt16LE(offset+26),extraLength=bytes.readUInt16LE(offset+28);
    const name=bytes.subarray(offset+30,offset+30+nameLength).toString('utf8');
    const start=offset+30+nameLength+extraLength;
    if(name===targetPath) {
      if(method!==0)throw new Error('Expected an offline STORE-compressed DOCX entry.');
      return bytes.subarray(start,start+size).toString('utf8');
    }
    offset=start+size;
  }
  return null;
}

test('Programlarım exports every persisted training day and its workout blocks as a valid DOCX',async({page})=>{
  await page.goto('/');
  await createApprovedProgram(page);
  const expected=await page.evaluate(async()=>{
    const repos=await import('/src/lib/localData/repositories/index.js');
    const program=(await repos.programRepository.list())[0];
    const version=await repos.programVersionRepository.getById(program.currentVersionId);
    const days=(await repos.programDayRepository.getAllByIndex('by_programVersionId',version.id)).sort((a,b)=>a.trainingOrdinal-b.trainingOrdinal);
    return {programId:program.id,title:program.name||'Sadece Boks · 1 ay',ordinals:days.map(day=>day.trainingOrdinal)};
  });
  await page.goto('/programs');
  const card=page.getByRole('article').filter({hasText:expected.title});
  const downloadPromise=page.waitForEvent('download');
  await card.getByRole('button',{name:'DOCX olarak indir',exact:true}).click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.docx$/);
  const stream=await download.createReadStream();
  const chunks=[];
  for await(const chunk of stream)chunks.push(chunk);
  const bytes=Buffer.concat(chunks);
  expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
  const documentXml=readStoredZipEntry(bytes,'word/document.xml');
  expect(documentXml).toContain('BOKS ANTRENMAN PROGRAMI');
  expect(documentXml).toContain('GÜNÜN ANTRENMAN İÇERİĞİ');
  for(const ordinal of expected.ordinals)expect(documentXml).toContain(`ANTRENMAN ${ordinal} —`);
  expect(documentXml).toContain('Kombinasyon');
  expect(documentXml).toContain('Round');
});
