import { BOXING_MOVES } from '@/features/boxing/library/boxingMoves';
import { STRENGTH_EXERCISES } from '@/features/strength/library/strengthExercises';
import { WORKOUT_BLOCK_TYPES } from '@/config/architecture';
import { loadProgramPreview } from '@/features/programPreview/programPreviewService';
import {
  BLOCK_TYPE_LABELS,
  FOCUS_LABELS,
  FOOTWORK_INTEGRATION_PHASE_LABELS,
  PHASE_LABELS,
  RANGE_LABELS,
  ROLE_LABELS,
  THREAT_LABELS,
  formatCivilDate,
  formatSeconds,
} from '@/features/programPreview/previewLabels';
import { LABELS } from '@/features/programCreate/programPreferences';
import { programTitle } from './programManagementService';
import { TRAINING_OBJECTIVE_INSTRUCTIONS } from '@/features/boxing/instructions/trainingObjectiveInstructions';

const MOVE_NAMES = new Map(BOXING_MOVES.map((move) => [move.id, move.canonicalName]));
const EXERCISE_NAMES = new Map(STRENGTH_EXERCISES.map((exercise) => [exercise.id, exercise.displayName]));

const xmlEscape = (value) => String(value ?? '')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const textRun = (value, bold = false) => `<w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${xmlEscape(value)}</w:t></w:r>`;
const paragraph = (value, style = 'Normal') => `<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr>${textRun(value)}</w:p>`;
const labeledParagraph = (label, value) => `<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr>${textRun(`${label}: `, true)}${textRun(value)}</w:p>`;

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Minimal ZIP writer using the STORE method: no runtime library or network is required.
function createZip(files) {
  const encoder = new TextEncoder();
  const localParts = [], centralParts = [];
  let offset = 0;
  for (const [path, content] of files) {
    const name = encoder.encode(path), data = encoder.encode(content), crc = crc32(data);
    const local = new Uint8Array(30 + name.length + data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true);
    local.set(name, 30); local.set(data, 30 + name.length);
    localParts.push(local);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true);
    central.set(name, 46); centralParts.push(central);
    offset += local.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  const total = offset + centralSize + end.length, output = new Uint8Array(total);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, end]) { output.set(part, cursor); cursor += part.length; }
  return output;
}

function duration(seconds) {
  return Number.isInteger(seconds) ? formatSeconds(seconds) : 'Belirtilmemiş';
}

function blockParagraphs(block, index) {
  const order = `${index + 1}. `;
  const type = block.type;
  const lines = [];
  const add = (label, value) => lines.push(labeledParagraph(label, value));
  const move = (id) => MOVE_NAMES.get(id) || id || '—';
  const range = block.workingRange ? (RANGE_LABELS[block.workingRange] || block.workingRange) : null;

  if (type === WORKOUT_BLOCK_TYPES.WARMUP || type === WORKOUT_BLOCK_TYPES.COOLDOWN
    || type === WORKOUT_BLOCK_TYPES.BOXING_REST || type === WORKOUT_BLOCK_TYPES.MODE_TRANSITION) {
    add(BLOCK_TYPE_LABELS[type] || 'Antrenman bloğu', duration(block.plannedSeconds));
  } else if (type === WORKOUT_BLOCK_TYPES.FOOTWORK_TECHNIQUE) {
    add('Footwork tekniği', move(block.footworkMoveId));
    add('Çalışma süresi', duration(block.plannedSeconds));
  } else if (type === WORKOUT_BLOCK_TYPES.BOXING_ATTACK_WORK) {
    add(`Round ${(block.roundIndex ?? 0) + 1}`, duration(block.plannedSeconds));
    add('Kombinasyon', (block.moveIds || []).map(move).join(' → ') || '—');
    for (const action of block.footworkPrescription?.actions || []) {
      add(FOOTWORK_INTEGRATION_PHASE_LABELS[action.phase] || action.phase, move(action.movementId));
    }
    if (range) add('Çalışma mesafesi', range);
  } else if (type === WORKOUT_BLOCK_TYPES.BOXING_DEFENSE_WORK) {
    add('Savunma + kontra', duration(block.plannedSeconds));
    add('Gelen tehdit', THREAT_LABELS[block.incomingThreatType] || block.incomingThreatType || '—');
    add('Savunma ve kontra', [move(block.defenseMoveId), ...(block.counterMoveIds || []).map(move)].join(' → '));
    if (range) add('Çalışma mesafesi', range);
  } else if (type === WORKOUT_BLOCK_TYPES.STRENGTH_EXERCISE) {
    const exercise = EXERCISE_NAMES.get(block.exerciseId) || block.exerciseId || 'Kuvvet hareketi';
    const timed = block.prescriptionType === 'time';
    const per = timed ? (block.holdSecondsPerSide ?? block.holdSecondsPerSet) : (block.repsPerSide ?? block.repsPerSet);
    const unit = timed ? 'sn' : 'tekrar';
    const sides = block.bothSidesRequired ? ' / her taraf' : '';
    add('Kuvvet hareketi', exercise);
    add('Set / reçete', `${block.setCount} × ${per} ${unit}${sides}`);
    if (Array.isArray(block.interSetRestSeconds)) {
      block.interSetRestSeconds.forEach((seconds, restIndex) => add(`Set ${restIndex + 1} sonrası dinlenme`, `${seconds} sn`));
    }
    if (block.transitionAfterExerciseSeconds > 0) add('Hareket geçişi', duration(block.transitionAfterExerciseSeconds));
    if (block.templateId) add('Kuvvet iskeleti', block.templateId);
  } else {
    add('Blok tipi', BLOCK_TYPE_LABELS[type] || type || 'Bilinmeyen');
    add('Süre', duration(block.plannedSeconds));
  }
  return [paragraph(`${order}${BLOCK_TYPE_LABELS[type] || 'Antrenman bloğu'}`, 'Heading3'), ...lines];
}

