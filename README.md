# 社区多站点的联邦退出与会话收回

本地联调使用 Node.js 22 和 npm，依赖均来自运行时标准库。所有资料由合成的登记、时点和来路组成，凭据只用于本机联调。

运行 `npm ci --offline --no-audit --no-fund` 确认锁定依赖，`npm test` 校核资料接口和参与方样例。运行 `npm run fixture` 启动资料服务，默认监听 127.0.0.1:4176，可用 PARTNER_PORT 改端口。资料端仅供本地联调。

GET /__partner 返回当前资料时点、UTC 时钟和可用时点。POST /__partner/scene 接收含字符串 scene 的 JSON，切换后开始的请求从新资料读取。可用时点为 active、individual、subject、returned。同一进程复制或切换资料不会替业务接入方保管状态。fixtures/partner.json 包含源数据与接口应答。

## 身份来源和站点回执
GET /oidc/issuers 返回两个受信签发方的公开 JWK。GET /oidc/logins 返回 ID Token 与客户端原 nonce，GET /oidc/logout 返回接收方为 signout-coordinator 的 OIDC Back-Channel Logout Token。event_seq 是签发方范围内可比较的整数。同一登录在不同客户的 ID Token 可以拥有同一序号。jti 在签发方范围内唯一。iat 和 exp 使用 UTC 秒。
POST /sites/{site}/logout 与 POST /sites/{site}/receipt 都收含 deliveryId 和 localSessionId 的 JSON，返回 site、deliveryId、localSessionId 和 found。found 表示站点是否已终止由这对标识描述的会话。报名端模拟请求未到，阅读端模拟实际接受但延迟确认。站点和阅读许可时限见 GET /sites。
