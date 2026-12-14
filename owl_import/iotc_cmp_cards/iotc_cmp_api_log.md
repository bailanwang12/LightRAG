# 数据表：IoT-CMP接口执行日志表(iotc_cmp_api_log)

- 物理表名：iotc_cmp_api_log
- 中文名：IoT-CMP 接口执行日志表；英文名：Iotc Cmp Api Log；IoT-CMP API Execution Log
- 所属系统：物联网连接管理平台
- 用途：Log record of an IoT-CMP interface/method execution, capturing the invoked class and method, caller app key, key input identifier, JSON request/response payloads, request correlation identifiers, return code and message, business result, and execution start/end timestamps.
- 源系统表注释：IoT-CMP 接口/方法执行日志表
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| app_key | 调用方APP_KEY | app key | string |  | Caller identity of the API consumer, e.g. the APP_KEY of the invoking party (source column app_key). |
| class_name | 类名 | class name | string |  | Fully qualified name of the class declaring the invoked method, e.g. com.iotc.cmp.serve.OrderService (source column class_name). |
| code | 返回码 | code；return code | string |  | Return code of the invocation; categorical encoding: '0' = success, '-1' = failure (source column code). |
| end_date | 执行结束时间 | end date | dateTime |  | Timestamp when method execution ended (source column end_date). |
| id | 日志主键ID | id；log id | integer | 主键 | Primary key identifier of the API execution log record (source column id, BIGINT UNSIGNED). |
| input_params | 方法入参 | input params；input parameters | string |  | Method input arguments serialized as a JSON string (source column input_params). |
| kong_request_id | 网关请求ID | kong request id | string |  | Gateway request identifier assigned by the Kong gateway (source column kong_request_id). |
| message | 返回信息 | message；return message | string |  | Human-readable return message, e.g. order created successfully or parameter error (source column message). |
| method_name | 方法名 | method name | string |  | Name of the invoked method, e.g. createOrder (source column method_name). |
| obj_num | 关键入参 | obj num；object number | string |  | Key input identifier of the operation, e.g. msisdn/iccid/imsi, taking the first non-empty value (source column obj_num). |
| output_params | 方法出参 | output params；output parameters | string |  | Method output arguments serialized as a JSON string (source column output_params). |
| request_id | 请求唯一标识 | request id | string |  | Unique request correlation identifier, e.g. X-CTG-REQUEST-ID (source column request_id). |
| result | 业务核心结果 | result；business result | string |  | Core business result serialized as a JSON string, e.g. order information (source column result). |
| start_date | 执行开始时间 | start date | dateTime |  | Timestamp when method execution started (source column start_date). |
