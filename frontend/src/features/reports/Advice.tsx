import { t, useLanguage } from '../../lib/i18n';
import { metricNames } from './labels';
import type { Finding, OnEvidence, Recommendation, Sentence } from './types';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import css from './reports.module.css';

/** "数字来源" for one record, "数字来源 1 2 3" for several: one label, short numbered links. */
export function EvidenceLinks({ ids, onEvidence }: { ids: string[]; onEvidence: OnEvidence }) {
  useLanguage();
  if (!ids.length) return null;
  if (ids.length === 1)
    return (
      <button className={css.evidenceLink} onClick={() => onEvidence(ids[0])}>
        {t('数字来源')}
      </button>
    );
  return (
    <span className={css.evidenceLinks}>
      {t('数字来源')}
      {ids.map((id, n) => (
        <button
          className={css.evidenceLink}
          key={id}
          aria-label={t('数字来源 {0}', n + 1)}
          onClick={() => onEvidence(id)}
        >
          {n + 1}
        </button>
      ))}
    </span>
  );
}

/** Server-rendered sentences, each with links to the evidence its values came from. */
export function Sentences({ values, onEvidence }: { values: Sentence[]; onEvidence: OnEvidence }) {
  useLanguage();
  return (
    <div className={css.reportSentences}>
      {values.map((s, i) => (
        <p key={i}>
          {s.text} <EvidenceLinks ids={s.evidence_refs} onEvidence={onEvidence} />
        </p>
      ))}
    </div>
  );
}

export function Advice({
  findings,
  recommendations,
  onEvidence,
}: {
  findings: Finding[];
  recommendations: Recommendation[];
  onEvidence: OnEvidence;
}) {
  useLanguage();
  return (
    <>
      {findings.map(f => (
        <div className={css.reportFinding} key={f.id}>
          <h3>{f.title}</h3>
          <Sentences values={[f.observation, ...(f.supporting ?? [])]} onEvidence={onEvidence} />
          {f.supported_hypotheses?.map(h => (
            <p className={cx(css.hypothesis, css.hypothesisSupported)} key={h.id}>
              <b>{t('数据支持的假设')}</b>
              {h.text ?? h.id}{' '}
              <button className={css.evidenceLink} onClick={() => onEvidence(h.evidence_id)}>
                {t('查看依据')}
              </button>
            </p>
          ))}
          {f.hypotheses.map((h, i) => (
            <p className={css.hypothesis} key={i}>
              <b>{t('待验证假设')}</b>
              {h}
            </p>
          ))}
        </div>
      ))}
      <div className={css.reportAdvice}>
        {recommendations.map((r, i) => (
          <div key={i}>
            <span className={cx(css.subtleBadge, ui.subtleBadge)}>
              {{ high: t('优先核查'), medium: t('建议跟进'), low: t('持续观察') }[r.priority]}
            </span>
            <p>{r.action}</p>
            <small>
              {t('预计工作量：')}
              {{ small: t('小'), medium: t('中'), large: t('大') }[r.effort]} {t('· 验证指标：')}
              {t(metricNames[r.verification_metric] ?? r.verification_metric)} {t('· 建议复查：')}
              {r.suggested_review_window === 'next_month' ? t('下月') : t('下周')}
            </small>
            <EvidenceLinks
              ids={[
                ...new Set(
                  r.evidence_refs ??
                    findings
                      .filter(f => r.rationale_finding_ids?.includes(f.id))
                      .flatMap(f => f.evidence_refs),
                ),
              ]}
              onEvidence={onEvidence}
            />
          </div>
        ))}
      </div>
    </>
  );
}
