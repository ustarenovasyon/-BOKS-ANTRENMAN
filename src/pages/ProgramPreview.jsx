/**
 * PROGRAM PREVIEW PAGE (PART 16)
 * --------------------------------------------------------------
 * READ-ONLY. Persisted program'ı IndexedDB'den okur.
 * Generation engine ÇAĞIRMAZ. Regenerate YOK. Status mutate YOK.
 * Route: /program-preview/:programId
 * --------------------------------------------------------------
 */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import RingPulseHero from '@/components/RingPulseHero';
import { loadProgramPreview } from '@/features/programPreview/programPreviewService';
import { PREVIEW_ERROR_MESSAGES } from '@/features/programPreview/previewLabels';
import ProgramActions from '@/features/programManagement/ProgramActions';
import {programTitle} from '@/features/programManagement/programManagementService';
import ProgramSummary from '@/features/programPreview/components/ProgramSummary';
import ProgramMonthSection from '@/features/programPreview/components/ProgramMonthSection';

export default function ProgramPreview() {
  const { programId } = useParams();
  const navigate = useNavigate();
  const [refresh,setRefresh]=useState(0);
  const [state, setState] = useState(/** @type {{status: string, reason?: string, viewModel?: Record<string, any>, blocksByDay?: Map<string, any[]>}} */ ({ status: 'loading' }));

  useEffect(() => {
    let active = true;
    (async () => {
      const result = await loadProgramPreview(programId);
      if (!active) return;
      if (result.valid) {
        setState({ status: 'ready', viewModel: result.viewModel, blocksByDay: result.blocksByDay });
      } else {
        setState({ status: 'error', reason: result.reason });
      }
    })();
    return () => { active = false; };
  }, [programId,refresh]);

  if (state.status === 'loading') {
    return (
      <div>
        <PageHeader title="Program Önizleme" /><RingPulseHero compact eyebrow="PROGRAM DETAYI" title="HER SEANS BİR ADIM" description="Planını incele, gelişimini takip et."/>
        <p className="text-sm text-muted-foreground">Program yükleniyor...</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-4">
        <PageHeader title="Program Önizleme" />
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {PREVIEW_ERROR_MESSAGES[state.reason] || 'Program yüklenemedi.'}
        </div>
        <button
          type="button"
          onClick={() => navigate('/programs')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Programlarım'a dön
        </button>
      </div>
    );
  }

  const { viewModel, blocksByDay } = state;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageHeader title="Program Önizleme" />
      </div>
      <Link to="/programs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Programlarım
      </Link>

      <h2 className="text-lg font-semibold break-words">{programTitle(viewModel.program)}</h2>
      <ProgramActions program={viewModel.program} onChanged={()=>setRefresh(value=>value+1)}/>
      <ProgramSummary program={viewModel.program} version={viewModel.version} summary={viewModel.summary} />

      <div className="space-y-2">
        {viewModel.months.map((m, idx) => (
          <ProgramMonthSection
            key={m.monthIndex}
            month={m}
            blocksByDay={blocksByDay}
            defaultOpen={idx === 0}
          />
        ))}
      </div>
    </div>
  );
}