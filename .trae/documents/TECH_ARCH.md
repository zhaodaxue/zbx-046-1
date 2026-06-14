# 市政路灯修复时长看板 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端展示层 (React + Vite)"
        A["看板主组件 Dashboard"]
        B["分桶统计组件 BucketCards"]
        C["未恢复清单组件 UnrecoveredList"]
        D["路段对比组件 RoadCompareChart"]
    end

    subgraph "业务逻辑层 (独立模块)"
        E["CSV 解析模块 csvParser.ts"]
        F["分桶统计模块 bucketStats.ts"]
        G["图表联动模块 chartLinkage.ts"]
    end

    subgraph "数据层"
        H["静态 CSV 文件 /public/data/streetlight.csv"]
        I["TypeScript 类型定义 types.ts"]
    end

    H --> E
    E --> F
    E --> G
    F --> B
    E --> C
    G --> D
    I --> E
    I --> F
    I --> G
```

## 2. 技术选型说明

- **前端框架**：React@18 + TypeScript + Vite，构建高效单页应用
- **样式方案**：TailwindCSS@3，快速实现玻璃拟态与响应式布局
- **图表渲染**：原生 SVG + CSS 绘制分桶进度条与条形对比图，无需额外图表库，减少依赖
- **CSV 解析**：手写轻量解析器，不引入 papaparse 等外部库
- **状态管理**：React useState/useEffect 管理局部状态，配合自定义事件实现组件间联动
- **数据来源**：Docker 内置 CSV 置于 `/public/data/` 目录，通过 fetch 静态读取

## 3. 路由定义

| 路由 | 页面用途 |
|------|---------|
| / | 看板主页，包含所有功能模块 |

## 4. 模块职责边界

### 4.1 CSV 解析模块 (`src/utils/csvParser.ts`)
- **职责**：纯解析，不涉及任何统计或渲染
- **输入**：CSV 原始字符串（灯杆编号、路段、故障报修时刻、恢复亮灯时刻）
- **输出**：`StreetlightEvent[]` 结构化数组，含派生字段 `repairMinutes`（修复分钟数，未恢复则为 null）和 `elapsedMinutes`（距当前已故障分钟数，仅未恢复时计算）
- **要求**：分钟精度，自动跳过空行，时刻格式兼容 YYYY-MM-DD HH:mm

### 4.2 分桶统计模块 (`src/utils/bucketStats.ts`)
- **职责**：纯统计，输入事件数组输出分桶结果
- **分桶规则**：
  - Bucket A: `repairMinutes > 0 && repairMinutes <= 30` → 0–30 分钟
  - Bucket B: `repairMinutes >= 31 && repairMinutes <= 60` → 31–60 分钟
  - Bucket C: `repairMinutes >= 61 && repairMinutes <= 120` → 61–120 分钟
  - Bucket D: `repairMinutes >= 121` → 120+ 分钟
- **输出**：各桶数量、占比、总恢复事件数

### 4.3 图表联动模块 (`src/utils/chartLinkage.ts`)
- **职责**：筛选与排序，管理路段选择状态
- **功能**：根据选中路段名过滤事件、按修复时长排序、生成条形图所需数据结构
- **联动方式**：通过 React Context 或 props 回调将选中路段从清单传递到对比图

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    STREETLIGHT_EVENT {
        string poleId "灯杆编号"
        string roadName "路段名称"
        Date faultTime "故障报修时刻"
        Date|null restoreTime "恢复亮灯时刻"
        number|null repairMinutes "修复耗时(分钟)"
        number|null elapsedMinutes "已故障分钟数(仅未恢复)"
    }

    BUCKET_STAT {
        string bucketKey "桶标识 A/B/C/D"
        string bucketLabel "显示名称 0–30等"
        number count "事件数量"
        number percentage "占比百分比"
        string color "主题色"
    }
```

### 5.2 CSV 格式约定

```csv
poleId,roadName,faultTime,restoreTime
LP-001,长江路东段,2026-06-10 08:30,2026-06-10 08:55
LP-002,中山路西段,2026-06-11 14:20,
LP-003,人民北路,2026-06-12 22:10,2026-06-13 00:45
```

- 字段顺序固定，表头为 `poleId,roadName,faultTime,restoreTime`
- 未恢复的行 `restoreTime` 留空
- 时间格式：`YYYY-MM-DD HH:mm`（24 小时制，分钟精度）
