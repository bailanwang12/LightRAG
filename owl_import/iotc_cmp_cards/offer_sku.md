# 数据表：商品推送表(offer_sku)

- 物理表名：offer_sku
- 中文名：商品推送表；英文名：Offer Sku；Offer SKU
- 所属系统：物联网连接管理平台
- 用途：A SKU-level offer push record (商品推送表). Represents a single offer/SKU push attempt for a customer, tenant and supplier, including its push state, timestamps and provider response.
- 主键：sku_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date；Create Date | dateTime |  | Record creation timestamp (create_date, 创建时间). |
| cust_id | 终端客户 | cust id；Customer ID | string |  | Terminal customer identifier (cust_id, 终端客户). |
| offer_id | 套餐标识 | offer id；Offer ID | string |  | Offer / package identifier (offer_id, 套餐标识). |
| offer_name | 套餐名称 | offer name；Offer Name | string |  | Human-readable offer / package name (offer_name, 套餐名称). |
| push_code | 响应码 | push code；Push Response Code | string |  | Response code returned by the push target (push_code, 响应码). |
| push_date | 推送时间 | push date；Push Date | dateTime |  | Timestamp when the offer was pushed (push_date, 推送时间). |
| push_message | 响应消息 | push message；Push Response Message | string |  | Response message returned by the push target (push_message, 响应消息). |
| sku_id | 主键 | sku id；SKU ID | integer | 主键 | Primary key of the offer SKU record (sku_id, BIGINT UNSIGNED). Uniquely identifies a push record. |
| state | 推送状态 | state；Push State | string |  | Push status code (state, 推送状态). Categorical encoding: '0' = not pushed (未推送), '1' = pushed (已推送), '2' = push failed (推送失败). |
| supplier_id | 供应商 | supplier id；Supplier ID | string |  | Supplier identifier (supplier_id, 供应商). |
| tenant_id | 车型 | tenant id；Tenant ID | string |  | Tenant / vehicle-model identifier (tenant_id, 车型). |
