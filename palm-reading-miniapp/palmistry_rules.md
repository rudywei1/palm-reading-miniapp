# 手相规则库草案

说明：本规则库用于娱乐与传统文化解读，不用于医学、寿命、婚姻、财务等确定性判断。

## 1. 识别输入

### 用户显式输入

- hand_side：left / right / unknown
- gender：optional
- age_range：optional

### AI 视觉识别字段

- palm_shape：square / rectangle / long / wide / unknown
- finger_length：short / medium / long
- palm_width：narrow / medium / wide
- thumb_angle：closed / medium / open
- line_clarity：low / medium / high
- life_line：short / medium / long / deep / shallow / curved / broken / unclear
- head_line：straight / curved / long / short / separated / joined / unclear
- heart_line：straight / curved / long / short / upward / downward / unclear
- fate_line：clear / faint / absent / unclear
- mounts：venus / jupiter / saturn / apollo / mercury / moon prominence

## 2. 掌型规则

### 方掌 + 短指

传统解读：
- 偏务实、直接、重行动
- 适合做有明确目标和反馈的任务
- 不喜欢过度抽象和拖延

输出标签：
- 稳定建设者
- 执行力
- 现实感

### 长掌 + 长指

传统解读：
- 感受力强，观察细腻
- 对环境、关系和氛围较敏感
- 适合创意、内容、审美、研究类任务

输出标签：
- 高敏观察者
- 创意感
- 共情力

### 宽掌 + 中长指

传统解读：
- 能量较外放，行动欲较强
- 适合探索新事物，抗拒长期重复
- 需要通过项目和反馈保持动力

输出标签：
- 探索型行动派
- 主动性
- 变化驱动

## 3. 三大主线规则

### 生命线

解释边界：
- 只解释精力节奏、生活稳定感和行动恢复力
- 禁止解释寿命、疾病、灾祸

规则：
- long + deep：生活节奏较稳定，恢复力较好
- shallow：容易受环境影响，需要规律作息和稳定计划
- curved：适应力与行动半径较强
- broken：阶段感明显，适合用阶段目标管理自己
- unclear：图片不清晰或掌纹浅，降低结论强度

### 智慧线

解释方向：
- 思维方式、学习方式、决策风格

规则：
- straight：逻辑感强，重效率和事实
- curved：想象力和联想力较强，适合创意解法
- long：思考深入，适合复杂任务
- short：决策速度快，适合快速试错
- separated_from_life_line：独立性较强，喜欢自己判断
- joined_with_life_line：谨慎稳妥，开始前会评估风险

### 感情线

解释方向：
- 情绪表达、人际沟通、关系需求

规则：
- long：重视关系质量，愿意投入情感
- short：表达克制，边界感较强
- curved：表达自然，容易共情
- straight：理性处理关系，不喜欢情绪拉扯
- upward：积极表达，愿意主动沟通
- downward：容易内耗，需要明确表达需求

## 4. 事业线规则

解释边界：
- 不预测职位、财富、职业成败
- 只给职业节奏和工作偏好

规则：
- clear：目标感较明显，适合长期路径
- faint：适合先探索再聚焦，不必过早绑定方向
- absent：不是坏事，说明职业路径更依赖主动选择和环境反馈
- broken：阶段转换明显，适合项目制成长

## 5. 拇指和掌丘规则

### 拇指张开角度

- open：自主性强，愿意尝试
- medium：灵活平衡
- closed：谨慎保守，重安全感

### 金星丘

- prominent：热情、亲和、生活感强
- flat：情绪表达较克制，偏理性

### 月丘

- prominent：想象力、直觉、远方感
- flat：现实感较强，重具体反馈

## 6. 结论生成原则

每条结论应包含：

```text
观察到的特征 -> 传统解读 -> 给用户的建议
```

示例：

```text
你的智慧线整体偏直，传统手相里通常会被理解为逻辑感和目标感较强。你更适合把复杂任务拆成清单，用明确步骤推进，而不是长时间停留在模糊想法里。
```

禁止输出：

- 你能活到多少岁
- 你一定会发财
- 你婚姻会失败
- 你有某种疾病
- 某年必有灾

