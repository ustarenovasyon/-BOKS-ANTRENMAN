import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Download} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {manageProgram} from './programManagementService';
import {exportProgramDocx} from './programDocxExport';

export default function ProgramActions({program,onChanged}) {
  const [busy,setBusy]=useState(false),[pending,setPending]=useState(''),[error,setError]=useState(''),[exporting,setExporting]=useState(false);
  const run=async action=>{setBusy(true);setError('');try{await manageProgram(program,action);setPending('');await onChanged();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const downloadDocx=async()=>{setExporting(true);setError('');try{await exportProgramDocx(program);}catch(e){setError(e.message||'Word dosyası oluşturulamadı.');}finally{setExporting(false);}};
  return <div className="space-y-2">
    {!program.deletedAt&&<div className="grid grid-cols-2 gap-2"><Button variant="outline" className="min-w-0 h-auto min-h-11 whitespace-normal py-2" asChild><Link to={`/program-create?edit=${program.id}`}>Düzenle</Link></Button><Button variant="outline" className="min-w-0 h-auto min-h-11 whitespace-normal py-2" asChild><Link to={`/program-create?copy=${program.id}`}>Kopyasını oluştur</Link></Button></div>}
    {!program.deletedAt&&<Button variant="outline" className="w-full justify-center gap-2" disabled={exporting||busy} onClick={downloadDocx}><Download className="h-4 w-4"/>{exporting?'Word dosyası hazırlanıyor…':'DOCX olarak indir'}</Button>}
    <div className="flex flex-wrap gap-2">
      {program.status==='active'&&!program.deletedAt&&<Button variant="outline" disabled={busy||exporting} onClick={()=>run('pause')}>Programı duraklat</Button>}
      {['paused','completed'].includes(program.status)&&!program.deletedAt&&<Button variant="outline" disabled={busy||exporting} onClick={()=>run('resume')}>Programa devam et</Button>}
      {!program.deletedAt&&(program.status==='archived'?<Button variant="outline" disabled={busy||exporting} onClick={()=>run('unarchive')}>Arşivden çıkar</Button>:<Button variant="ghost" disabled={busy||exporting} onClick={()=>setPending('archive')}>Arşivle</Button>)}
      {program.deletedAt?<Button disabled={busy} onClick={()=>run('restore')}>Programı geri al</Button>:<Button variant="ghost" className="text-destructive" disabled={busy||exporting} onClick={()=>setPending('trash')}>Sil</Button>}
    </div>
    {pending&&<div role="group" aria-label="Program işlemini onayla" className="rounded-lg border p-3 space-y-2"><p className="text-sm">{pending==='trash'?'Program çöp kutusuna taşınacak. Antrenmanların, geçmişin ve notların korunur; Programlarım → Çöp kutusu üzerinden geri alabilirsin.':'Program arşive alınacak ve sıradaki antrenman listesinden kaldırılacak. İlerleme ve geçmiş korunur.'}</p><Button variant={pending==='trash'?'destructive':'default'} disabled={busy||exporting} onClick={()=>run(pending)}>{pending==='trash'?'Çöp kutusuna taşı':'Arşivlemeyi onayla'}</Button><Button variant="ghost" disabled={busy||exporting} onClick={()=>setPending('')}>Vazgeç</Button></div>}
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
