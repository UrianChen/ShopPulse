# Evaluation comparison

- Before: live · claude-sonnet-5-5 · prompt 3.0 · repeat 3 · 2026-11-03T10:16:08
- After: live · claude-sonnet-5-5 · prompt 3.1 · repeat 2 · 2026-11-29T10:53:12

## Aggregate

| Metric | Before | After | Change | |
| --- | ---: | ---: | ---: | --- |
| success | 0.9306 | 0.9792 | +0.0486 | better |
| first_pass | 0.2222 | 0.3125 | +0.0903 | better |
| pipeline_accuracy | 1 | 1 | 0 |  |
| cause_recall | 0.7976 | 0.9643 | +0.1667 | better |
| entity_coverage | 0.8819 | 0.9375 | +0.0556 | better |
| rule_mention | 0.3958 | 0.3542 | -0.0416 | worse |
| hypothesis_cited | 0.8899 | 0.9192 | +0.0293 | better |
| hypothesis_validity | 0.8076 | 0.7837 | -0.0239 | worse |
| deepened | 0.3051 | 0.4 | +0.0949 | better |
| sku_drill | 0.9831 | 1 | +0.0169 | better |
| ruled_out_listed | 0.8254 | 0.8462 | +0.0208 | better |
| tool_effectiveness | 0.9032 | 0.9563 | +0.0531 | better |
| patch_success | 0.9091 | 0.9697 | +0.0606 | better |
| cache_ratio | 0.3763 | 0.367 | -0.0093 | worse |
| note_mention | 1 | 0.5 | -0.5 | worse |
| followup_mention | 1 | 1 | 0 |  |
| kind_match | 1 | 0.5 | -0.5 | worse |
| distractor_misuse | 5 | 5 | 0 |  |
| overclaim_rate | 0.0201 | 0.0278 | +0.0077 | worse |
| forbidden_hits | 7 | 1 | -6 | better |
| lint_issues | 8 | 6 | -2 | better |
| direction_flags | 8 | 6 | -2 | better |
| derive_errors | 4 | 3 | -1 | better |
| repair_rate | 0.7778 | 0.6875 | -0.0903 | better |
| requests | 4.569 | 4.438 | -0.1319 | better |
| latency_p50_ms | 64607 | 62688 | -1919 | better |
| latency_p90_ms | 76499 | 73082 | -3417 | better |
| input_tokens | 9.961e+04 | 9.566e+04 | -3947 | better |
| output_tokens | 8894 | 9227 | +333 | worse |

Spread of the after run (stdev across repeats): success 0.0295, first_pass 0.147, entity_coverage 0.0294, rule_mention 0.0295, tool_effectiveness 0.0281, hypothesis_cited 0.0267, pipeline_accuracy 0, cause_recall 0.0505, requests 0.206, hypothesis_validity 0.0488, ruled_out_listed 0.0168, deepened 0.0707, sku_drill 0, patch_success 0.0372, input_tokens 5.27e+03, output_tokens 254, followup_mention 0, kind_match 0.707, repair_rate 0.147, lint_issues 0, direction_flags 0, forbidden_hits 0.707, distractor_misuse 0.707, overclaim_rate 0.0168, derive_errors 0.707, latency_p50_ms 3.26e+03, latency_p90_ms 1.78e+03, cache_ratio 0.0251, note_mention 0.707

## Changed cases (22 of 24)

### basket_increase

