# 数据表：计费订购可选包(billing_optional_package)

- 物理表名：billing_optional_package
- 中文名：计费订购可选包；英文名：Billing Optional Package
- 所属系统：物联网连接管理平台
- 用途：A billing optional package (计费订购可选包) that associates a customer/supplier with an optional offer. Each row represents one optional-package subscription record.
- 源系统表注释：计费订购可选包表
- 主键：id
- 外键（本表引用其他表）：
  - billing_optional_package.offer_id = offer.offer_id（销售品/优惠方案(offer)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date；billing optional package create date | dateTime |  | Creation timestamp of the record (source column billing_optional_package.create_date). |
| create_user | 创建人 | create user；billing optional package create user | integer |  | Identifier of the user who created the record (source column billing_optional_package.create_user). |
| cust_id | 客户ID | cust id；billing optional package cust id | string |  | Customer identifier owning the optional package (source column billing_optional_package.cust_id). |
| esim_change_vaule | eSIM方向 | esim change vaule；billing optional package esim change vaule | string |  | eSIM direction/change value (source column billing_optional_package.esim_change_vaule; column name spelling preserved from source). |
| ext_cust_id | 外部客户ID | ext cust id；billing optional package ext cust id | string |  | External customer identifier (source column billing_optional_package.ext_cust_id). |
| id | 主键 | id；billing optional package id | integer | 主键 | Primary key of the billing optional package record (source column billing_optional_package.id). |
| remark | 备注 | remark；billing optional package remark | string |  | Free-text remark (source column billing_optional_package.remark). |
| status_cd | 状态 | status cd；billing optional package status cd | string |  | Status code of the record (source column billing_optional_package.status_cd). Categorical encoding: 1000 = valid/active (有效), 1100 = invalid/inactive (无效). |
| supplier_id | 供应商ID | supplier id；billing optional package supplier id | string |  | Supplier identifier of the optional package (source column billing_optional_package.supplier_id). |
| update_date | 更新时间 | update date；billing optional package update date | dateTime |  | Last update timestamp of the record (source column billing_optional_package.update_date). |
| update_user | 更新人 | update user；billing optional package update user | integer |  | Identifier of the user who last updated the record (source column billing_optional_package.update_user). |
| offer_id | 可选包ID | billing optional package has Offer | integer | 外键→offer.offer_id | Links a billing optional package to its optional offer (foreign key billing_optional_package.offer_id -> offer.offer_id). |
