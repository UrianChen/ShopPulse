// Translations of sanitized, application-owned validation messages.
export const serverEnglish: Record<string, string> = {
  '请先登录。': 'Please sign in.',
  '用户名或密码错误。': 'Incorrect username or password.',
  '登录失败次数过多，请 15 分钟后再试。': 'Too many failed sign-ins. Try again in 15 minutes.',
  '只有管理员可以执行此操作。': 'Only administrators can do this.',
  '当前密码不正确。': 'The current password is incorrect.',
  '用户名已存在。': 'This username is already taken.',
  '用户名需为 2–32 个字符，只能包含字母、数字、点、下划线和横线。':
    'Usernames are 2–32 characters: letters, digits, dots, underscores and hyphens.',
  '密码长度需为 8–128 个字符。': 'Passwords must be 8–128 characters.',
  '密码不能以空格开头或结尾，也不能包含控制字符。':
    'Passwords cannot start or end with a space or contain control characters.',
  '不能停用自己或修改自己的角色。': 'You cannot disable yourself or change your own role.',
  '至少需要保留一个启用的管理员。': 'At least one enabled administrator is required.',
  '用户不存在。': 'User not found.',
  '认证失败，请检查 API Key 与服务权限。':
    'Authentication failed. Check the API key and service permissions.',
  '模型或接口不存在，请检查模型名称和 API 根地址。':
    'Model or endpoint not found. Check the model name and base URL.',
  '服务限流或额度不足，请稍后重试并检查服务余额。':
    'Rate or quota limit reached. Check your balance and retry later.',
  '服务不支持此请求参数或能力。': 'The service does not support this parameter or capability.',
  '模型服务暂不可用。': 'The model service is temporarily unavailable.',
  '模型服务拒绝了请求。': 'The model service rejected the request.',
  '服务响应未通过格式校验。': 'The service response failed format validation.',
  '模型输出达到长度上限被截断，请稍后重试。':
    'The model output hit its length limit and was cut off. Try again later.',
  '请填写 API 根地址，不含凭证、查询参数或 chat/completions。':
    'Enter a base URL without credentials, query parameters or chat/completions.',
  '目标地址被出站策略阻止；本地服务需由部署者配置精确来源白名单。':
    'Address blocked by network policy. Allow the exact origin in deployment settings for local services.',
  '服务返回重定向，请使用最终 API 根地址。':
    'The service redirected the request. Use its final base URL.',
  '无法解析模型服务域名。': 'Cannot resolve the model service domain.',
  '服务的 HTTPS 证书校验失败。': 'HTTPS certificate validation failed.',
  '无法连接模型服务。': 'Cannot connect to the model service.',
  '模型请求超时。': 'The model request timed out.',
  '连接测试已达到时间或请求次数上限。': 'Connection test reached its time or request limit.',
  '模型响应超过大小限制。': 'The model response exceeds the size limit.',
  '后端无法解密凭证，请检查主密钥。': 'Cannot decrypt credentials. Check the server master key.',
  '连接测试失败。': 'Connection test failed.',
  '验证通过。': 'Validation passed.',
  '服务暂时无法连接，请检查服务状态后重试。':
    'Cannot reach the service. Check its status and retry.',
  '请求未能完成，请稍后重试。': 'Request failed. Please try again.',
  '服务返回了无法识别的响应。': 'The service returned an unrecognized response.',
  'CSV 文件类型与扩展名不符。': 'CSV content does not match its extension.',
  'CSV 编码、分隔符或单元格长度不正确，请调整解析选项。':
    'Check the CSV encoding, delimiter and cell lengths.',
  'SKU 搜索最多 128 字符。': 'SKU searches support up to 128 characters.',
  'XLSX 文件签名或压缩结构无效。': 'Invalid XLSX signature or archive structure.',
  'XLSX 解压资源超过限制，请拆分文件。':
    'XLSX decompression exceeds resource limits. Split the file.',
  '上传请求超过大小限制。': 'Upload exceeds the size limit.',
  '不支持包含宏或外部链接的工作簿，请转换为普通值文件。':
    'Macros and external links are not supported. Export a values-only workbook.',
  '业务资源已删除。': 'This resource has been deleted.',
  '仅支持 CSV 和不含宏的 XLSX。': 'Only CSV and macro-free XLSX are supported.',
  '任务已取消或租约失效。': 'Task cancelled or its lease expired.',
  '任务已终止，可重试或修改导入配置。': 'Task stopped. Retry or update the import settings.',
  '任务已终止，可重试或重新上传。': 'Task stopped. Retry or upload again.',
  '作业不存在。': 'Task not found.',
  '关联数据已变化，请重新预览。': 'Related data changed. Generate a new preview.',
  '凭证主密钥版本不可用。': 'Credential master key version unavailable.',
  '凭证无法解密，请检查主密钥版本。': 'Cannot decrypt credentials. Check the master key version.',
  '分页参数无效。': 'Invalid pagination parameters.',
  '单位成本为零，请确认不是缺失值。': 'Unit cost is zero. Confirm this is not a missing value.',
  '单位成本必须非负、最多 6 位小数且不超过 NUMERIC(20,6)。':
    'Unit cost must be nonnegative, with up to 6 decimals, within NUMERIC(20,6).',
  '原文件已清理，请重新上传。': 'Source file removed. Upload it again.',
  '同 SKU 成本生效区间重叠。': 'Cost effective periods overlap for the same SKU.',
  '同订单支付时间或支付状态冲突。': 'Conflicting payment times or statuses within an order.',
  '同订单明细编号对应冲突内容，请修复或排除此行。':
    'Conflicting content for the same order line ID. Fix or exclude the row.',
  '回库数量未知，后续成本不回转并标为估算。':
    'Restocking is unknown. Costs will not be reversed and are marked as estimates.',
  '处理失败，请检查文件与配置后重试。':
    'Processing failed. Check the file and settings, then retry.',
  '处理进程多次中断，任务已终止，请重新上传或保存配置后重试。':
    'Processing repeatedly stopped. Upload again or save settings to retry.',
  '导入已变化，请使用当前配置重新提交。': 'Import changed. Submit again with the current settings.',
  '导入版本已变化或已发布，请刷新；需要变更时新建导入。':
    'Import changed or was published. Refresh, or create a new import to make changes.',
  '导出已删除，请使用新的请求键重新生成。': 'Export deleted. Generate a new export.',
  '导出已过期或删除，请重新生成。': 'Export expired or deleted. Generate it again.',
  '导出文件已清理，请重新生成。': 'Export file removed. Generate it again.',
  '导出未完成或已过期，请重新生成。': 'Export is incomplete or expired. Generate it again.',
  '工作簿包含隐藏行/工作表或合并单元格，请核实导入范围。':
    'Workbook contains hidden rows, sheets or merged cells. Review the import range.',
  '工作簿被加密或单个条目过大。': 'Workbook is encrypted or contains an oversized entry.',
  '已回库数量必须是 0 到购买数量之间的整数。':
    'Restocked quantity must be an integer from zero to the purchased quantity.',
  '已有新的指标任务。': 'A newer metric task exists.',
  '币种与导入口径不一致，不允许混币种导入。':
    'Currency differs from import settings. Mixed currencies are not supported.',
  '当前任务不可重试或已达重试上限，请重新创建业务任务。':
    'Task cannot be retried or has reached its limit. Create a new task.',
  '当前修订正在校验，请等待完成。': 'This revision is being validated. Please wait.',
  '必须明确确认完整提取的时间范围。': 'Confirm the complete time range covered by the source.',
  '总金额超过前端安全整数范围，请拆分数据。':
    'Total amount exceeds the safe integer range. Split the dataset.',
  '成本生效起点必须早于终点。': 'Cost start must be earlier than its end.',
  '报告尚未完成。': 'Report is not ready yet.',
  '报告已删除。': 'Report deleted.',
  '报告或追问正在执行，结束后再修改配置。':
    'A report or follow-up is running. Wait before changing settings.',
  '指标尚未完成，请等待计算或重试。': 'Metrics are not ready. Wait or retry.',
  '指标计算失败，请检查已发布版本和筛选范围。':
    'Metric calculation failed. Check the dataset and filters.',
  '排除行号不在当前工作表中，请重新确认。':
    'An excluded row is outside the current sheet. Review row numbers.',
  '推导实付金额为负或超出安全范围。': 'Derived payment is negative or outside the safe range.',
  '支付时间不在已确认的半开覆盖区间内，或晚于截止时间。':
    'Payment time is outside confirmed coverage or after the cutoff.',
  '数字无效。': 'Invalid number.',
  '数字超出可安全处理的范围。': 'Number exceeds the supported range.',
  '数据列数超过标题列数，请检查分隔符或标题行。':
    'More data columns than headers. Check the delimiter and header row.',
  '数据库暂不可用。': 'Database temporarily unavailable.',
  '数据库迁移尚未就绪。': 'Database migration is not ready.',
  '文件 MIME 类型与扩展名不一致。': 'File MIME type does not match its extension.',
  '文件不是有效的 XLSX 工作簿。': 'Not a valid XLSX workbook.',
  '文件为空或文件签名与类型不符。': 'File is empty or its signature does not match its type.',
  '文件超过上传限制，请拆分。': 'File exceeds the upload limit. Split it first.',
  '无法解析此文件，请检查文件类型、工作表、格式及资源限制。':
    'Cannot parse this file. Check its type, sheet, format and resource limits.',
  '无法读取凭证主密钥。': 'Cannot read the credential master key.',
  '时间无法解析，请使用 YYYY-MM-DD 或完整 ISO 时间。':
    'Invalid time. Use YYYY-MM-DD or a complete ISO timestamp.',
  '映射字段包含公式，请转为值后重新上传。':
    'Mapped fields contain formulas. Convert them to values and upload again.',
  '最多支持 50 个工作表。': 'Up to 50 sheets are supported.',
  '服务异常，请稍后重试。': 'Service error. Please try again later.',
  '未匹配唯一且同币种的有效成本；不按零成本计算。':
    'No unique valid cost in the same currency. Missing costs are not treated as zero.',
  未映射商品: 'Unmapped product',
  '本地时间不存在或存在夏令时歧义，请在源数据中明确 UTC 偏移。':
    'Local time is invalid or ambiguous due to daylight saving. Include an explicit UTC offset.',
  '标识符以 Excel 数字存储且超过 15 位，请回源导出文本。':
    'Identifier exceeds 15 digits in an Excel numeric cell. Export it as text.',
  '标识符来自数字单元格，请确认前导零与原始精度。':
    'Identifier came from a numeric cell. Verify leading zeros and precision.',
  '标题行不能为空或包含重复列名，请选择正确标题行。':
    'Headers are empty or duplicated. Select the correct header row.',
  '标题行不能包含公式。': 'Headers cannot contain formulas.',
  '样例不存在。': 'Sample not found.',
  '模型配置或测试任务已变化。': 'Model configuration or test task changed.',
  '此模型已被历史报告引用，不能删除；可编辑配置或清除密钥。':
    'Historical reports reference this model. Edit it or remove its key instead of deleting it.',
  '此请求关联的数据已删除，请创建新请求。':
    'Data for this request was deleted. Create a new request.',
  '没有可发布的数据行。': 'No rows available to publish.',
  '清理范围已变化，请重新预览。': 'Cleanup scope changed. Generate a new preview.',
  '疑似汇总行，请确认并排除，不能作为订单导入。':
    'Possible total row. Review and exclude it from orders.',
  '相同幂等键不能用于不同请求。': 'This request key was already used with different data.',
  '确认规则或排除行号不属于当前校验结果。':
    'Decisions do not match the current validation results.',
  '累计退款超过商品实付。': 'Cumulative refunds exceed the product payment.',
  '缺少 SKU，仅可用于销售汇总，无法匹配商品成本。':
    'Missing SKU. Available for sales totals, but costs cannot be matched.',
  '覆盖开始须早于结束，截止时间不得早于覆盖结束。':
    'Coverage start must precede its end, and the cutoff must be at or after the end.',
  '解析超时，已终止隔离进程，请拆分文件后重试。': 'Parsing timed out. Split the file and retry.',
  '解析进程失败或达到资源限制，请拆分文件后重试。':
    'Parsing failed or hit a resource limit. Split the file and retry.',
  '订单分摊权重必须非负且合计大于零。':
    'Allocation weights must be nonnegative with a positive sum.',
  '订单总额/运费在明细行不一致或运费超过实付。':
    'Order totals or shipping differ between lines, or shipping exceeds payment.',
  '订单状态未配置映射。': 'Order status has no mapping.',
  '订单累计退款在各行不一致。': 'Cumulative order refunds differ between lines.',
  '订单退款按明细实付分摊，商品级退款与毛利标记为估算。':
    'Refunds are allocated by line payment. Product refunds and profit are estimates.',
  '记录行数超过限制；文件未截断，请拆分后重试。':
    'Row limit exceeded. The file was not truncated; split it and retry.',
  '设置已变化，请刷新后重试。': 'Settings changed. Refresh and retry.',
  '证据不存在于此报告。': 'Evidence not found in this report.',
  '请先校验当前配置。': 'Validate the current configuration first.',
  '请先解决阻断问题、确认警告并校验当前修订。':
    'Resolve blocking issues, accept warnings and validate this revision.',
  '请求字段不符合要求，请检查输入。': 'Invalid request fields. Review your inputs.',
  '请求来源不受信任，请从应用页面访问。':
    'Untrusted request origin. Open the configured application address.',
  '请求的资源或方法不可用。': 'Resource or method unavailable.',
  '请确认币种、金额、支付状态、退款与成本口径。':
    'Confirm currency, amounts, payment status, refunds and cost definitions.',
  '请等待全部任务完成或取消后再执行清理/删除。':
    'Wait for all tasks to finish or cancel them before cleanup or deletion.',
  '请等待当前追问完成。': 'Wait for the current follow-up to finish.',
  '请等待文件预览任务完成。': 'Wait for the file preview to finish.',
  '购买数量必须为有效正整数。': 'Quantity must be a positive integer.',
  '资源不存在。': 'Resource not found.',
  '超过 100 列、单元格 4096 字符限制或含有二进制内容。':
    'File exceeds 100 columns or 4,096 characters per cell, or contains binary content.',
  '轮换验证失败。': 'Key rotation validation failed.',
  '连接测试正在执行，结束后再修改或删除。':
    'Connection test running. Wait before editing or deleting.',
  '追问已删除或有其他追问正在执行。': 'Follow-up deleted, or another follow-up is running.',
  '退款未知：保留销售实付，但净销售额与净毛利不可用。':
    'Refunds are unknown. Gross sales remain available; net sales and profit do not.',
  '选定的工作表不存在。': 'Selected sheet not found.',
  '选定的表格没有可读取的数据行。': 'Selected sheet has no readable data rows.',
  '配置已变化，请刷新后重试。': 'Configuration changed. Refresh and retry.',
  '金额/数量格式不明确，不接受货币符号、千分位或科学计数。':
    'Invalid numeric format. Currency symbols, thousands separators and scientific notation are not supported.',
  '金额须非负且符合币种精度，不能自动舍入或溢出。':
    'Amount must be nonnegative and match currency precision, without rounding or overflow.',
  '（未映射列已隐藏）': '(Unmapped columns hidden)',
};
