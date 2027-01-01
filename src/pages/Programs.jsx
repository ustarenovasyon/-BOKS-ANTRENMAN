import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import RingPulseHero from '@/components/RingPulseHero';
import EmptyState from '@/components/EmptyState';
import {Button} from '@/components/ui/button';
import {programRepository} from '@/lib/localData/repositories';
import {LABELS} from '@/features/programCreate/programPreferences';
import {formatIsoCivilDate,PROGRAM_STATUS_LABELS} from '@/features/programPreview/previewLabels';
import ProgramActions from '@/features/programManagement/ProgramActions';
import {programTitle} from '@/features/programManagement/programManagementService';

export default function Programs() {
  const [programs,setPrograms]=useState(null),[error,setError]=useState('');
  const load=useCallback(async()=>{try{const list=await programRepository.list();setPrograms([...list].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')));setError('');}catch{setError('Programlar okunamadı.');}},[]);
  useEffect(()=>{load();},[load]);
  const visible=programs?.filter(p=>!p.deletedAt)??[];
  return <div className="space-y-4"><PageHeader title="Programlarım" description="Birden fazla program oluşturabilir, mevcut programlarını düzenleyebilirsin."/><RingPulseHero compact eyebrow="PROGRAM YÖNETİMİ" title="PLANLA. GELİŞTİR. İLERLE." description="Boks ve kuvvet programların tek yerde."/>
    <Button asChild className="w-full"><Link to="/program-create">Yeni program oluştur</Link></Button>
    {error&&<p role="alert" className="text-destructive">{error}</p>}{!programs&&!error&&<p>Yükleniyor…</p>}
    {programs&&!visible.length&&<EmptyState title="Henüz görünür programın yok." description="Yeni program oluşturarak antrenman planını başlatabilirsin."/>}
    {visible.map(program=><article key={program.id} aria-label={programTitle(program)} className="rounded-xl border p-4 space-y-3 rp-program-card"><div className="flex justify-between gap-2"><h2 className="font-semibold break-words min-w-0"><Link className="hover:text-primary" to={`/program-preview/${program.id}`}>{programTitle(program)}</Link></h2><span className="text-xs shrink-0">{program.deletedAt?'Çöp kutusunda':PROGRAM_STATUS_LABELS[program.status]||program.status}</span></div><p className="text-sm text-muted-foreground">{LABELS.programMode[program.programMode]} · {program.durationMonths} ay</p>{program.createdAt&&<p className="text-xs text-muted-foreground">Oluşturulma: {formatIsoCivilDate(program.createdAt)}</p>}
      {!program.deletedAt&&<Button asChild variant="outline" className="w-full"><Link to={`/program-preview/${program.id}`}>Programı incele</Link></Button>}
      <details className="rp-program-actions"><summary>Diğer işlemler</summary><div className="pt-3"><ProgramActions program={program} onChanged={load}/></div></details>
    </article>)}
  </div>;
}
