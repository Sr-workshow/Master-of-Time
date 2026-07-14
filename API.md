# 时间的主人 · 接口文档 (V1.0)

## 说明
- 当前版本使用本地存储 wx.setStorageSync / wx.getStorageSync
- 未来迁移云开发时，接口定义不变，只替换实现方式
- 所有 id 使用时间戳生成，保证唯一性
- 所有时间格式使用 ISO 8601 字符串

---

## 一、时间记录 (records)

### 数据结构
{
  id: 1700000000000,                    // 时间戳，唯一标识
  projectId: 1700000000123,             // 关联的项目id
  project: "写作业",                    // 项目名（冗余字段，方便显示）
  startTime: "2026-07-14T09:00:00Z",   // 开始时间
  endTime: "2026-07-14T09:30:00Z",     // 结束时间
  duration: 1800,                       // 计时秒数
  note: "数学第三章"                     // 备注
}

### 1.1 获取所有记录
GET（本地：取出全部）
- 本地实现：wx.getStorageSync('records') 或 []
- 云端预留：GET /api/records
- 返回：[记录数组]

### 1.2 新增一条记录
POST（本地：push 到数组）
- 本地实现：取出数组 → push(新记录) → 存回
- 云端预留：POST /api/records，请求体：记录对象
- 返回：{ id: 新记录id }

### 1.3 删除一条记录
DELETE（本地：过滤掉该id）
- 本地实现：取出数组 → filter(id !== 目标id) → 存回
- 云端预留：DELETE /api/records/:id
- 返回：{ success: true }

### 1.4 按日期范围查询记录
GET（本地：filter 过滤）
- 参数：startDate, endDate（日期字符串）
- 本地实现：filter(记录.startTime 在范围内)
- 用途：日历页加载某个月、某周、某天的记录

---

## 二、项目 (projects)

### 数据结构
{
  id: 1700000000123,        // 时间戳，唯一标识
  name: "写作业",           // 项目名称
  color: "#E67E22",         // 项目颜色（十六进制）
  goal: 3600,               // 目标时长（秒），0 表示无目标
  order: 0,                 // 排序序号，数字越小越靠前
  createdAt: "2026-07-14T09:00:00Z"
}

### 2.1 获取所有项目
GET
- 本地实现：wx.getStorageSync('projects') 或 []
- 返回：[项目数组]，按 order 升序排列

### 2.2 新增项目
POST
- 本地实现：取出数组 → push(新项目) → 存回
- 必填：name
- 可选：color（默认 #E67E22）、goal（默认 0）
- 自动生成：id、order（当前最大order+1）、createdAt

### 2.3 编辑项目
PUT
- 本地实现：取出数组 → find(id) → 修改字段 → 存回
- 可修改字段：name、color、goal

### 2.4 删除项目
DELETE
- 本地实现：取出数组 → filter(id !== 目标id) → 存回
- 注意：删除项目后，关联的 records 保持不变（project 字段是冗余的）

### 2.5 拖拽排序
PUT（批量更新 order）
- 本地实现：取出数组 → 按新顺序重新分配 order → 存回
- 请求体：[{ id: xxx, order: 0 }, { id: yyy, order: 1 }, ...]

---

## 三、统计 (statistics)

### 说明
统计类接口目前全部在前端计算。云端版可将计算逻辑移到云函数。

### 3.1 任务占比（按项目汇总时长）
GET
- 本地实现：取出所有 records → 按 projectId 分组 → 汇总 duration
- 返回：[{ projectId, project, color, totalDuration }, ...]

### 3.2 投入趋势（按天汇总时长）
GET
- 参数：startDate, endDate
- 本地实现：取出范围内 records → 按日期分组 → 汇总每天 duration
- 返回：[{ date: "2026-07-14", totalDuration: 7200 }, ...]

### 3.3 时段分布
GET
- 说明：按时段统计时长分布
- 时段定义：
  - 上午：06:00 - 12:00
  - 下午：12:00 - 18:00
  - 晚上：18:00 - 24:00
  - 凌晨：00:00 - 06:00
- 本地实现：取出所有 records → 根据 startTime 判断时段 → 分组汇总
- 返回：{ morning: 3600, afternoon: 7200, evening: 1800, night: 0 }

---

## 四、本地存储 key 一览

| key | 内容 | 说明 |
|-----|------|------|
| records | [记录数组] | 所有时间记录 |
| projects | [项目数组] | 所有项目 |