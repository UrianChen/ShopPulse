// Plain-language views of evidence records: which dates were counted, which numbers were used and
// how a test was judged. Identifiers, hashes, field paths and the raw record stay in the drawer's
// "技术详情" section, so nothing is hidden, only moved out of the way.
import type { ReactNode } from 'react';
import { lastDay } from '../../lib/dates';
import { t, useLanguage } from '../../lib/i18n';
import type { Result } from '../dashboard/Dashboard';
import { decimal, formatMetric } from '../dashboard/format';
import type { Metric } from '../dashboard/format';
import { labels as metricLabels } from '../dashboard/metrics';
import { HistoryTable, StateBadge } from './Hypotheses';
import type { EvidenceRecord } from './EvidenceDrawer';
import { hypothesisReasons, hypothesisStates, metricNames, toolNames } from './labels';
import type { HistoryWindow, OnEvidence } from './types';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import forms from '../../components/forms.module.css';
import css from './reports.module.css';

type Value = { value: string | null; unit: string; quality?: string; signed?: boolean };
type Source = { evidence_id?: string; path?: string };
type Operand = {
  evidence_id: string;
  tool: string;
  path?: string;
  select?: { list: string; key: string; value: string } | null;
  value?: Value;
  rank?: number;
};

const PERIODS: Record<string, string> = { current: '本期', previous: '上期', total: '全店' };
const MEASURES: Record<string, string> = {
  change_rate: '变化率',
  delta: '变化额',
  delta_pp: '变化（百分点）',
};
const CALCULATIONS: Record<string, string> = {
  diff: '两个数相减（前者减后者）',
  ratio: '两个数相除（前者除以后者）',
  multiple: '前者是后者的几倍',
  share: '前者占后者的比例',
};

export function valueText(v: Value | null | undefined, result: Result | undefined) {
  if (!v || v.value === null) return '—';
  const estimated = v.quality === 'estimated' ? t('（估算）') : '';
  const sign = v.signed && Number(v.value) > 0 ? '+' : '';
  if (v.unit === 'pp') return t('{0}{1} 个百分点', sign, decimal(v.value)) + estimated;
  if (v.unit === 'multiple') return `${decimal(v.value)}×${estimated}`;
  const unit = v.unit;
  if (unit !== 'minor_currency' && unit !== 'count' && unit !== 'ratio') return v.value;
  if (unit === 'minor_currency' && !result) return v.value;
  const metric: Metric = { value: v.value, unit, quality: 'confirmed', unavailable_reason: null };
  const text = formatMetric(metric, result?.currency ?? '', result?.currency_exponent ?? 0);
  return sign + text + estimated;
}

/** "本期 净销售额", "TL-7649 支付订单累计退款": the parts of a field path a reader recognises. */
export function pathName(path?: string, prefix?: string) {
  const words = prefix ? [prefix] : [];
  for (const part of (path ?? '').split('.')) {
    const metric = metricLabels[part] ?? metricNames[part];
    if (PERIODS[part]) words.push(t(PERIODS[part]));
    else if (metric) words.push(t(metric));
    else if (MEASURES[part]) words.push(t(MEASURES[part]));
  }
  return words.join(' ') || t('数值');
}

function operandName(o: Operand) {
  return `${t(toolNames[o.tool] ?? o.tool)}：${pathName(o.path, o.select?.value)}`;
}

function percent(value: string | null) {
  // 0.5 reads as 50%, 0.125 as 12.5%.
  return value === null ? '' : `${Number((Number(value) * 100).toFixed(2))}%`;
}

/** The rule a test applies, as a sentence naming the numbers it compares. */
function criterion(op: string, names: string[], threshold: string | null, k: number | null) {
  const a = names[0] ?? t('该数值');
  const b = names[1] ?? t('全部');
  switch (op) {
    case 'gt':
      return t('{0} 大于 {1} 时成立', a, b);
    case 'lt':
      return t('{0} 小于 {1} 时成立', a, b);
    case 'abs_ge':
      return t('{0} 的变化幅度不低于 {1} 时成立', a, threshold);
    case 'abs_gt':
      return t('{0} 的变化幅度大于 {1} 时成立', a, threshold);
    case 'share_ge':
      return t('{0} 占 {1} 的比例不低于 {2} 时成立', a, b, percent(threshold));
    case 'rank_le':
      return t('{0} 排在前 {1} 名时成立', a, k);
    case 'same_sign':
      return t('{0} 与 {1} 变化方向相同时成立', a, b);
    default:
      return op;
  }
}

function SourceButton({ id, onEvidence }: { id?: string; onEvidence: OnEvidence }) {
  useLanguage();
  if (!id) return null;
  return (
    <button className={css.evidenceLink} onClick={() => onEvidence(id)}>
      {t('查看来源')}
    </button>
  );
}

function Derived({ record, result, onEvidence }: ViewProps) {
  const payload = record.payload as { op: string; a: Value; b: Value; result: Value };
  const args = (record.args ?? {}) as { a?: Source; b?: Source };
  return (
    <dl>
      <dt>{t('计算方式')}</dt>
      <dd>{t(CALCULATIONS[payload.op] ?? payload.op)}</dd>
      <dt>{t('用到的数字')}</dt>
      <dd>
        <ul className={css.evidenceValues}>
          {(['a', 'b'] as const).map(side => (
            <li key={side}>
              {pathName(args[side]?.path)}：<strong>{valueText(payload[side], result)}</strong>{' '}
              <SourceButton id={args[side]?.evidence_id} onEvidence={onEvidence} />
            </li>
          ))}
        </ul>
      </dd>
      <dt>{t('计算结果')}</dt>
      <dd>
        <strong>{valueText(payload.result, result)}</strong>
      </dd>
    </dl>
  );
}

