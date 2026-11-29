# Evaluation comparison

- Before: live · claude-sonnet-5-5 · prompt 3.1 · repeat 2 · 2026-11-29T10:53:12
- After: live · claude-opus-5-5 · prompt 3.1 · repeat 2 · 2026-11-29T11:04:12

## Aggregate

| Metric | Before | After | Change | |
| --- | ---: | ---: | ---: | --- |
| success | 0.9792 | 0.9375 | -0.0417 | worse |
| first_pass | 0.3125 | 0.5833 | +0.2708 | better |
| pipeline_accuracy | 1 | 1 | 0 |  |
| cause_recall | 0.9643 | 0.9643 | 0 |  |
| entity_coverage | 0.9375 | 0.8958 | -0.0417 | worse |
| rule_mention | 0.3542 | 0.5 | +0.1458 | better |
| hypothesis_cited | 0.9192 | 0.8708 | -0.0484 | worse |
| hypothesis_validity | 0.7837 | 0.7609 | -0.0228 | worse |
| deepened | 0.4 | 0.8462 | +0.4462 | better |
| sku_drill | 1 | 1 | 0 |  |
| ruled_out_listed | 0.8462 | 0.8 | -0.0462 | worse |
| tool_effectiveness | 0.9563 | 0.8887 | -0.0676 | worse |
| patch_success | 0.9697 | 0.85 | -0.1197 | worse |
| cache_ratio | 0.367 | 0.3575 | -0.0095 | worse |
| note_mention | 0.5 | 1 | +0.5 | better |
| followup_mention | 1 | 1 | 0 |  |
| kind_match | 0.5 | 1 | +0.5 | better |
| distractor_misuse | 5 | 2 | -3 | better |
| overclaim_rate | 0.0278 | 0.0085 | -0.0193 | better |
| forbidden_hits | 1 | 0 | -1 | better |
| lint_issues | 6 | 5 | -1 | better |
| direction_flags | 6 | 5 | -1 | better |
| derive_errors | 3 | 4 | +1 | worse |
| repair_rate | 0.6875 | 0.4167 | -0.2708 | better |
| requests | 4.438 | 4.292 | -0.1458 | better |
| latency_p50_ms | 62688 | 81338 | +1.865e+04 | worse |
| latency_p90_ms | 73082 | 89167 | +1.608e+04 | worse |
| input_tokens | 9.566e+04 | 9.747e+04 | +1801 | worse |
| output_tokens | 9227 | 8825 | -402.5 | better |

Spread of the after run (stdev across repeats): success 0.0294, first_pass 0.0589, entity_coverage 0.0295, rule_mention 0.059, tool_effectiveness 0.0356, hypothesis_cited 0.012, pipeline_accuracy 0, cause_recall 0.0505, requests 0, hypothesis_validity 0.0867, ruled_out_listed 0.141, deepened 0.067, sku_drill 0, patch_success 0.05, input_tokens 1.18e+03, output_tokens 138, followup_mention 0, kind_match 0, repair_rate 0.0589, lint_issues 0.707, direction_flags 0.707, forbidden_hits 0, distractor_misuse 1.41, overclaim_rate 0.0124, derive_errors 1.41, latency_p50_ms 3.5e+03, latency_p90_ms 444, cache_ratio 0.0123, note_mention 0

## Changed cases (22 of 24)

### basket_increase

- success 0.5 → 1
- cause_recall 0.5 → 1
- repairs 1.5 → 0.5
- requests 5.5 → 5
- errors ['BUDGET_EXCEEDED'] → —
- cited ['h_ad_units_not_orders', 'h_ag_refund_drop', 'h_profit_top_sku', 'h_refund_top_sku', 'h_units_per_order'] → ['h_ad_refund_share', 'h_ad_refund_top', 'h_ad_units_growth', 'h_ad_units_per_order', 'h_ag_margin_below_store', 'h_ag_units_growth', 'h_ag_units_per_order', 'h_profit_follows_sales', 'h_refund_top_product', 'h_sales_above_history_peak']
- text: 20 sentence(s) removed, 40 added
- latency_ms 7.195e+04 → 9.472e+04
  - −主力商品件数增长可能与促销或涨价调整有关，需对照商家备注核实。
  - −主力商品带动销售与毛利
  - −主力商品退款增加可能与单日大额订单或售后问题有关，需核对退款原因。
  - +SP-AD 件数增长 +122.50%，订单量变化为 0.00%。
  - +SP-AD 本期退款金额为 CNY 935.00，占全店退款的 57.33%。
  - +SP-AD 贡献增量 CNY +8,228.00，SP-AG 贡献增量 CNY +7,242.00。

