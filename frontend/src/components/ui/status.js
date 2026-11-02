// Durum çiplerinin renk tonları (Portfolio ve admin tasarımlarındaki chip stilleri)
export const STATUS_TONES = {
  accent: {
    chip: 'border-brand-accent/40 bg-brand-accent/10 text-brand-accent',
    dot: 'bg-brand-accent shadow-[0_0_8px_#00f0ff]',
  },
  progress: {
    chip: 'border-tertiary-container/60 bg-tertiary-container/10 text-tertiary-container',
    dot: 'bg-tertiary-container animate-pulse',
  },
  muted: {
    chip: 'border-outline-variant bg-surface-container text-secondary',
    dot: 'bg-outline',
  },
  faint: {
    chip: 'border-outline-variant bg-surface-container-high text-outline',
    dot: 'bg-outline-variant',
  },
  error: {
    chip: 'border-error/60 bg-error-container/20 text-error',
    dot: 'bg-error',
  },
};

// Backend proje durumları: planned | in-progress | completed | archived
export const PROJECT_STATUS_TONE = {
  completed: 'accent',
  'in-progress': 'progress',
  planned: 'muted',
  archived: 'faint',
};

export const PROJECT_STATUS_LABEL_EN = {
  planned: 'Planned',
  'in-progress': 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

export const PROJECT_STATUS_LABEL_TR = {
  planned: 'Planlanıyor',
  'in-progress': 'Devam Ediyor',
  completed: 'Tamamlandı',
  archived: 'Arşivlendi',
};
