import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { ErrorNotice } from '../../components/ErrorNotice';
import { api } from '../../lib/api';
import { t, useLanguage } from '../../lib/i18n';
import { keys } from '../../lib/queries';
import type { Result } from '../dashboard/Dashboard';
import { EvidenceView } from './EvidenceViews';
import type { OnEvidence } from './types';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import forms from '../../components/forms.module.css';
import css from './reports.module.css';

export type EvidenceRecord = {
  evidence_id: string;
  tool: string;
  args?: Record<string, unknown>;
  payload: Record<string, unknown>;
  result_hash?: string;
  scope?: {
    start?: string;
    end_exclusive?: string;
    compare_start?: string | null;
    compare_end_exclusive?: string | null;
  };
};

/** Modal drawer for where one number came from; opening another record replaces the content. */
export function EvidenceDrawer({
  reportId,
  evidenceId,
  result,
  onEvidence,
  onClose,
}: {
  reportId: string;
  evidenceId: string;
  result: Result | undefined;
  onEvidence: OnEvidence;
  onClose: () => void;
}) {
  useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const evidence = useQuery({
    queryKey: keys.reportEvidence(reportId, evidenceId),
    queryFn: () => api<EvidenceRecord>(`/reports/${reportId}/evidence/${evidenceId}`),
  });
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    // Clicking the backdrop closes the drawer; Escape and the close button are the
    // keyboard paths, so this pointer shortcut is attached outside JSX.
    const backdrop = (event: MouseEvent) => {
      if (event.target === element) onClose();
    };
    element.addEventListener('click', backdrop);
    return () => element.removeEventListener('click', backdrop);
  }, [onClose]);
  const record = evidence.data;
  return (
    <dialog
      ref={dialog}
      className={css.evidenceOverlay}
      aria-label={t('数字来源')}
      onCancel={onClose}
    >
      <section className={css.evidenceDrawer}>
        <div className={cx(css.panelTitle, ui.panelTitle)}>
          <div>
            <h2>{t('数字来源')}</h2>
            <p>{t('报告里的数字都由系统按下面的数据算出，可逐项核对。')}</p>
          </div>
          <button className={css.iconButton} aria-label={t('关闭')} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <ErrorNotice error={evidence.error} />
        {evidence.isPending ? (
          <p>{t('读取中…')}</p>
        ) : (
          record && (
            <>
              <EvidenceView record={record} result={result} onEvidence={onEvidence} />
              <details className={css.evidenceTechnical}>
                <summary>{t('技术详情')}</summary>
                <p className={cx(ui.formHint, forms.formHint)}>
                  {t('编号')} {record.evidence_id} · {record.tool}
                  {record.result_hash && ` · SHA-256 ${record.result_hash.slice(0, 12)}`}
                </p>
                <pre>{JSON.stringify(record, null, 2)}</pre>
              </details>
            </>
          )
        )}
      </section>
    </dialog>
  );
}