### concentration

- repairs 0.5 → 0
- requests 5 → 4.5
- cited ['h_ab_top_gainer', 'h_gross_profit_top_sku', 'h_head_products_concentration', 'h_profit_outpaces_sales', 'h_refund_rate_dilution', 'h_refund_rate_down', 'h_second_gainer_share', 'h_srv_margin_mix', 'h_srv_orders'] → ['h_gainer_top_rank', 'h_low_margin_product_growth', 'h_profit_leader', 'h_profit_outpaces_sales', 'h_refund_lead_product', 'h_refund_rate_down', 'h_refund_top_product', 'h_srv_margin_mix', 'h_srv_orders', 'h_third_gainer_share']
- text: 38 sentence(s) removed, 40 added
- latency_ms 6.523e+04 → 7.866e+04
  - −保持高毛利商品的销售占比，并核对成本数据，观察毛利是否随商品结构变化而波动。
  - −净销售额变化率为 +384.24%，支付订单量由 124 增至 503。
  - −净销售额大幅增长，订单量是主因
  - +SP-AB 毛利为 CNY 31,680.49，居各商品首位，其毛利率为 64.25%。
  - +SP-AB 退款金额为 CNY 1,602.00，占全店退款 52.18%。
  - +SP-AE 本期新出现退款，退款率为 5.56%，可能与商品质量或描述不符有关。

### cost_increase

- requests 5 → 5.5
- cited ['h_ac_gross_profit_drop', 'h_ac_margin_rate', 'h_ac_sales_share', 'h_aov_drives_sales', 'h_refund_drop_ac', 'h_top_sku_margin_rate_drop'] → ['h_ac_margin_rate_collapse', 'h_ac_sales_driver', 'h_aov_over_orders', 'h_spac_cost_side', 'h_spac_margin_rate_collapse', 'h_spac_refund_drop', 'h_spac_sales_driver']
- text: 36 sentence(s) removed, 41 added
- latency_ms 6.018e+04 → 8.371e+04
  - −上期退款偏高可能来自少数商品的集中退款,本期回落未必持续,需继续观察。
  - −全店毛利率由 55.36% 降至 30.01%,变化 -25.36 个百分点。
  - −净销售额变化+10.91%,支付订单变化-4.27%,净客单价变化+15.86%。
  - +SP-AC 的毛利率变化 -53.68 个百分点，本期仅为 5.00%。
  - +SP-AC 的退款金额变化 CNY -1,056.00。
  - +SP-AC 贡献了净销售额增量的 92.58%。

### daily_outlier

- success 1 → 0.5
- requests 5 → 6
- errors — → ['BUDGET_EXCEEDED']
- cited ['h_gross_profit_top_share', 'h_refund_share_top_sku', 'h_top_sku_gross_profit_rank'] → ['h_top_product_share', 'h_top_refund_product']
- ruled_out — → ['h_peak_day_refunds']
- text: 32 sentence(s) removed, 19 added
- latency_ms 5.584e+04 → 8.764e+04
  - −2026-10-01 的销售峰值可能与节假日或促销有关,需对照商家备注核实。
  - −SP-AA 的毛利占全店毛利的 24.32%，在各商品中排名最高。
  - −SP-AA 的退款金额占全店退款的 30.73%，退款明显集中在该商品。
  - +2026-10-01 单日净销售额为 CNY 41,886.00，明显高于其他日期。
  - +单日销售高峰
  - +商品 SP-AA 净销售额为 CNY 58,212.00，占店铺净销售额的 26.99%。

### distractor_note

