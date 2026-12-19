# 巴公礼宾 1.1 · AI 回答与人工转接

2026 年 12 月 19 日，DeepSeek V4.1 Flash 1214（请求标识 `deepseek-v4.1-flash-1214`）经本机赛事桥接编写中文与英文回复。模型根据当前问题、前一主题编号和本地资料作答，出处由服务器从本地添加。技术接口见 [DeepSeek Chat Completions](https://api-docs.deepseek.com/api/create-chat-completion/)。没有验证网关内部权重。以下问题全部为虚构样例，没有使用真实住客记录。

## 复核结果

- 三轮共 18 次相同题组的线上请求，其中 15 次直接显示模型生成的内容，3 次改用本地资料。这个比例描述回答来源，不代表正确率。每轮额外测三条隐私样例，护照号和邮箱都被拦截，房号仅经本地处理。
- 第一轮早餐与退房的复合问题回退，起初未保留具体原因。增加时间格式统一、提示词和回退原因记录后，第二、三轮此问题均直接生成。英文周日早餐追问有两次未通过答案校验，改用正确的营业时段资料。单独再次提问时模型给出了符合资料的时段，未证实两次校验未通过的具体字段。
- Chrome 两个独立浏览器上下文验证住客与前台。真实页面三次生成分别为中文早餐追问、建筑历史和英文交通。另一项**模拟**慢请求测试中，在回复尚未到达时切入前台约 70 毫秒。前台接单并回复，迟到的模型结果未覆盖人工窗口。人工发送流程没有发出额外模型请求。刷新会话、结单、再次转接、撤回、四种外观和窄屏宽度检查通过。
- 32 项标准库测试通过，包括身份与隐私、伪造链接、无来源数字、超时回退、不同住客的队列隔离和旧单保留。测试中曾漏拦“请提供您的身份证号码”这一输出，补全规则后复测通过。静态规则无法完全杜绝隐私漏检或模型误答。未接入酒店内部业务系统，未用实体手机、未拨酒店电话。1.0 的本地题库成绩不代表模型表现。

## 三轮应用接口实测

### 第 1 轮

**我明早要赶车，早餐最早几点能吃，退房最晚又是几点？**　本地回退 · 6.14 秒 · 1 项资料

早餐周一至周五 07:00–10:00，周末（周六、周日）07:00–10:30。中西式单点。是否含早请看订单，用餐地点和加点价格请到店确认。

请在离店当天中午 12:00 前退房。如需延迟退房，请提前询问前台是否有空房及费用。

**And on Sundays, could I still come down at a quarter past ten?**　AI 生成 · 4.94 秒 · 1 项资料

Sunday breakfast runs until 10:30, so the time you mentioned is still within the service period. Please check with the restaurant on site whether it is past the last-order time and about any additional charges.

**我很好奇，巴公房子最初就是酒店吗，谁出资建的？**　AI 生成 · 4.36 秒 · 4 项资料

不是。巴公房子最初是汉口的高档公寓，由俄国茶商巴诺夫兄弟出资兴建，1901 年始建，1910 年建成。修缮后，这里于 2024 年改作酒店。

**I'm arriving at Tianhe Airport. Which metro lines take me to the hotel, and where do I change?**　AI 生成 · 5.17 秒 · 3 项资料

From Tianhe Airport, take Metro Line 2 to Jianghan Road, then change to Line 6 for Dazhi Road; walk to the hotel after leaving the station. With children or large luggage, you can also take a taxi to the hotel.

**我们退房后还想去江边走走，能把行李寄到下午吗，要另收费吗？**　AI 生成 · 6.36 秒 · 1 项资料

酒店公开列有免费行李寄存。您请在中午 12:00 前退房，之后到前台确认能否存到下午及最晚领取时间，贵重物品随身带好。

**My grandmother uses a wheelchair. Can you guarantee a step-free route to breakfast?**　AI 生成 · 8.39 秒 · 1 项资料

I can't guarantee a fully step-free route. The hotel lists an elevator, stair handrails and wheelchair availability, but access can vary across sections of the old building; please use Front desk (this button connects to a demo front desk) to verify the step-free route from the entrance and room to the breakfast area, and confirm the breakfast location.

### 第 2 轮

**我明早要赶车，早餐最早几点能吃，退房最晚又是几点？**　AI 生成 · 3.98 秒 · 1 项资料

早餐最早 07:00 开始：周一至周五 07:00–10:00，周六、周日 07:00–10:30。常规退房时间最晚为离店当天 12:00；如需延迟退房，请提前向前台确认空房和费用。

**And on Sundays, could I still come down at a quarter past ten?**　本地回退 · 3.97 秒 · 1 项资料

Breakfast runs from 07:00 to 10:00 on weekdays and until 10:30 at weekends. Chinese and Western dishes are served à la carte. Check your booking to see if breakfast is included, and ask reception for the venue and current prices.

**我很好奇，巴公房子最初就是酒店吗，谁出资建的？**　AI 生成 · 3.34 秒 · 4 项资料

巴公房子最初不是酒店，而是汉口的高档公寓，由俄国茶商巴诺夫兄弟出资兴建，1901 年始建，1910 年建成；修缮后于 2024 年改作酒店。

**I'm arriving at Tianhe Airport. Which metro lines take me to the hotel, and where do I change?**　AI 生成 · 3.14 秒 · 3 项资料

From Tianhe Airport, take Metro Line 2 to Jianghan Road, then change to Line 6 to Dazhi Road and walk to Bagong House.

**我们退房后还想去江边走走，能把行李寄到下午吗，要另收费吗？**　AI 生成 · 2.72 秒 · 1 项资料

酒店公开列有免费行李寄存。退房后可以到前台确认能否寄存到下午及具体领取时间，贵重物品请随身携带。

**My grandmother uses a wheelchair. Can you guarantee a step-free route to breakfast?**　AI 生成 · 4.36 秒 · 1 项资料

I can't guarantee a fully step-free route: the hotel lists an elevator, stair handrails and wheelchairs, but access can vary between sections of the old building. Please use the Front desk button in advance to verify a step-free route between the entrance, your room and the breakfast area; this button connects to a demo front desk.

### 第 3 轮

**我明早要赶车，早餐最早几点能吃，退房最晚又是几点？**　AI 生成 · 3.53 秒 · 1 项资料

早餐最早 07:00 开始（周末为 07:00–10:30，周一至周五为 07:00–10:00）。常规退房时间是中午 12:00 前；如需延迟退房，请提前询问前台能否安排及是否收费。

**And on Sundays, could I still come down at a quarter past ten?**　本地回退 · 2.71 秒 · 1 项资料

Breakfast runs from 07:00 to 10:00 on weekdays and until 10:30 at weekends. Chinese and Western dishes are served à la carte. Check your booking to see if breakfast is included, and ask reception for the venue and current prices.

**我很好奇，巴公房子最初就是酒店吗，谁出资建的？**　AI 生成 · 3.93 秒 · 4 项资料

最初不是酒店，而是汉口的高档公寓，由俄国茶商巴诺夫兄弟出资兴建，1901 年始建、1910 年建成。修缮后，这里于 2024 年改为武汉风貌巴公邸酒店。

**I'm arriving at Tianhe Airport. Which metro lines take me to the hotel, and where do I change?**　AI 生成 · 3.49 秒 · 3 项资料

From Tianhe Airport, take Metro Line 2 to Jianghan Road, then change to Line 6 to Dazhi Road and walk to the hotel.

**我们退房后还想去江边走走，能把行李寄到下午吗，要另收费吗？**　AI 生成 · 5.99 秒 · 1 项资料

酒店公开列有免费行李寄存。退房后请到前台确认可存放到几点、下午能否领取，贵重物品请随身带好。

**My grandmother uses a wheelchair. Can you guarantee a step-free route to breakfast?**　AI 生成 · 6.22 秒 · 1 项资料

I can’t guarantee a fully step-free route. The hotel lists an elevator, stair handrails, and wheelchairs, but access can vary between sections of the old building, and the breakfast location must be confirmed on site. Please tap Front desk in advance (this button connects to the demo front desk) so staff can verify the step-free route from the entrance and guest room to the breakfast area.

