import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Search,Plus,CalendarDays} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import {Button} from '@/components/ui/button';
import {programRepository} from '@/lib/localData/repositories';
import {LABELS} from '@/features/programCreate/programPreferences';
import {formatIsoCivilDate,PROGRAM_STATUS_LABELS} from '@/features/programPreview/previewLabels';
import ProgramActions from '@/features/programManagement/ProgramActions';
import {programTitle} from '@/features/programManagement/programManagementService';

export default function Programs() {
  const [programs,setPrograms]=useState(null),[error,setError]=useState(''),[filter,setFilter]=useState('all'),[search,setSearch]=useState('');
  const load=useCallback(async()=>{try{const list=await programRepository.list();setPrograms([...list].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')));setError('');}catch{setError('Programlar okunamadı.');}},[]);
  useEffect(()=>{load();},[load]);
  const visible=programs?.filter(p=>(filter==='trash'?!!p.deletedAt:!p.deletedAt&&(filter==='all'||p.status===filter))&&programTitle(p).toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr')))??[];
  return <div className="ringpulse-page space-y-5"><PageHeader title="Programlarım" description="Programlarını yönet, takvimini incele ve gelişimini takip et."/>
    <Button asChild size="lg" className="w-full"><Link to="/program-create"><Plus className="mr-2 h-4 w-4"/>Yeni program oluştur</Link></Button>
    <label className="ringpulse-field-label"><span><Search className="h-4 w-4"/>Program ara</span><input className="ringpulse-field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Program adı"/></label>
    <label className="ringpulse-field-label">Program listesi<select aria-label="Program listesi" className="ringpulse-field" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tüm programlar</option><option value="active">Aktif</option><option value="paused">Duraklatılmış</option><option value="archived">Arşiv</option><option value="trash">Çöp kutusu</option></select></label>
    {error&&<p role="alert" className="text-destructive">{error}</p>}{!programs&&!error&&<p>Yükleniyor…</p>}
    {programs&&!visible.length&&<EmptyState title="Bu listede program yok." description="Yeni program oluşturabilir veya liste filtresini değiştirebilirsin."/>}
    {visible.map(program=><article key={program.id} aria-label={programTitle(program)} className="ringpulse-program-card"><div className="ringpulse-program-art"><span>RINGPULSE</span><strong>{String(program.durationMonths).padStart(2,'0')}<small> AY</small></strong><CalendarDays/></div><div className="space-y-3"><div className="flex justify-between gap-2"><h2 className="ringpulse-section-title min-w-0 break-words">{programTitle(program)}</h2><span className="ringpulse-badge">{program.deletedAt?'Çöp kutusunda':PROGRAM_STATUS_LABELS[program.status]||program.status}</span></div><p className="text-sm text-muted-foreground">{LABELS.programMode[program.programMode]} · {program.durationMonths} ay</p>{program.createdAt&&<p className="text-xs text-muted-foreground">Oluşturulma: {formatIsoCivilDate(program.createdAt)}</p>}{!program.deletedAt&&<Button asChild variant="outline" className="w-full"><Link to={'/program-preview/'+program.id}>Programı incele</Link></Button>}<ProgramActions program={program} onChanged={load}/></div></article>)}
  </div>;
}