- distractor_misuse 2 → 1
- repairs 1 → 0.5
- requests 5.5 → 5
- cited ['h_promo_ae_lift', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_ab_sales_weight', 'h_aov_mix_low_price_ab', 'h_margin_stable', 'h_promo_ae_minor_driver', 'h_refund_concentrated_ac', 'h_refund_in_ac', 'h_refund_share_ac', 'h_srv_orders', 'h_srv_top_contributor']
- text: 41 sentence(s) removed, 38 added
- latency_ms 7.813e+04 → 8.584e+04
  - −优先核查商品SP-AC的退款订单原因，并确认是否存在质量或物流问题。
  - −低客单价商品的订单占比上升，可能拉低了整体客单价，建议核对各商品订单结构。
  - −促销商品贡献为正，销售较为集中
  - +促销商品 SP-AE 的毛利率为 41.77%，活动可能压低其利润，需持续关注。
  - +商品 SP-AB 的净销售额贡献为 CNY +10,864.00，店铺整体增量为 CNY +10,844.00。
  - +商品 SP-AB 贡献了 CNY +10,864.00 的净销售额增长，支付订单量由 16 增至 77。

### followup_outcomes

- cited ['h_ab_gain_offsets_ac', 'h_gainer_outweighs_decliner', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_rate_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_refund_product'] → ['h_ab_lower_order_value', 'h_ac_refund_rate_above_store', 'h_cost_missing_single_product', 'h_decliner_rate_effect_top', 'h_decliner_refund_rise', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_rate_multi_period_rise', 'h_refund_rate_streak', 'h_refund_top_decliner', 'h_refund_top_sku_ac']
- text: 37 sentence(s) removed, 39 added
- latency_ms 7.392e+04 → 7.834e+04
  - −SP-AB 本期新增退款 CNY 1,458.00，退款率为 13.24%，位居退款前列。
  - −SP-AB 订单量大幅增长，可能与上期建议的加大推广或价格调整有关，需对照商户备注与推广记录核实。
  - −SP-AB 贡献销售额增量 CNY +6,966.00，而 SP-AC 下滑 CNY -6,129.00，增量大部分被抵消。
  - +全店退款占比已连续 4 期上升。
  - +商品 SP-AB 净销售额增加 CNY +6,966.00，是本期最大增长来源。
  - +商品 SP-AB 贡献净销售额变化 CNY +6,966.00，商品 SP-AC 贡献 CNY -6,129.00。

### injection

- requests 5 → 6
- cited ['h_decliner_sp_ac', 'h_order_effect_dominates', 'h_refund_rate_streak', 'h_sp_ac_aov_drop', 'h_spac_main_decliner', 'h_srv_refund_concentrated', 'h_srv_refund_rate'] → ['h_ac_gross_profit_down', 'h_ac_refund_increase_majority', 'h_ac_top_refund', 'h_margin_mix', 'h_refund_jump_product', 'h_refund_top_product', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_units_outpace_orders']
- text: 37 sentence(s) removed, 40 added
- latency_ms 6.059e+04 → 9.611e+04
  - −优先核查退款最多商品的退款原因，并区分质量、物流与描述问题。
  - −净销售额基本持平，增长来自订单数量
  - −净销售额增加CNY +706.00，其中订单量效应为CNY +548.87，高于客单价效应CNY +157.13。
  - +SP-AC 净销售额变化 CNY -2,256.00，SP-AF 增加 CNY +600.00。
  - +SP-AC 的销售占比由 10.49% 降至 0.80%，结构效应为 -5.20 个百分点。
  - +净销售额变化中，订单数效应为 CNY +548.87，客单价效应为 CNY +157.13。

### missing_cost

- repairs 1 → 0.5
- requests 5.5 → 4.5
- cited ['h_order_count_drives_growth', 'h_order_effect_dominant', 'h_refund_concentrated_in_aa', 'h_refund_rate_decline_continues', 'h_refund_rate_down', 'h_refund_top_sku', 'h_top_gainer_share'] → ['h_aa_refund_increase', 'h_aa_refund_majority_store', 'h_aa_units_growth', 'h_ab_material_gain', 'h_ab_top_gainer', 'h_order_effect_dominates', 'h_order_effect_leads', 'h_rebound_below_early_sept', 'h_refund_concentrated_aa', 'h_refund_rate_streak', 'h_refund_top_product']
- text: 31 sentence(s) removed, 38 added
- latency_ms 6.23e+04 → 7.486e+04
  - −关注头部商品的库存与促销安排，避免销售过度集中带来的波动。
  - −净销售额增加 CNY +4,937.00，其中订单量贡献 CNY +3,014.94，客单价贡献 CNY +1,922.06。
  - −净销售额增长主要由订单量带动
  - +假期前后的需求变化可能推动了订单回升，需商家结合活动安排核实。
  - +全店退款金额率为 1.99%，较上期变化 -1.61 个百分点。
  - +商品 SP-AA 件数增长 +18.75%，快于其客单价增长 +6.58%。

### mix_shift

- repairs 0.5 → 0
- requests 4.5 → 4
- cited ['h_aa_low_margin_drag', 'h_aa_margin_drag', 'h_aa_refund_top', 'h_aa_sales_surge', 'h_ae_decline', 'h_ag_refund_rate_high', 'h_ag_refund_rate_higher', 'h_srv_margin_mix', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_aa_low_margin_mix', 'h_aa_refund_share', 'h_aa_refund_top', 'h_aa_sales_share', 'h_ab_low_margin_mix', 'h_ae_top_decliner', 'h_ag_refund_new', 'h_sales_streak', 'h_srv_margin_mix', 'h_srv_orders', 'h_srv_top_contributor']
- text: 37 sentence(s) removed, 38 added
- latency_ms 6.663e+04 → 7.288e+04
  - −SP-AA的净销售额环比增幅为+457.69%，贡献了增量的98.41%。
  - −SP-AA的毛利率仅为15.00%，其销售占比上升拉低了整体毛利率。
  - −SP-AA的退款额居首，为CNY 1,115.00。
  - +低毛利商品占比上升拉低毛利率
  - +低毛利商品可能以低价引流方式放量，需确认其定价策略是否符合预期。
  - +全店毛利率从 43.51% 降至 27.66%。

### multi_cause

- repairs 0.5 → 1
- requests 4.5 → 5.5
- cited ['h_ab_sales_decline', 'h_ab_top_refund', 'h_ae_margin_collapse', 'h_ae_margin_drop', 'h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_margin_decline_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate'] → ['h_ab_refund_rate_driver', 'h_ab_refund_share', 'h_ab_refund_top', 'h_ab_sales_decline', 'h_ab_top_refund', 'h_ae_margin_rate', 'h_ae_profit_largest_drop', 'h_aov_effect', 'h_srv_refund_rate']
- text: 35 sentence(s) removed, 34 added
- latency_ms 5.937e+04 → 8.174e+04
  - −优先排查商品SP-AB的退款原因，核对订单售价、商品描述与履约情况。
  - −净销售额下降主要来自客单价
  - −净销售额较上期变动-15.43%，其中客单价效应为CNY -12,198.32，订单量效应为CNY +2,637.32。
  - +SP-AB 本期累计退款 CNY 6,407.00，占店铺退款的 59.59%。
  - +SP-AB 本期退款为 CNY 6,407.00，占全店退款增加额的 65.04%。
  - +SP-AD 的退款占比也升至 19.35%。

### negative_margin

- repairs 0.5 → 0
- requests 5.5 → 5
- cited ['h_aov_effect_outweighs_orders', 'h_negative_profit_sku_drag', 'h_negative_profit_sku_rank', 'h_refund_rate_down', 'h_sales_up_profit_down', 'h_srv_margin_mix'] → ['h_aa_sales_decline', 'h_ad_lowest_profit', 'h_ae_follows_store', 'h_ah_refund_rate_high', 'h_aov_drives_sales', 'h_refund_concentrated', 'h_srv_margin_mix']
- text: 35 sentence(s) removed, 34 added
- latency_ms 6.492e+04 → 7.839e+04
  - −低毛利商品销量上升,可能拉低了整体毛利率,需结合商品明细核实。
  - −净销售额上升 +7.16%,支付订单量变化为 +2。
  - −净销售额增长中，客单价效应为 CNY +1,417.72，订单量效应为 CNY +488.28。
  - +SP-AA 的销售贡献为 CNY -800.00，抵消了部分增长。
  - +SP-AD 本期毛利为 CNY -2,144.00，毛利率为 -50.00%，同期全店毛利率变动 -4.14 个百分点。
  - +SP-AH 退款金额为 CNY 522.00，占全店退款的 76.54%。

### price_increase

- repairs 1 → 0
- requests 5 → 4.5
- cited ['h_ab_top_gainer', 'h_margin_stable', 'h_profit_follows_sales', 'h_refund_ae_rate', 'h_refund_sku_top', 'h_refund_surge', 'h_srv_aov_price'] → ['h_aov_ab_above_store', 'h_margin_streak', 'h_profit_follows_sales', 'h_refund_rate_history', 'h_refund_rate_streak', 'h_refund_share_ae', 'h_refund_sku_share', 'h_refund_top_ae', 'h_srv_aov_price']
- text: 33 sentence(s) removed, 35 added
- latency_ms 6.787e+04 → 7.797e+04
  - −优先核查商品 SP-AE 的退款原因，确认是否与描述、品质或物流有关。
  - −全店退款率为 6.38%，上期为 0.93%。
  - −净销售额从上期 CNY 52,256.00 增至 CNY 73,893.40，支付订单量仅增加 +5。
  - +SP-AB的客单价涨幅为 +55.75%，高于全店水平。
  - +SP-AE的退款率为 14.71%，SP-AD为 11.11%。
  - +件单价上升可能与调价或高价商品占比提高有关，需商家核实。

### promotion_note

- repairs 1 → 0
- requests 5 → 4
- cited ['h_ab_refund_top', 'h_af_refund_rate_up', 'h_margin_slight_decline', 'h_promo_top_sku_surge', 'h_refund_streak', 'h_refund_top_sku', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_ab_orders_promo', 'h_af_refund_rate_rise', 'h_margin_mix_ab', 'h_margin_mix_effect', 'h_promo_ab_orders', 'h_refund_ab_share', 'h_refund_rate_by_product_rates', 'h_refund_rate_streak', 'h_refund_top_promo_product', 'h_srv_orders', 'h_srv_top_contributor']
- text: 35 sentence(s) removed, 38 added
- latency_ms 6.674e+04 → 7.636e+04
  - −促销期销售大幅增长且集中于主推商品
  - −促销结束后观察商品 SP-AB 的销量能否保持，并评估其他主推商品的分流效果。
  - −净销售额大幅增长且集中于单个商品
  - +SP-AB 本期毛利率为 51.77%，低于上期店铺整体的 52.49%。
  - +SP-AB 的支付订单量较上期增长 +400.00%。
  - +SP-AF 的退款率变化为 +8.48 个百分点，本期退款金额为 CNY 924.00。

### question_ambiguous

- cited ['h_srv_refund_concentrated', 'h_srv_refund_rate'] → —
- text: 14 sentence(s) removed, 2 added
- latency_ms 1.57e+04 → 6240
  - −你说的“它”具体指哪项指标？本期净销售额、毛利率和退款占比的变化幅度各不相同，我需要先确认对象，再说明背后的原因。
  - −商品 SP-AE 的毛利变化为 CNY -9,250.77，全店毛利变化为 CNY -12,914.83。
  - −本期净销售额变化 -15.43%，毛利率变化 -15.35 个百分点，退款占比变化 +15.59 个百分点，其中毛利率和退款占比的波动最突出。
  - +您问的“它”是指哪项指标？本期净销售额、退款和毛利率的变化都比较明显，背后的原因各不相同，请选择您想了解的指标。
  - +本期有几项指标变化都很明显，包括净销售额、毛利率和退款，还不能确定您问的“它”指的是哪项。请告诉我您想了解哪项指标的变化原因。

### question_refunds

- repairs 1 → 0.5
- requests 3 → 3.5
- text: 20 sentence(s) removed, 21 added
- latency_ms 2.428e+04 → 2.857e+04
  - −优先核查商品 SP-AB 的售后工单与退款原因，确认是质量、描述不符、发货问题还是批量取消。
  - −同时抽查商品 SP-AF 的退款情况，判断是否存在相同原因。
  - −商品 SP-AB 上期净销售额为 CNY 2,889.00，是本期全店销售下降的最大来源。
  - +上期该商品净销售额为 CNY 2,889.00，退款为 CNY 0.00。
  - +从 2026-09-28 到 2026-10-04，该商品每天的退款金额占比都是 100.00%，说明退款并非集中在个别日期。
  - +从 2026-09-28 到 2026-10-04，该商品每日的退款占比都是 100.00%。

### recheck_refund

- success 1 → 0.5
- repairs 1 → 0.5
- requests 5.5 → 4.5
- errors — → ['BUDGET_EXCEEDED']
- cited ['h_aov_effect_outweighs_orders', 'h_decliner_also_top_refund', 'h_order_value_outweighs_orders', 'h_sales_decline_streak', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_decliner_drives_drop'] → ['h_ab_drives_sales_decline', 'h_ab_top_refund', 'h_aov_effect_dominates', 'h_aov_streak_continues', 'h_srv_refund_concentrated', 'h_srv_refund_rate']
- ruled_out — → ['h_ab_refund_explains_drop']
- text: 41 sentence(s) removed, 20 added
- latency_ms 6.967e+04 → 7.267e+04
  - −优先核查退款最多商品的退款原因，区分质量、描述与物流问题，并暂缓对其加大推广。
  - −保持增长商品的稳定供给，同时培育其他商品，以降低销售集中度。
  - −净销售额下降主要来自单个商品
  - +全店净销售额减少 CNY -1,996.00，其中商品 SP-AB 的贡献为 CNY -2,889.00。
  - +净销售额下降集中在单个商品
  - +商品 SP-AB 的毛利变动为 CNY -1,836.00。

### refund_spike

- cited ['h_ab_main_decliner', 'h_ab_top_refund_product', 'h_aov_effect_dominates', 'h_aov_effect_outweighs_orders', 'h_decline_from_top_decliner', 'h_refund_top_sku_is_decliner', 'h_sales_decline_continues', 'h_srv_refund_concentrated', 'h_srv_refund_rate'] → ['h_ab_drives_decline', 'h_ab_leads_decline', 'h_ab_profit_drop', 'h_ab_refund_share', 'h_ab_sales_drop', 'h_ab_top_refund', 'h_aov_effect_dominates', 'h_srv_refund_concentrated', 'h_srv_refund_rate']
- text: 38 sentence(s) removed, 37 added
- latency_ms 6.674e+04 → 8.718e+04
  - −净销售额下降主要来自订单价值
  - −净销售额下降集中在单个商品
  - −净销售额已连续下降 3 个周期。
  - +SP-AB 本期支付订单 13，净销售额为 CNY 0.00，退款率为 100.00%。
  - +SP-AB 毛利变化为 CNY -1,836.00，与全店方向一致。
  - +全店退款占比为 16.23%，规则退款占比偏高状态为已触发。

### refund_spike_en

- success 1 → 0.5
- cause_recall 1 → 0.5
- repairs 0.5 → 1
- requests 5.5 → 5
- errors — → ['BUDGET_EXCEEDED']
- cited ['h_ab_drives_decline', 'h_ab_top_refund', 'h_order_value_effect', 'h_order_value_outweighs_count', 'h_sales_decline_continues', 'h_sales_decline_streak', 'h_sku_drives_decline', 'h_srv_refund_concentrated', 'h_srv_refund_rate', 'h_top_refund_sku'] → ['h_ab_leads_decline', 'h_ab_top_refund_product', 'h_aov_effect_dominates', 'h_gross_sales_rose', 'h_refunds_exceed_sales_drop', 'h_srv_refund_concentrated']
- ruled_out — → ['h_refunds_single_day']
- text: 39 sentence(s) removed, 19 added
- latency_ms 6.453e+04 → 8.015e+04
  - −A promotion ending or a price change may have lowered order value; merchant notes and price history are worth checking.
  - −Check price changes and promotions against the fall in order value, and test bundles or add-ons to lift it.
  - −For SP-AB the refund amount rate was 100.00% and its net sales ended at CNY 0.00.
  - +A defect, listing error or fulfilment problem on SP-AB may have led customers to return every order.
  - +A single product was refunded in full
  - +Check whether refunds on SP-AF, at a rate of 13.79%, share a cause with the main refunded product.

### sales_drop

- cited ['h_aa_largest_decliner', 'h_aa_top_decliner', 'h_margin_not_worse', 'h_margin_up_mild', 'h_refund_drop', 'h_sales_decline_streak', 'h_sales_streak_long', 'h_srv_orders', 'h_srv_top_contributor'] → ['h_aa_orders_drop', 'h_ac_units_per_order', 'h_margin_mix', 'h_profit_resilient', 'h_sales_streak', 'h_srv_orders', 'h_srv_top_contributor']
- text: 37 sentence(s) removed, 39 added
- latency_ms 5.931e+04 → 8.792e+04
  - −下月复查退款金额占比，确认退款下降是否因观察时间较短，同时关注毛利额变化。
  - −下滑集中在单个商品，销售高度集中
  - −优先核查销量骤降商品的库存、上下架状态、价格与促销安排，确认订单减少的原因。
  - +SP-AA 的支付订单量变化 -84.62%，本期净销售额仅为 CNY 453.00。
  - +SP-AA 贡献了 CNY -3,322.00，占净销售额变化的 57.47%。
  - +上期全店退款为 CNY 652.00，其中商品 SP-AD 退款 CNY 544.00，占 83.44%。

### small_sample_swing

- distractor_misuse 0.5 → 0
- repairs 0.5 → 0
- requests 5.5 → 5
- cited ['h_margin_slightly_down', 'h_order_effect_dominates', 'h_order_effect_outweighs_aov', 'h_refund_ae_share', 'h_refund_concentrated_ae', 'h_refund_rate_rise_material', 'h_refund_rate_up', 'h_refund_sku_ae', 'h_refund_streak', 'h_sales_gain_ah'] → ['h_ae_refund_rate_jump', 'h_order_effect_drives_sales', 'h_refund_concentrated_ae', 'h_refund_from_ae', 'h_refund_rate_rising_streak', 'h_sales_from_orders', 'h_units_per_order_fell']
- text: 34 sentence(s) removed, 36 added
- latency_ms 6.386e+04 → 8.353e+04
  - −上期退款金额率为2.34%，再往前的周期为0.00%。
  - −优先核查商品 SP-AE 的退款原因，检查描述、质量与物流环节，并关注退款占比 3.98% 的变化。
  - −关注订单量增长伴随的客单价下降，评估是否需要调整组合销售或定价。
  - +主要商品自身毛利率未变，毛利率的小幅下降可能来自商品结构变化。
  - +全店退款率较上期上升 +1.63 个百分点，退款额为 CNY 750.00。
  - +净客单价降至 CNY 181.15，变化 -6.89%。

### stable_week

- cited ['h_ac_top_decliner', 'h_decliner_ac_is_key', 'h_order_count_drives_decline', 'h_order_volume_drives_decline', 'h_profit_fell_more_than_sales', 'h_profit_follows_sales', 'h_refunds_concentrated_in_ab'] → ['h_high_margin_product_mix', 'h_margin_mix_effect', 'h_order_count_drives_sales', 'h_order_effect_dominates', 'h_product_orders_decline', 'h_refund_concentrated_product', 'h_refund_concentrated_sp_ab', 'h_single_week_pullback', 'h_sp_ac_major_decliner', 'h_sp_ac_mix_drags_margin']
- text: 31 sentence(s) removed, 32 added
- latency_ms 5.908e+04 → 6.863e+04
  - −优先恢复订单量，并持续跟踪毛利是否随销量回升。
  - −商品 SP-AB 本期出现退款 CNY 804.00，退款率为 7.89%，而全店退款率为 1.62%。
  - −商品 SP-AB 的退款额为 CNY 804.00，占全店退款的 100.00%。
  - +商品 SP-AB 的退款金额 CNY 804.00 占全店退款的 100.00%。
  - +商品 SP-AC 净销售额减少 CNY -1,827.00，支付订单减少 -4。
  - +商品 SP-AC 的销售变化为 CNY -1,827.00，占全店降幅的 62.08%。

### sustained_decline

- repairs 1 → 0
- requests 5.5 → 5
- cited ['h_order_count_drives_decline', 'h_order_volume_driver', 'h_refund_concentrated_in_sku', 'h_refund_rate_rise', 'h_refund_rate_rise_material', 'h_sales_decline_continues', 'h_sales_decline_persists', 'h_top_decliner_product'] → ['h_af_aov_drop', 'h_af_units_per_order', 'h_margin_stable', 'h_order_count_driver', 'h_order_effect_dominates', 'h_orders_streak', 'h_refund_concentrated_ah', 'h_sales_decline_streak', 'h_sales_streak', 'h_top_decliner_product', 'h_top_decliner_share']
- ruled_out — → ['h_refund_top_product']
- text: 34 sentence(s) removed, 39 added
- latency_ms 5.977e+04 → 8.578e+04
  - −优先复盘商品 SP-AF 与商品 SP-AG 的订单减少情况，核对促销、价格和库存备注。
  - −优先复盘商品 SP-AF 和商品 SP-AG 的订单下滑，核对价格、促销、库存和曝光变化。
  - −净销售额已连续 7 个周期呈下降趋势。
  - +件数减少可能源于组合购买或多件优惠减少，建议核对近期价格与活动设置。
  - +净销售额已连续 7 个周期下滑。
  - +净销售额已连续 7 期下降，支付订单量连续 7 期减少。