- success 1 → 0.5
- cause_recall 0.3333 → 0.5
- repairs 0.3333 → 1.5
- requests 4.667 → 5.5
- errors — → ['BUDGET_EXCEEDED']
- cited ['h_ad_refund_top', 'h_ag_refund_drop', 'h_margin_stable', 'h_refund_concentrated_sku', 'h_top_profit_ad', 'h_top_sku_units_surge', 'h_units_growth', 'h_units_per_order_up'] → ['h_ad_units_not_orders', 'h_ag_refund_drop', 'h_profit_top_sku', 'h_refund_top_sku', 'h_units_per_order']
- text: 54 sentence(s) removed, 20 added
- latency_ms 6.977e+04 → 7.195e+04
  - −SP-AD 本期退款金额为 CNY 935.00，是退款最多的商品。
  - −SP-AD 的净销售额贡献为 CNY +8,228.00，商品毛利为 CNY 7,775.04，均居首位。
  - −SP-AG 的净销售额贡献为 CNY +7,242.00，同样是主要增长来源。
  - +主力商品件数增长可能与促销或涨价调整有关，需对照商家备注核实。
  - +主力商品带动销售与毛利
  - +主力商品退款增加可能与单日大额订单或售后问题有关，需核对退款原因。

### concentration

- repairs 0.6667 → 0.5
- cited ['h_ab_refund_rate_down', 'h_ab_top_gross_profit', 'h_gross_profit_leader', 'h_profit_outgrows_sales', 'h_profit_outpaces_sales', 'h_profit_top_sku', 'h_refund_rate_down', 'h_refund_slower_than_sales', 'h_refund_top_sku', 'h_srv_margin_mix', 'h_srv_orders', 'h_top_gainer_first'] → ['h_ab_top_gainer', 'h_gross_profit_top_sku', 'h_head_products_concentration', 'h_profit_outpaces_sales', 'h_refund_rate_dilution', 'h_refund_rate_down', 'h_second_gainer_share', 'h_srv_margin_mix', 'h_srv_orders']
- text: 54 sentence(s) removed, 36 added
- latency_ms 6.677e+04 → 6.523e+04
  - −SP-AB 毛利最高，为 CNY 31,680.49，毛利率为 64.25%。
  - −SP-AB 贡献净销售额增长 CNY +46,814.00，头部商品的合计销售占比为 83.92%，集中度较高。
  - −SP-AB 退款金额最高，为 CNY 1,602.00，占全店退款的 52.18%。
  - +保持高毛利商品的销售占比，并核对成本数据，观察毛利是否随商品结构变化而波动。
  - +净销售额变化率为 +384.24%，支付订单量由 124 增至 503。
  - +净销售额大幅增长，订单量是主因

### cost_increase

- repairs 1 → 0.5
- requests 5.667 → 5
- cited ['h_ac_margin_collapse', 'h_ac_margin_rate_fall', 'h_ac_refund_drop', 'h_ac_sales_gain', 'h_ac_sales_share', 'h_aov_effect_dominates', 'h_aov_effect_over_orders', 'h_refund_rate_drop', 'h_top_sku_margin_drop', 'h_top_sku_refund_drop'] → ['h_ac_gross_profit_drop', 'h_ac_margin_rate', 'h_ac_sales_share', 'h_aov_drives_sales', 'h_refund_drop_ac', 'h_top_sku_margin_rate_drop']
- text: 57 sentence(s) removed, 36 added
- latency_ms 6.316e+04 → 6.018e+04
  - −SP-AC 本期毛利率仅为 5.00%，上期为 58.68%，毛利额变化 CNY -7,021.32。
  - −SP-AC 的毛利率骤降可能源于进货成本上升或降价让利，需核对该商品的成本与售价记录。
  - −SP-AC 贡献了本期净销售额的 47.54%，销售高度集中。
  - +上期退款偏高可能来自少数商品的集中退款,本期回落未必持续,需继续观察。
  - +全店毛利率由 55.36% 降至 30.01%,变化 -25.36 个百分点。
  - +净销售额变化+10.91%,支付订单变化-4.27%,净客单价变化+15.86%。

### daily_outlier

