import { formatMetric } from './format';
import type { Metric } from './format';
import type { Result } from './types';

export const labels: Record<string, string> = {
  net_sales: '净销售额',
  paid_orders: '支付订单量',
  aov: '净客单价',
  gross_profit: '商品毛利',
  gross_sales: '退款前商品实付',
  refund_amount: '支付订单累计退款',
  gross_margin: '商品毛利率',
  paid_units: '支付件数',
  gross_aov: '实付客单价',
  net_cogs: '净商品成本',
  refund_amount_rate: '累计退款金额占比',
  refunded_order_rate: '发生退款订单占比',
  cost_line_coverage: '成本明细覆盖率',
  cost_amount_coverage: '成本实付金额覆盖率',
};

/** One-line definitions shown on the metric cards. */
export const definitions: Record<string, string> = {
  net_sales: '顾客实付的商品金额减去累计退款，不含运费。',
  paid_orders: '统计期间内已支付的订单数。',
  aov: '净销售额除以支付订单量。',
  gross_profit: '净销售额减去商品成本；退货回库数量未知时为估算。',
  gross_sales: '顾客为商品实际支付的金额，未扣除退款。',
  refund_amount: '这些订单到目前为止累计发生的退款，算在原支付日期。',
  gross_margin: '商品毛利除以净销售额。',
  paid_units: '已支付订单中的商品件数。',
};

export function money(value: string | null, result: Result) {
  return formatMetric(
    {
      value,
      unit: 'minor_currency',
      quality: value === null ? 'unavailable' : 'confirmed',
      unavailable_reason: null,
    },
    result.currency,
    result.currency_exponent,
  );
}

export function metricText(metric: Metric, result: Result) {
  return formatMetric(metric, result.currency, result.currency_exponent);
}
