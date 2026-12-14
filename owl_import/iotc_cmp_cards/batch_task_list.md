# 数据表：批量任务明细(batch_task_list)

- 物理表名：batch_task_list
- 中文名：批量任务明细；英文名：Batch Task List
- 所属系统：物联网连接管理平台
- 源系统表注释：批量任务明细表，主任务上传excel记录落表到子任务表，进行子任务处理记录
- 主键：LIST_ID

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| BATCH_TASK_ID | 批量任务编号 | BATCH TASK ID；batch task list BATCH TASK ID | integer |  | Column batch_task_list.BATCH_TASK_ID; datatype xsd:integer. Identifier of the parent batch main task (批量任务编号); correlates with batch_task_order.batch_task_id. |
| BUSI_DATA | 业务数据 | BUSI DATA；batch task list BUSI DATA | string |  | Column batch_task_list.BUSI_DATA; datatype xsd:string. Business payload data for the row (业务数据). |
| CREATE_DATE | 创建时间 | CREATE DATE；batch task list CREATE DATE | dateTime |  | Column batch_task_list.CREATE_DATE; datatype xsd:datetime. Record creation timestamp (创建时间). |
| DEAL_DATE | 处理时间 | DEAL DATE；batch task list DEAL DATE | dateTime |  | Column batch_task_list.DEAL_DATE; datatype xsd:datetime. Processing timestamp (处理时间). |
| IN_ACC_NUM | 业务号码 | IN ACC NUM；batch task list IN ACC NUM | string |  | Column batch_task_list.IN_ACC_NUM; datatype xsd:string. Business/service account number (业务号码). |
| LIST_ID | 集合编号 | LIST ID；batch task list LIST ID | integer | 主键 | Column batch_task_list.LIST_ID; datatype xsd:integer. Primary key identifier of the batch task list record (集合编号). |
| LIST_NBR | 集合编码 | LIST NBR；batch task list LIST NBR | string |  | Column batch_task_list.LIST_NBR; datatype xsd:string. Business code of the batch task list (集合编码). |
| MOD_10 | 模10 | MOD 10；batch task list MOD 10 | integer |  | Column batch_task_list.MOD_10; datatype xsd:integer. Sharding helper: value modulo 10 (模10). |
| MOD_20 | 模20 | MOD 20；batch task list MOD 20 | integer |  | Column batch_task_list.MOD_20; datatype xsd:integer. Sharding helper: value modulo 20 (模20). |
| MOD_3 | 模3 | MOD 3；batch task list MOD 3 | integer |  | Column batch_task_list.MOD_3; datatype xsd:integer. Sharding helper: value modulo 3 (模3). |
| MOD_5 | 模5 | MOD 5；batch task list MOD 5 | integer |  | Column batch_task_list.MOD_5; datatype xsd:integer. Sharding helper: value modulo 5 (模5). |
| MOD_50 | 模50 | MOD 50；batch task list MOD 50 | integer |  | Column batch_task_list.MOD_50; datatype xsd:integer. Sharding helper: value modulo 50 (模50). |
| OUT_CUST_ORDER_ID | 客户订单id | OUT CUST ORDER ID；batch task list OUT CUST ORDER ID | integer |  | Column batch_task_list.OUT_CUST_ORDER_ID; datatype xsd:integer. Customer order identifier (客户订单id). |
| OUT_CUST_ORDER_NBR | 客户订单编码 | OUT CUST ORDER NBR；batch task list OUT CUST ORDER NBR | string |  | Column batch_task_list.OUT_CUST_ORDER_NBR; datatype xsd:string. Customer order code (客户订单编码). |
| OUT_ORDER_ITEM_IDS | 订单项id | OUT ORDER ITEM IDS；batch task list OUT ORDER ITEM IDS | string |  | Column batch_task_list.OUT_ORDER_ITEM_IDS; datatype xsd:string. Order item identifiers (订单项id); stored as a delimited string of ids. |
| OUT_ORDER_ITEM_NBRS | 订单项编码 | OUT ORDER ITEM NBRS；batch task list OUT ORDER ITEM NBRS | string |  | Column batch_task_list.OUT_ORDER_ITEM_NBRS; datatype xsd:string. Order item codes (订单项编码); stored as a delimited string of codes. |
| ROW_NUM | 行号 | ROW NUM；batch task list ROW NUM | integer |  | Column batch_task_list.ROW_NUM; datatype xsd:integer. Row number within the uploaded file, counted from 1 (行号，从1计数). |
| SHARD | 分片键 | SHARD；batch task list SHARD | integer |  | Column batch_task_list.SHARD; datatype xsd:integer. Sharding key used for data distribution (分片键). |
| STATUS_CD | 状态 | STATUS CD；batch task list STATUS CD | string |  | Column batch_task_list.STATUS_CD; datatype xsd:string. Categorical status code of the row's processing (状态). |
| STATUS_DATE | 状态日期 | STATUS DATE；batch task list STATUS DATE | dateTime |  | Column batch_task_list.STATUS_DATE; datatype xsd:datetime. Timestamp when the status was set (状态日期). |
| STATUS_RESULT | 状态结果 | STATUS RESULT；batch task list STATUS RESULT | string |  | Column batch_task_list.STATUS_RESULT; datatype xsd:string. Result/message associated with the status (状态结果). |
| TEST1 | 测试1 | TEST1；batch task list TEST1 | integer |  | Column batch_task_list.TEST1; datatype xsd:integer. Test/reserved field 1 (测试1). |
| TEST2 | 测试2 | TEST2；batch task list TEST2 | integer |  | Column batch_task_list.TEST2; datatype xsd:integer. Test/reserved field 2 (测试2). |
| UPDATE_DATE | 更新时间 | UPDATE DATE；batch task list UPDATE DATE | dateTime |  | Column batch_task_list.UPDATE_DATE; datatype xsd:datetime. Record update timestamp (更新时间). |