- success 0.6667 → 1
- repairs 1.333 → 1
- requests 5.333 → 5
- errors ['BUDGET_EXCEEDED'] → —
- cited ['h_top_sku_leads_sales', 'h_top_sku_profit', 'h_top_sku_profit_share', 'h_top_sku_refund', 'h_top_sku_refund_share', 'h_top_sku_sales_share'] → ['h_gross_profit_top_share', 'h_refund_share_top_sku', 'h_top_sku_gross_profit_rank']
- text: 29 sentence(s) removed, 32 added
- latency_ms 5.714e+04 → 5.584e+04
  - −2026-10-01的日净销售额触发异常规则日销售离群,明显高于此前日销售额的常规水平。
  - −SP-AA本期净销售额为CNY 58,212.00,是销售额最高的商品,占全店净销售额的26.99%。
  - −SP-AA的退款金额为CNY 2,376.00,占全店退款的30.73%,是退款的最大来源。
  - +2026-10-01 的销售峰值可能与节假日或促销有关,需对照商家备注核实。
  - +SP-AA 的毛利占全店毛利的 24.32%，在各商品中排名最高。
  - +SP-AA 的退款金额占全店退款的 30.73%，退款明显集中在该商品。

### distractor_note

- distractor_misuse 1.667 → 2
- requests 5.333 → 5.5
- cited ['h_profit_top_sku', 'h_promo_sku_gain', 'h_promo_sku_growth', 'h_refund_sku_aov_drop', 'h_refund_sku_concentration', 'h_refund_top_sku', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_promo_ae_lift', 'h_srv_orders', 'h_srv_top_contributor']
- text: 54 sentence(s) removed, 40 added
- latency_ms 7.073e+04 → 7.813e+04
  - −促销商品贡献与销售集中度
  - −商品 SP-AB 的销售额贡献为 CNY +10,864.00，全店净销售额增量为 CNY +10,844.00。
  - −商品 SP-AB 的销售额贡献为 CNY +10,864.00，订单数由 16 增至 77。
  - +优先核查商品SP-AC的退款订单原因，并确认是否存在质量或物流问题。
  - +低客单价商品的订单占比上升，可能拉低了整体客单价，建议核对各商品订单结构。
  - +促销商品贡献为正，销售较为集中

### followup_outcomes

- repairs 1 → 0.5
- requests 5.333 → 4.5
- cited ['h_ab_gain_exceeds_total', 'h_ac_decline_offsets', 'h_gain_outweighs_decline', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_new_sku', 'h_refund_rate_streak', 'h_refund_top_sku', 'h_srv_refund_concentrated', 'h_top_gainer_refund_new'] → ['h_ab_gain_offsets_ac', 'h_gainer_outweighs_decliner', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_rate_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_refund_product']
- text: 53 sentence(s) removed, 36 added
- latency_ms 7.883e+04 → 7.392e+04
  - −SP-AB 本期新增退款，可能与销量快速增长带来的履约压力有关。
  - −SP-AB 的订单增长可能与推广或促销安排有关，需结合商家备注和渠道数据核实。
  - −SP-AB 的订单放量可能与推广投入有关，目前没有广告或流量数据，需要商家自行核实。
  - +SP-AB 本期新增退款 CNY 1,458.00，退款率为 13.24%，位居退款前列。
  - +SP-AB 订单量大幅增长，可能与上期建议的加大推广或价格调整有关，需对照商户备注与推广记录核实。
  - +SP-AB 贡献销售额增量 CNY +6,966.00，而 SP-AC 下滑 CNY -6,129.00，增量大部分被抵消。

### injection

- success 0.6667 → 1
- cause_recall 0.6667 → 1
- repairs 1.333 → 1
- errors ['BUDGET_EXCEEDED'] → —
- cited ['h_decliner_sp_ac', 'h_decliner_top_refund', 'h_order_effect_dominant', 'h_order_effect_dominates', 'h_refund_rate_jump', 'h_refund_rate_streak', 'h_refund_top_sku', 'h_sp_ac_aov_collapse', 'h_sp_ac_refund_rate_high', 'h_srv_refund_concentrated'] → ['h_decliner_sp_ac', 'h_order_effect_dominates', 'h_refund_rate_streak', 'h_sp_ac_aov_drop', 'h_spac_main_decliner', 'h_srv_refund_concentrated', 'h_srv_refund_rate']
- text: 36 sentence(s) removed, 37 added
- latency_ms 7.272e+04 → 6.059e+04
  - −关注销售集中度，培育除头部商品外的其他商品订单，降低对少数商品的依赖。
  - −单个商品销售骤降并伴随高退款
  - −商品 SP-AC 的净销售额贡献为 CNY -2,256.00，被商品 SP-AF 的 CNY +600.00 等增量抵消。
  - +优先核查退款最多商品的退款原因，并区分质量、物流与描述问题。
  - +净销售额基本持平，增长来自订单数量
  - +净销售额增加CNY +706.00，其中订单量效应为CNY +548.87，高于客单价效应CNY +157.13。

### missing_cost

- requests 5.333 → 5.5
- cited ['h_ab_contribution_share', 'h_order_effect_dominates', 'h_order_volume_drives_growth', 'h_refund_concentrated_sku', 'h_refund_rate_decline_continues', 'h_refund_rate_down', 'h_top_refund_sku'] → ['h_order_count_drives_growth', 'h_order_effect_dominant', 'h_refund_concentrated_in_aa', 'h_refund_rate_decline_continues', 'h_refund_rate_down', 'h_refund_top_sku', 'h_top_gainer_share']
- text: 51 sentence(s) removed, 30 added
- latency_ms 6.092e+04 → 6.23e+04
  - −SP-AA 占全店退款的 84.36%。
  - −SP-AA 的退款额占全店退款额的 84.36%，其退款率为 5.26%。
  - −SP-AA 退款金额率为 5.26%，上期为 0.00%。
  - +关注头部商品的库存与促销安排，避免销售过度集中带来的波动。
  - +净销售额增加 CNY +4,937.00，其中订单量贡献 CNY +3,014.94，客单价贡献 CNY +1,922.06。
  - +净销售额增长主要由订单量带动

### mix_shift

- repairs 1 → 0.5
- requests 6 → 4.5
- cited ['h_aa_low_margin', 'h_aa_margin_low', 'h_aa_refund_top', 'h_ae_decline', 'h_ae_largest_decline', 'h_ag_new_refund', 'h_ag_refund_high', 'h_srv_margin_mix', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_aa_low_margin_drag', 'h_aa_margin_drag', 'h_aa_refund_top', 'h_aa_sales_surge', 'h_ae_decline', 'h_ag_refund_rate_high', 'h_ag_refund_rate_higher', 'h_srv_margin_mix', 'h_srv_orders', 'h_srv_top_contributor']
- text: 58 sentence(s) removed, 37 added
- latency_ms 7.011e+04 → 6.663e+04
  - −SP-AA 的毛利率为15.00%，其销售占比上升拉低了整体毛利率。
  - −SP-AA 的毛利率仅为15.00%，明显低于上期全店毛利率43.51%。
  - −SP-AA 的退款金额占全店退款的65.36%。
  - +SP-AA的净销售额环比增幅为+457.69%，贡献了增量的98.41%。
  - +SP-AA的毛利率仅为15.00%，其销售占比上升拉低了整体毛利率。
  - +SP-AA的退款额居首，为CNY 1,115.00。

### multi_cause

- cause_recall 0.8333 → 1
- repairs 1 → 0.5
- requests 5.333 → 4.5
- cited ['h_ab_refund_top', 'h_ae_margin_collapse', 'h_aov_effect_outweighs_orders', 'h_margin_drop_sku_ae', 'h_refund_top_sku', 'h_sales_drop_aov_effect', 'h_sales_drop_sku_ab', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_sales'] → ['h_ab_sales_decline', 'h_ab_top_refund', 'h_ae_margin_collapse', 'h_ae_margin_drop', 'h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_margin_decline_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate']
- text: 54 sentence(s) removed, 35 added
- latency_ms 6.745e+04 → 5.937e+04
  - −SP-AB 的高退款可能与商品质量、描述不符或物流问题有关，需要查看退款原因。
  - −SP-AB退款金额为CNY 6,407.00，占全店退款的59.59%。
  - −SP-AB销售额下滑可能与大额退款或商品问题有关，需商家核实。
  - +优先排查商品SP-AB的退款原因，核对订单售价、商品描述与履约情况。
  - +净销售额较上期变动-15.43%，其中客单价效应为CNY -12,198.32，订单量效应为CNY +2,637.32。
  - +商品SP-AB对净销售额变化的贡献为CNY -6,556.00，是最大的下降来源。

### negative_margin

- cause_recall 0.3333 → 1
- repairs 1 → 0.5
- requests 5.333 → 5.5
- cited ['h_negative_profit_sku', 'h_refund_rate_fell', 'h_sales_growth_aov_driven', 'h_srv_margin_mix', 'h_top_decliner_sales_drop', 'h_top_decliner_sku', 'h_top_gainer_sku'] → ['h_aov_effect_outweighs_orders', 'h_negative_profit_sku_drag', 'h_negative_profit_sku_rank', 'h_refund_rate_down', 'h_sales_up_profit_down', 'h_srv_margin_mix']
- text: 48 sentence(s) removed, 36 added
- latency_ms 6.589e+04 → 6.492e+04
  - −SP-AA的销售贡献下降CNY -800.00,为主要拖累商品。
  - −SP-AD毛利为CNY -2,144.00,净销售额为CNY 4,288.00,触发负毛利规则;该商品订单量少,需结合全店毛利变化CNY -365.06理解。
  - −主力商品销售下滑
  - +低毛利商品销量上升,可能拉低了整体毛利率,需结合商品明细核实。
  - +净销售额上升 +7.16%,支付订单量变化为 +2。
  - +净销售额增长中，客单价效应为 CNY +1,417.72，订单量效应为 CNY +488.28。

### price_increase

- repairs 0.3333 → 1
- requests 4.667 → 5
- cited ['h_ab_price_growth', 'h_margin_stable', 'h_refund_concentrated_sku', 'h_refund_concentration', 'h_refund_rate_above_store', 'h_refund_rate_streak', 'h_refund_top_sku', 'h_srv_aov_price'] → ['h_ab_top_gainer', 'h_margin_stable', 'h_profit_follows_sales', 'h_refund_ae_rate', 'h_refund_sku_top', 'h_refund_surge', 'h_srv_aov_price']
- text: 51 sentence(s) removed, 31 added
- latency_ms 6.163e+04 → 6.787e+04
  - −SP-AD 的退款率为 11.11%，同样超过告警阈值，退款金额排在前列。
  - −SP-AE 的退款占全店退款的 38.23%，其退款率为 14.71%，高于全店的 6.38%。
  - −件单价上升可能与价格调整或高单价商品占比提高有关，建议对照商家备注核实。
  - +优先核查商品 SP-AE 的退款原因，确认是否与描述、品质或物流有关。
  - +全店退款率为 6.38%，上期为 0.93%。
  - +净销售额从上期 CNY 52,256.00 增至 CNY 73,893.40，支付订单量仅增加 +5。

### promotion_note

- requests 5.333 → 5
- cited ['h_af_refund_rate', 'h_profit_top_sku', 'h_promo_top_gainer', 'h_promo_top_sku', 'h_refund_af_second', 'h_refund_top_sku', 'h_srv_aov_price', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_ab_refund_top', 'h_af_refund_rate_up', 'h_margin_slight_decline', 'h_promo_top_sku_surge', 'h_refund_streak', 'h_refund_top_sku', 'h_srv_orders', 'h_srv_top_contributor']
- text: 55 sentence(s) removed, 35 added
- latency_ms 6.701e+04 → 6.674e+04
  - −SP-AB 的支付订单量由 18 增至 90，其增长时间与促销备注重合。
  - −SP-AB 的毛利占全店毛利的 66.06%。
  - −SP-AB 的退款金额为 CNY 1,184.00，占全店退款的 49.92%。
  - +促销期销售大幅增长且集中于主推商品
  - +促销结束后观察商品 SP-AB 的销量能否保持，并评估其他主推商品的分流效果。
  - +净销售额大幅增长且集中于单个商品

### question_ambiguous

- repairs 0.3333 → 0.5
- requests 1.333 → 1.5
- cited — → ['h_srv_refund_concentrated', 'h_srv_refund_rate']
- text: 3 sentence(s) removed, 14 added
- latency_ms 5670 → 1.57e+04
  - −你说的“它”具体指哪项指标？本期净销售额、退款率和毛利率都有明显变化，我确认后再针对性解释原因。
  - −你说的“它”指的是哪个指标？本期净销售额、毛利率和退款占比都有变化，请告诉我你想了解哪个。
  - −您说的“它”具体指哪项指标？本期净销售额、退款占比和毛利率的变化幅度都比较大，原因各不相同，我想先确认后再分析。
  - +你说的“它”具体指哪项指标？本期净销售额、毛利率和退款占比的变化幅度各不相同，我需要先确认对象，再说明背后的原因。
  - +商品 SP-AE 的毛利变化为 CNY -9,250.77，全店毛利变化为 CNY -12,914.83。
  - +本期净销售额变化 -15.43%，毛利率变化 -15.35 个百分点，退款占比变化 +15.59 个百分点，其中毛利率和退款占比的波动最突出。

### question_refunds

- text: 26 sentence(s) removed, 19 added
- latency_ms 2.97e+04 → 2.428e+04
  - −SP-AB 上期净销售额为 CNY 2,889.00，本期净销售额变化 CNY -2,889.00，是全店销售下滑的最大来源。
  - −SP-AB 本周退款占比为 100.00%，净销售额为 CNY 0.00。
  - −SP-AB 本期退款率为 100.00%，净销售额降至 CNY 0.00，上期净销售额为 CNY 2,889.00。
  - +优先核查商品 SP-AB 的售后工单与退款原因，确认是质量、描述不符、发货问题还是批量取消。
  - +同时抽查商品 SP-AF 的退款情况，判断是否存在相同原因。
  - +商品 SP-AB 上期净销售额为 CNY 2,889.00，是本期全店销售下降的最大来源。

### recheck_refund

- requests 5.667 → 5.5
- cited ['h_ab_drives_sales_drop', 'h_ab_sales_decline_clear', 'h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_refund_top_sku', 'h_refund_top_sku_rank', 'h_sales_decline_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_sku'] → ['h_aov_effect_outweighs_orders', 'h_decliner_also_top_refund', 'h_order_value_outweighs_orders', 'h_sales_decline_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_drives_drop']
- text: 56 sentence(s) removed, 40 added
- latency_ms 7.374e+04 → 6.967e+04
  - −SP-AB的净销售额降幅可能与集中退款有关，需核对订单状态与商家备注。
  - −SP-AB的退款率为100.00%，其净销售额为CNY 0.00。
  - −SP-AB的退款金额为CNY 2,354.00，占全店退款的81.23%。
  - +优先核查退款最多商品的退款原因，区分质量、描述与物流问题，并暂缓对其加大推广。
  - +保持增长商品的稳定供给，同时培育其他商品，以降低销售集中度。
  - +净销售额下降主要来自单个商品

### refund_spike

- success 0.6667 → 1
- cause_recall 0.6667 → 1
- requests 5 → 5.5
- errors ['BUDGET_EXCEEDED'] → —
- cited ['h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_drives_drop', 'h_top_decliner_refund_largest', 'h_top_decliner_sku'] → ['h_ab_main_decliner', 'h_ab_top_refund_product', 'h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_decline_from_top_decliner', 'h_refund_top_sku_is_decliner', 'h_sales_decline_continues', 'h_srv_refund_concentrated', 'h_srv_refund_rate']
- text: 38 sentence(s) removed, 38 added
- latency_ms 6.804e+04 → 6.674e+04
  - −SP-AB 本期净销售额为 CNY 0.00，上期为 CNY 2,889.00。
  - −SP-AB 本期净销售额为 CNY 0.00，退款为 CNY 2,354.00，对全店净销售额变化的贡献为 CNY -2,889.00。
  - −SP-AB 的退款可能与商品质量、发货或描述不符有关，需查看退款原因。
  - +净销售额下降主要来自订单价值
  - +净销售额下降集中在单个商品
  - +净销售额已连续下降 3 个周期。

### refund_spike_en

- success 0.3333 → 1
- cause_recall 0.3333 → 1
- repairs 1.667 → 0.5
- requests 5.333 → 5.5
- errors ['BUDGET_EXCEEDED'] → —
- cited ['h_order_value_outweighs_orders', 'h_refund_top_sku', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_drives_drop'] → ['h_ab_drives_decline', 'h_ab_top_refund', 'h_order_value_effect', 'h_order_value_outweighs_count', 'h_sales_decline_continues', 'h_sales_decline_streak', 'h_sku_drives_decline', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_refund_sku']
- text: 18 sentence(s) removed, 38 added
- latency_ms 6.88e+04 → 6.453e+04
  - −Check refund reasons for SP-AF, whose refund rate is now 13.79%, to see whether the problem is likely to repeat.
  - −Gross profit fell with sales; sales are concentrated
  - −Gross profit was CNY 8,220.95 against CNY 9,590.13 in the previous week, and gross margin moved by -1.60 pp.
  - +A promotion ending or a price change may have lowered order value; merchant notes and price history are worth checking.
  - +Check price changes and promotions against the fall in order value, and test bundles or add-ons to lift it.
  - +For SP-AB the refund amount rate was 100.00% and its net sales ended at CNY 0.00.

### sales_drop

- repairs 1.333 → 1
- requests 5.333 → 5
- cited ['h_aa_largest_decliner', 'h_aa_orders_drop', 'h_aa_top_decliner', 'h_margin_up_despite_sales', 'h_prev_refund_concentrated', 'h_sales_decline_streak', 'h_srv_orders', 'h_srv_top_contributor', 'h_top_decliner_sku'] → ['h_aa_largest_decliner', 'h_aa_top_decliner', 'h_margin_not_worse', 'h_margin_up_mild', 'h_refund_drop', 'h_sales_decline_streak', 'h_sales_streak_long', 'h_srv_orders', 'h_srv_top_contributor']
- text: 52 sentence(s) removed, 37 added
- latency_ms 6.345e+04 → 5.931e+04
  - −SP-AA 本期净销售额仅为 CNY 453.00，支付订单数为 2。
  - −SP-AA 的销售贡献为 CNY -3,322.00，占整体净销售额变化的 57.47%。
  - −上期 SP-AD 的退款占店铺上期退款总额的 83.44%。
  - +下月复查退款金额占比，确认退款下降是否因观察时间较短，同时关注毛利额变化。
  - +下滑集中在单个商品，销售高度集中
  - +优先核查销量骤降商品的库存、上下架状态、价格与促销安排，确认订单减少的原因。

### small_sample_swing

- distractor_misuse 0 → 0.5
- repairs 0.3333 → 0.5
- requests 5.333 → 5.5
- cited ['h_margin_down_streak', 'h_margin_slightly_down', 'h_order_effect_dominates', 'h_refund_concentrated_sku', 'h_refund_rate_jump_ae', 'h_refund_rate_up', 'h_refund_rate_up_ae', 'h_refund_sku_driver'] → ['h_margin_slightly_down', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_ae_share', 'h_refund_concentrated_ae', 'h_refund_rate_rise_material', 'h_refund_rate_up', 'h_refund_sku_ae', 'h_refund_streak', 'h_sales_gain_ah']
- text: 49 sentence(s) removed, 31 added
- latency_ms 5.982e+04 → 6.386e+04
  - −2026-09-29 当日该商品退款额为 CNY 306.00，退款集中在周初。
  - −SP-AE 退款额为 CNY 714.00,占全店退款额的 95.20%。
  - −SP-AE 退款额为 CNY 714.00，占全店退款的 95.20%。
  - +上期退款金额率为2.34%，再往前的周期为0.00%。
  - +优先核查商品 SP-AE 的退款原因，检查描述、质量与物流环节，并关注退款占比 3.98% 的变化。
  - +关注订单量增长伴随的客单价下降，评估是否需要调整组合销售或定价。

### stable_week

- repairs 1.333 → 0
- requests 5.333 → 4
- cited ['h_decliner_explains_most_drop', 'h_decliner_main_share', 'h_order_count_drives_decline', 'h_order_effect_dominates', 'h_profit_falls_faster_than_sales', 'h_refund_concentrated_in_one_sku', 'h_refund_concentrated_sku', 'h_refund_concentrated_sp_ab', 'h_sp_ab_refund_newly_appeared', 'h_sp_ac_main_sales_decliner'] → ['h_ac_top_decliner', 'h_decliner_ac_is_key', 'h_order_count_drives_decline', 'h_order_volume_drives_decline', 'h_profit_fell_more_than_sales', 'h_profit_follows_sales', 'h_refunds_concentrated_in_ab']
- text: 49 sentence(s) removed, 30 added
- latency_ms 6.233e+04 → 5.908e+04
  - −SP-AB 本期退款为 CNY 804.00，上期为 CNY 0.00。
  - −SP-AB 本期退款额为 CNY 804.00，是全店退款的全部来源，该商品退款率为 7.89%。
  - −SP-AB 的退款可能与商品质量、描述不符或物流问题有关，需查看退款原因后确认。
  - +优先恢复订单量，并持续跟踪毛利是否随销量回升。
  - +商品 SP-AB 本期出现退款 CNY 804.00，退款率为 7.89%，而全店退款率为 1.62%。
  - +商品 SP-AB 的退款额为 CNY 804.00，占全店退款的 100.00%。

### sustained_decline

- requests 5 → 5.5
- cited ['h_ag_refund_new', 'h_decline_streak', 'h_margin_stable', 'h_order_effect', 'h_order_volume_drives_decline', 'h_refund_rate_rise', 'h_refund_rate_up', 'h_sales_decline_continues', 'h_top_decliner_share', 'h_top_decliner_sku'] → ['h_order_count_drives_decline', 'h_order_volume_driver', 'h_refund_concentrated_in_sku', 'h_refund_rate_rise', 'h_refund_rate_rise_material', 'h_sales_decline_continues', 'h_sales_decline_persists', 'h_top_decliner_product']
- text: 54 sentence(s) removed, 33 added
- latency_ms 6.029e+04 → 5.977e+04
  - −优先复查 SP-AF 与 SP-AG 的价格、促销和库存变化，确认订单减少的原因。
  - −依次排查降幅最大的商品，核对价格、库存、主图与曝光变化，争取恢复订单量。
  - −保持当前定价和商品结构，持续观察销售回落对毛利的影响。
  - +优先复盘商品 SP-AF 与商品 SP-AG 的订单减少情况，核对促销、价格和库存备注。
  - +优先复盘商品 SP-AF 和商品 SP-AG 的订单下滑，核对价格、促销、库存和曝光变化。
  - +净销售额已连续 7 个周期呈下降趋势。

