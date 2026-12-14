# 数据表：受理业务类型配置(service_offer)

- 物理表名：service_offer
- 中文名：受理业务类型配置；英文名：Service Offer
- 所属系统：物联网连接管理平台
- 用途：受理业务类型配置表：配置服务提供（service offer）的受理业务类型、作用对象类型与对象操作方式。
- 主键：service_offer_id
- 被引用（其他表引用本表）：
  - busi_attr_link_rela.service_offer_id = service_offer.service_offer_id（属性联动关系表(busi_attr_link_rela)）
  - busi_entry_rstr.service_offer_id = service_offer.service_offer_id（业务限制配置表(busi_entry_rstr)）
  - offer_serv_priv_cfg.service_offer_id = service_offer.service_offer_id（报价服务权限配置(offer_serv_priv_cfg)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| BO_ACTION_TYPE_CD | 业务动作类型 | BO ACTION TYPE CD；business action type code | string |  | Column service_offer.BO_ACTION_TYPE_CD; datatype xsd:string. Business action type code. |
| create_date | 记录首次创建的时间 | create date | dateTime |  | Column service_offer.create_date; datatype xsd:datetime. Time when the record was first created. |
| create_staff | 记录首次创建的员工标识 | create staff | integer |  | Column service_offer.create_staff; datatype xsd:integer. Identifier of the staff member who first created the record. |
| crt_version | 创建版本号 | crt version；create version | string |  | Column service_offer.crt_version; datatype xsd:string. Version number at creation. |
| oper_type | 对象操作方式 | oper type；operation type | string | 枚举：对象操作方式 | Column service_offer.oper_type; datatype xsd:string. Operation type applied to the target object (insert/update/delete); see ServiceOfferOperationType and service_offer_has_operation_type. 源系统注释：对象操作方式，增删改 |
| par_service_offer_id | 父服务提供标识 | par service offer id；parent service offer id | integer |  | Column service_offer.par_service_offer_id; datatype xsd:integer. References the parent service offer identifier. |
| remark | 记录备注信息 | remark | string |  | Column service_offer.remark; datatype xsd:string. Free-text remark. |
| service_offer_desc | 服务提供描述 | service offer desc；service offer description | string |  | Column service_offer.service_offer_desc; datatype xsd:string. Description of the service offer. |
| service_offer_id | 服务提供标识 | service offer id | integer | 主键 | Column service_offer.service_offer_id; datatype xsd:integer. Primary key of the service offer. |
| service_offer_name | 服务提供名称 | service offer name | string |  | Column service_offer.service_offer_name; datatype xsd:string. Name of the service offer. |
| service_offer_nbr | 服务提供编码 | service offer nbr；service offer number | string |  | Column service_offer.service_offer_nbr; datatype xsd:string. Business code of the service offer. |
| service_offer_obj_id | 功能产品标识 | service offer obj id；service offer object id | integer |  | Column service_offer.service_offer_obj_id; datatype xsd:integer. Identifier of the custom service offer's corresponding functional product. |
| service_offer_type | 服务作用对象类型 | service offer type；service offer object type | string | 枚举：服务作用对象类型 | Column service_offer.service_offer_type; datatype xsd:string. Target object type of the service offer (customer/product/account/offer/order); see ServiceOfferObjectType and service_offer_has_object_type. 源系统注释：服务作用对象类型，客户/产品/帐户/销售品/订单 |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | Column service_offer.shard1; datatype xsd:integer. Shard key 1. 源系统注释：分片键1，固定值-1。 |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Column service_offer.shard2; datatype xsd:integer. Shard key 2. 源系统注释：分片键2，固定值-1。 |
| standard_cd | 标准编码 | standard cd；standard code | string |  | Column service_offer.standard_cd; datatype xsd:string. Standard code. |
| status_cd | 记录状态 | status cd；status code | string | 枚举：记录状态 | Column service_offer.status_cd; datatype xsd:string. Record status code; see ServiceOfferStatus and service_offer_has_status for the categorical interpretation. |
| status_date | 状态变更的时间 | status date | dateTime |  | Column service_offer.status_date; datatype xsd:datetime. Time when the status last changed. |
| tenant_id | 租户标识 | tenant id | integer |  | Column service_offer.tenant_id; datatype xsd:integer. Tenant identifier. |
| update_date | 记录每次修改的时间 | update date | dateTime |  | Column service_offer.update_date; datatype xsd:datetime. Time when the record was last modified. |
| update_staff | 记录每次修改的员工标识 | update staff | integer |  | Column service_offer.update_staff; datatype xsd:integer. Identifier of the staff member who last modified the record. |
| use_version | 在用版本号 | use version；in-use version | string |  | Column service_offer.use_version; datatype xsd:string. Version number currently in use. |
