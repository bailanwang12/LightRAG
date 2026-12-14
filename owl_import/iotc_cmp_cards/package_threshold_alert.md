# 数据表：套餐达量提醒日志表(package_threshold_alert)

- 物理表名：package_threshold_alert
- 中文名：套餐达量提醒日志表；英文名：Package Threshold Alert
- 所属系统：物联网连接管理平台
- 用途：Log record of a package usage-threshold alert (套餐达量提醒日志). Each instance represents one threshold notification event for a subscriber package, capturing the subscriber identity, billing period, package/usage/threshold classification, alert time, and push delivery outcome.
- 源系统表注释：套餐达量提醒日志表
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| alerted_time | 提醒时间 | alerted time | dateTime |  | Timestamp at which the threshold alert was raised (提醒时间). |
| bill_month | 账期 | bill month | string |  | Billing period of the alert (账期), typically formatted as YYYYMM. |
| iccid | ICCID | iccid | string |  | ICCID of the SIM card associated with the alerted package. |
| id | 主键ID | id；package threshold alert id | integer | 主键 | Primary key identifier of the threshold alert log record (主键ID). |
| msisdn | 接入号 | msisdn | string |  | Access number / subscriber MSISDN associated with the alerted package (接入号). |
| package_type | 套餐标识 | package type | string |  | Categorical code identifying the package type (套餐标识): '1' = formal/production package (正式套餐), '2' = test package (测试套餐). |
| push_msg | 推送报文 | push msg | string |  | Payload of the notification message pushed to the subscriber (推送报文). |
| push_result | 推送结果 | push result | string |  | Outcome of the push delivery attempt (推送结果). |
| remark1 | 备注1 | remark1 | string |  | Free-text remark field 1 (备注1). |
| remark2 | 备注2 | remark2 | string |  | Free-text remark field 2 (备注2). |
| threshold_type | 阈值类型 | threshold type | string |  | Threshold level that triggered the alert (阈值类型), e.g. 60%, 90%, 100% of the package allowance. |
| usage_type | 用量标识 | usage type | string |  | Categorical code identifying the usage category (用量标识): '1' = basic usage (基础用量), '2' = entertainment usage (娱乐用量). |