function buildDocumentXml(viewModel, blocksByDay) {
  const { program, version, months } = viewModel;
  const settings = version.settingsSnapshot || {};
  const body = [];
  const title = programTitle(program);
  const add = (value, style) => body.push(paragraph(value, style));
  const meta = (label, value) => body.push(labeledParagraph(label, value));

  add('BOKS ANTRENMAN PROGRAMI', 'Title');
  add(title, 'Subtitle');
  add(`Program sürümü: ${version.versionNumber || 1}`);
  add(`Program durumu: ${program.status || '—'}`);
  add(`Program türü: ${LABELS.programMode[settings.programMode] || settings.programMode || '—'}`);
  add(`Program süresi: ${settings.durationMonths || version.durationMonths || '—'} ay`);
  add(`Başlangıç tarihi: ${formatCivilDate(version.programStartDate)}`);
  add(`Toplam antrenman: ${viewModel.summary.totalSessions}`);
  add(`Haftalık gün: ${settings.daysPerWeek || '—'}`);
  add(`Günlük hedef süre: ${settings.sessionDurationMinutes || '—'} dakika`);
  add(`Antrenman günleri: ${(settings.selectedWeekdays || []).map(day => LABELS.weekdays[day] || day).join(', ') || '—'}`);
  add(`Deneyim: ${LABELS.experienceLevel[settings.experienceLevel] || settings.experienceLevel || '—'}`);
  add(`Yoğunluk: ${LABELS.difficulty[settings.difficulty] || settings.difficulty || '—'}`);
  if (settings.boxingStance) meta('Boks duruşu', LABELS.boxingStance[settings.boxingStance] || settings.boxingStance);
  if (settings.boxingMaxMoves) meta('Maksimum kombinasyon hamlesi', settings.boxingMaxMoves);
  if (settings.preferredTrainingTime) meta('Tercih edilen saat', settings.preferredTrainingTime);
  if (settings.availableEquipment?.length) meta('Mevcut ekipman', settings.availableEquipment.map(item => LABELS.equipment[item] || item).join(', '));
  body.push(paragraph('TÜM ANTRENMAN GÜNLERİ', 'Heading1'));

  for (const month of months) {
    body.push(paragraph(`AY ${month.monthIndex}`, 'Heading1'));
    for (const week of month.weeks) {
      body.push(paragraph(`Hafta ${week.weekIndex}`, 'Heading2'));
      for (const day of week.days) {
        const weekday = LABELS.weekdays[day.weekday] || day.weekday || '';
        body.push(paragraph(`ANTRENMAN ${day.trainingOrdinal} — ${formatCivilDate(day.plannedDate)} ${weekday}`, 'Heading2'));
        meta('Antrenman türü', ROLE_LABELS[day.sessionRole] || day.sessionRole || '—');
        meta('Aşama / odak', `${PHASE_LABELS[day.phaseId] || day.phaseId || '—'} / ${FOCUS_LABELS[day.progressionFocus] || day.progressionFocus || '—'}`);
        meta('Planlanan süre', `${day.sessionDurationMinutes || settings.sessionDurationMinutes || '—'} dakika`);
        if (day.trainingCycleSnapshot) {
          const objective = TRAINING_OBJECTIVE_INSTRUCTIONS[day.trainingCycleSnapshot.objective];
          if (objective) meta('Antrenman hedefi', objective);
          if (day.trainingCycleSnapshot.effortCue) meta('Efor yönlendirmesi', day.trainingCycleSnapshot.effortCue);
        }
        const blocks = blocksByDay.get(day.id) || [];
        if (!blocks.length) throw new Error(`Antrenman ${day.trainingOrdinal} içeriği bulunamadı; dosya oluşturulmadı.`);
        body.push(paragraph('GÜNÜN ANTRENMAN İÇERİĞİ', 'Heading3'));
        blocks.forEach((block, index) => body.push(...blockParagraphs(block, index)));
        const totalSeconds = blocks.reduce((sum, block) => sum + (block.plannedSeconds || 0), 0);
        meta('Günlük blok toplamı', duration(totalSeconds));
      }
    }
  }

  const sectPr = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="850" w:bottom="900" w:left="850" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr>';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}${sectPr}</w:body></w:document>`;
}

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="20"/></w:rPr><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="34"/></w:rPr><w:pPr><w:spacing w:after="180"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:pPr><w:spacing w:after="220"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:pPr><w:keepNext/><w:spacing w:before="260" w:after="120"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="21"/></w:rPr><w:pPr><w:keepNext/><w:spacing w:before="140" w:after="60"/></w:pPr></w:style>
</w:styles>`;

function safeFileName(name) {
  const slug = String(name || 'boks-programi').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
  return `${slug || 'boks-programi'}.docx`;
}

export async function exportProgramDocx(program) {
  if (!program?.id || program.deletedAt) throw new Error('Bu program dışa aktarılamıyor.');
  const result = await loadProgramPreview(program.id);
  if (!result.valid) throw new Error('Programın kayıtlı içeriği doğrulanamadı. Güvenli dışa aktarma yapılmadı.');
  if (result.viewModel.program.id !== program.id) throw new Error('Program kimliği doğrulanamadı.');

  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', stylesXml],
    ['word/document.xml', buildDocumentXml(result.viewModel, result.blocksByDay)],
  ];
  const blob = new Blob([createZip(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeFileName(programTitle(result.viewModel.program));
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  return { fileName: anchor.download, trainingDays: result.viewModel.summary.totalSessions };
}