function Verdict({ record, result, onEvidence }: ViewProps) {
  const p = record.payload as {
    statement: string | null;
    state: string;
    reason: string | null;
    op: string;
    threshold: string | null;
    k: number | null;
    operands: Operand[];
    derived: Value | null;
    test_evidence_id: string;
  };
  const names = p.operands.map(operandName);
  return (
    <>
      <p className={css.evidenceStatement}>
        <StateBadge state={p.state} /> {p.statement}
      </p>
      <dl>
        <dt>{t('判断方法')}</dt>
        <dd>{criterion(p.op, names, p.threshold, p.k)}</dd>
        {!!p.operands.length && (
          <>
            <dt>{t('用到的数字')}</dt>
            <dd>
              <ul className={css.evidenceValues}>
                {p.operands.map((o, i) => (
                  <li key={i}>
                    {names[i]}：
                    <strong>
                      {o.rank !== undefined ? t('第 {0} 名', o.rank) : valueText(o.value, result)}
                    </strong>{' '}
                    <SourceButton id={o.evidence_id} onEvidence={onEvidence} />
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}
        {p.derived && (
          <>
            <dt>{t('计算结果')}</dt>
            <dd>
              <strong>{valueText(p.derived, result)}</strong>
            </dd>
          </>
        )}
        <dt>{t('结论')}</dt>
        <dd>
          {t(hypothesisStates[p.state] ?? p.state)}
          {p.reason && `（${t(hypothesisReasons[p.reason] ?? p.reason)}）`}
        </dd>
      </dl>
      <button className={css.evidenceLink} onClick={() => onEvidence(p.test_evidence_id)}>
        {t('查看检验数据')}
      </button>
    </>
  );
}

function Recheck({ record }: ViewProps) {
  const items = (record.payload.items ?? []) as {
    id: string;
    statement: string | null;
    previous_state: string;
    state: string;
  }[];
  return (
    <ul className={cx(css.hypothesisList, 'hypothesis-list')}>
      {items.map(item => (
        <li key={item.id}>
          <StateBadge state={item.state} />
          <span>{item.statement ?? item.id}</span>
          <small>
            {t('上期结论')} {t(hypothesisStates[item.previous_state] ?? item.previous_state)}
          </small>
          <span />
        </li>
      ))}
    </ul>
  );
}

function History({ record, result }: ViewProps) {
  if (!result) return null;
  return <HistoryTable windows={record.payload.windows as HistoryWindow[]} result={result} />;
}

type Leaf = { label: string; value: Value };
const MAX_LEAVES = 24;

function isValue(node: unknown): node is Value {
  return !!node && typeof node === 'object' && 'value' in node && 'unit' in node;
}

/** Every number in a record that carries a unit, named after the parts of its path. */
function collect(node: unknown, path: string[], prefix: string[], out: Leaf[]) {
  if (isValue(node)) {
    out.push({ label: pathName(path.join('.'), prefix.join(' ')), value: node });
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => {
      const name = item && typeof item === 'object' ? (item.sku ?? item.start ?? item.date) : null;
      collect(item, path, [...prefix, typeof name === 'string' ? name : String(i + 1)], out);
    });
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) collect(value, [...path, key], prefix, out);
  }
}

function Numbers({ record, result }: ViewProps) {
  const leaves: Leaf[] = [];
  collect(record.payload, [], [], leaves);
  if (!leaves.length) return null;
  return (
    <>
      <ul className={css.evidenceValues}>
        {leaves.slice(0, MAX_LEAVES).map((leaf, i) => (
          <li key={i}>
            {leaf.label}：<strong>{valueText(leaf.value, result)}</strong>
          </li>
        ))}
      </ul>
      {leaves.length > MAX_LEAVES && (
        <p className={cx(ui.formHint, forms.formHint)}>
          {t('另有 {0} 个数字，见技术详情。', leaves.length - MAX_LEAVES)}
        </p>
      )}
    </>
  );
}

type ViewProps = { record: EvidenceRecord; result: Result | undefined; onEvidence: OnEvidence };
const VIEWS: Record<string, (props: ViewProps) => ReactNode> = {
  derive: Derived,
  test_hypothesis: Verdict,
  recheck_hypotheses: Recheck,
  get_history: History,
};

export function EvidenceView(props: ViewProps) {
  useLanguage();
  const View = VIEWS[props.record.tool] ?? Numbers;
  const scope = props.record.scope;
  return (
    <>
      <p className={cx(ui.formHint, forms.formHint)}>
        {t(toolNames[props.record.tool] ?? props.record.tool)}
        {scope?.start &&
          scope.end_exclusive &&
          ` · ${t('统计期间 {0} 至 {1}', scope.start, lastDay(scope.end_exclusive))}`}
        {scope?.compare_start &&
          scope.compare_end_exclusive &&
          ` · ${t('对比 {0} 至 {1}', scope.compare_start, lastDay(scope.compare_end_exclusive))}`}
      </p>
      <View {...props} />
    </>
  );
}
