import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Plus,CalendarDays} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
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
  const visible=programs??[];
  return <div className="ringpulse-page space-y-5"><PageHeader title="Programlarım" description="Programlarını yönet, takvimini incele ve gelişimini takip et."/>
    <Button asChild size="lg" className="w-full"><Link to="/program-create"><Plus className="mr-2 h-4 w-4"/>Yeni program oluştur</Link></Button>
    {error&&<p role="alert" className="text-destructive">{error}</p>}{!programs&&!error&&<p>Yükleniyor…</p>}
    {programs&&!visible.length&&<EmptyState title="Henüz programın yok." description="İlk antrenman programını oluşturarak başlayabilirsin."/>}
    {visible.map(program=><article key={program.id} aria-label={programTitle(program)} className="ringpulse-program-card"><div className="ringpulse-program-art"><span>RINGPULSE</span><strong>{String(program.durationMonths).padStart(2,'0')}<small> AY</small></strong><CalendarDays/></div><div className="space-y-3"><div className="flex justify-between gap-2"><h2 className="ringpulse-section-title min-w-0 break-words">{programTitle(program)}</h2><span className="ringpulse-badge">{program.deletedAt?'Çöp kutusunda':PROGRAM_STATUS_LABELS[program.status]||program.status}</span></div><p className="text-sm text-muted-foreground">{LABELS.programMode[program.programMode]} · {program.durationMonths} ay</p>{program.createdAt&&<p className="text-xs text-muted-foreground">Oluşturulma: {formatIsoCivilDate(program.createdAt)}</p>}<ProgramActions program={program} onChanged={load}/></div></article>)}
  </div>;
}