"""Curated, offline concierge. Public sources last reviewed 2026-12-19.

Only static card copy can be returned. There is no database, logging, parsing of
guest identities or network access here. The caller chooses the response language.
"""
import re
import unicodedata


# The listing describes policies at review time. It is not a live hotel feed.
SOURCES = {
    "localfood": ("武汉市商务局 · 兰陵路过早", "Wuhan Commerce · Lanling Road (中文)",
                  "https://sw.wuhan.gov.cn/xwdt/mtbd/202410/t20241003_2463456.shtml"),
    "listing": ("携程 · 武汉风貌巴公邸酒店", "Trip.com Group · Hotel listing (中文)",
                "https://hotels.ctrip.com/hotels/124576571.html"),
    "house": ("武汉市政府 · 巴公房子复活记", "Wuhan City · Restoring the mansion (中文)",
              "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml"),
    "origins": ("武汉市政府 · 老汉口焕新", "Wuhan City · Old Hankou (中文)",
                "https://www.wuhan.gov.cn/sy/kwh/202412/t20241209_2495185.shtml"),
    "panoff": ("武汉市政府英文网 · 巴公房子修缮", "Wuhan City · Panoff Mansion",
               "https://english.wuhan.gov.cn/H_1/NWP/202302/t20230216_2154594.shtml"),
    "opening": ("湖北日报 · 巴公房子焕新为复古酒店", "Hubei Daily · Hotel opening (中文)",
                "https://news.hubeidaily.net/pc/c_3412620.html"),
    "walk": ("武汉市政府 · 漫游洞庭街", "Wuhan City · A walk on Dongting Street (中文)",
             "https://www.wuhan.gov.cn/sy/whyw/202405/t20240519_2404215.shtml"),
    "river": ("武汉市政府 · 汉口步行路线", "Wuhan City · Hankou walk (中文)",
              "https://3g.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml"),
    "metro": ("武汉市政府 · 地标地铁指南", "Wuhan City · Metro connections (中文)",
              "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml"),
    "air": ("武汉市交通运输局 · 机场交通", "Wuhan Transport · Airport connections (中文)",
            "https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml"),
}
_CARDS = {}
TOPICS = []


def _card(key, zh, en, refs, zh_text, en_text, related, pattern=None,
          *, demo=False, handoff=False):
    _CARDS[key] = (zh_text, en_text, refs.split(), related.split(), demo, handoff,
                   re.compile(pattern) if pattern else None)
    if pattern:
        TOPICS.append({"id": key, "zh": zh, "en": en})


_card("privacy", "入住证件怎么出示？", "How do I show my ID?", "",
      "请在酒店前台当面出示有效证件。这里不办理身份登记，请勿发送证件号码、照片或预订凭证。",
      "Please show your ID in person at reception. We can’t verify identities here. Please keep document numbers, photos and booking details out of this chat.",
      "checkin desk", r"护照|身份证|证件|身份登记|驾照|passport|identity|\bid\b|id card|identification|证号|[a-z]\d{7,}|\d{7,}", handoff=True)
_card("desk", "怎么联系前台？", "Can I speak to someone?", "listing",
      "酒店公开总机为 027-59325588，前台 24 小时值班。实际入住请拨总机咨询。点「转前台」可联系本机演示工作台。",
      "For the hotel’s 24-hour reception, call the main number, +86 27 5932 5588. Tap “Front desk” to message the local demo team.",
      "checkin luggage", r"人工|真人|转接|转前台|叫前台|找前台|联系.*前台|前台.*(?:电话|营业|上班|时间|几点|开门|人吗|联系)|电话|客服|投诉|值班|前台在哪|(?:reception|front desk).{0,20}(?:open|hours|available|24|located)|(?:anyone|staff) (?:at|on) (?:reception|the front desk)|reach (?:a person|reception)|\bhuman\b|real (?:person|agent)|operator|speak (?:to|with)|talk (?:to|with)|someone|contact the hotel|call reception|phone number|number (?:that )?(?:i|we) can call|complaint|\bhelp me\b$|^(?:前台|front desk|reception|help)$", handoff=True)
_card("diet", "有食物过敏怎么办？", "Can you help with food allergies?", "",
      "请在点餐前直接告诉餐厅工作人员您需要避开的食材，请他们向厨房核实配料和交叉接触风险。我无法替厨房确认菜品。",
      "Please tell the restaurant team what you need to avoid before ordering. Ask them to check the ingredients and possible cross-contact with the kitchen. I can’t verify individual dishes here.",
      "breakfast dining", r"过敏|忌口|素食|无麸质|清真|allerg|intolerance|vegan|vegetarian|gluten|halal|nut free", handoff=True)
_card("lost", "落下东西了怎么办？", "I’ve left something behind.", "",
      "请尽快联系前台，说明物品外观和最后见到它的大致位置。请勿在这里发送证件、房卡或银行卡照片。",
      "Please contact the front desk with a description of the item and where you last saw it. Please don’t share photos of ID, room keys or payment cards here.",
      "desk", r"失物|遗失|落在|丢了|找不到.*(?:包|卡|手机)|lost|left (?:my|something)|missing (?:item|bag)", handoff=True)
_card("service", "可以送毛巾吗？", "Could I have fresh towels?", "",
      "我可以帮您联系值班人员处理客房需求。请点「转前台」并说明需要的物品或问题，服务安排以工作人员回复为准。",
      "Tap “Front desk” and tell the team what you need or what isn’t working. Please wait for a reply before counting on a delivery or repair.",
      "desk", r"太冷|太热|停电|被子|毯子|被褥|瓶水|拖鞋|吹风机|毛巾|清扫|打扫|浴巾|枕头|矿泉水|牙刷|房卡|坏了|没热水|维修|空调|太吵|噪音|客房服务|送餐|叫醒|bring (?:us |me )?(?:some |a bottle of )?water|room service|blanket|duvet|slipper|towel|housekeeping|clean my room|pillow|bottled water|toothbrush|room key|broken|hot water|repair|air con|noisy|noise|wake up|not working", handoff=True)
_card("booking", "可以查房价或修改订单吗？", "Can I change a reservation?", "",
      "我无法查看实时房态、房价或您的订单。请通过原预订渠道核实价格、改期或取消。需要协助时可以转前台，不用在聊天里提供订单号。",
      "I don’t have access to live rates, availability or your booking. Please check with your booking provider for prices, changes or cancellations. There’s no need to share a booking number here.",
      "checkin desk", r"房价|多少钱一晚|订房|订一间|预订房|空房|有房吗|改期|退订|取消订单|发票|退款|reservation (?:number|status)|room rates?|price per night|per night|how much (?:is|for) a room|book a room|rooms? available|availability|change .*booking|change .*reservation|cancel|invoice|refund", handoff=True)
_card("early", "可以提前入住吗？", "Can I check in early?", "listing",
      "常规入住从 15:00 开始。提前到店可先请前台查询净房，能否提前入住和费用需现场确认。也可先免费寄存行李。",
      "Standard check-in starts at 15:00. If you arrive earlier, reception can check whether a room is ready and whether a fee applies. The hotel lists free luggage storage in the meantime.",
      "luggage nearby", r"(?:in the morning|before noon).{0,36}(?:my room|check in)|早到|提前.*(?:入住|住进|进房|拿房|到店|办)|早上.*入住|提前入住|early check ?in|(?:check ?in|arriv\w*|come) (?:\w+ ){0,2}early|arriv\w* before|check ?in before", handoff=True)
_card("late", "可以延迟退房吗？", "Can I check out late?", "listing",
      "常规退房时间为中午 12:00 前。请在此之前联系前台，确认能否延时和是否收费。若只想轻装出门，可以先退房再询问行李寄存。",
      "Check-out is by 12:00 noon. Please ask reception before then whether you can stay longer and whether a fee applies. If you just need somewhere for your bags, ask about storage.",
      "luggage desk", r"延迟|延时|多住|多待|多留|续住|晚点走|晚些走|过了中午|推迟退|延期退|晚点退|晚退|下午.*退房|late check ?out|check ?out (?:a (?:bit|little) )?late|extend (?:my )?stay|check ?out after|stay (?:past|until|longer|(?:a )?(?:few |couple (?:of )?)?(?:more |extra )?(?:\w+ )?hours?)|more time .*check ?out|extra time .*check ?out", handoff=True)
_card("arrival", "深夜到店还能入住吗？", "What if I arrive after midnight?", "listing",
      "公开信息显示前台 24 小时值班。若深夜或次日凌晨抵达，请提前联系酒店确认保留房间及入住日期。",
      "Reception is listed as open 24 hours. If you’ll arrive late or after midnight, please confirm your check-in date and ask the hotel to hold your room in advance.",
      "checkin desk", r"半夜|深夜|凌晨|晚到|夜间.{0,12}(?:办理|到|住)|晚间到|很迟|夜航|夜班飞机|到.*(?:晚上|夜间)|晚些到|晚点到|夜到|夜里|很晚|迟到|晚上.*入住|晚入住|late (?:arrival|check ?in)|(?:arriv\w*|check ?in) late|midnight|at night|after hours|(?:arriv\w*|get in|land\w*|reach|come|check ?in|flight).{0,24}(?:late|night|[012345]\s*(?:a\.?m|in the morning)|(?:23|0[0-5]):\d\d)|(?:evening|night|late|red eye).{0,20}(?:flight|arriv|reception|check ?in)|(?:1|2|3|4|5)\s*a\.?m.{0,20}(?:arriv|check ?in)", handoff=True)
_card("localfood", "附近哪里能吃地道早点？", "Where can I try a local breakfast?", "localfood",
      "想像武汉人一样「过早」，可以走到兰陵路和胜利街交会处，找三镇民生甜食馆总馆。试试三鲜豆皮配一碗糊米酒。出发前请查当天营业情况。",
      "For a Wuhan breakfast, head to Lanling Road at Shengli Street. Look for 三镇民生甜食馆总馆 and try doupi (a crisp, savoury sticky-rice pancake) with a bowl of sweet rice soup. Check opening hours before you go.",
      "nearby river breakfast", r"过早|豆皮|热干面|小吃|兰陵路|好吃|美食|地道早点|附近.*(?:早饭|吃|早点|早餐)|local (?:food|dishes|breakfast|cuisine)|street food|(?:eat|breakfast) (?:out|nearby|near here)|where .*eat near|wuhan (?:food|breakfast)|doupi")
_card("transfer", "能安排接送机吗？", "Can I arrange an airport transfer?", "listing",
      "我不能代订接送机，也无法核实班次和收费。请先联系前台确认车型、费用和上车地点。自行打车时，可用下方的中文地址卡给司机看。",
      "I can’t book or confirm an airport transfer here. Please check the vehicle, fare and meeting point with reception. If you’re taking a taxi, the address card below is in Chinese for your driver.",
      "taxi airport", r"接机|送机|接送机|机场接送|机场大巴|机场班车|(?:订|约|叫).{0,3}车.*机场|airport (?:shuttle|transfer|pickup|pick up)|(?:shuttle|transfer|pick.*up).*airport", handoff=True)
_card("international", "外宾可以办理入住吗？", "Can international guests stay here?", "listing",
      "酒店预订页显示接待来自任何国家或地区的客人。请在抵达前向酒店确认所需的有效证件，并在前台当面出示。请勿在聊天中发送证件。",
      "The listing welcomes guests from all countries and regions. Please confirm the documents you’ll need with the hotel and show them in person at reception. Don’t share ID details in this chat.",
      "privacy checkin", r"外国人|外宾|外籍|境外住客|international guests|foreign (?:visitors|guests|nationals)|foreigners", handoff=True)
_card("deposit", "入住需要押金吗？", "Is there a deposit?", "listing",
      "预订平台列明入住需交押金，支持现金、信用卡、借记卡和第三方支付。请向前台确认当次金额和退款到账时间，不要在这里提供银行卡信息。",
      "The booking site lists a deposit, payable by cash, credit or debit card, or a third-party payment service. Ask reception for the amount and refund timing. Never send card details here.",
      "checkin checkout", r"押金|保证金|预授权|deposit|pre ?authori[sz]ation", handoff=True)
_card("luggage", "行李能寄存吗？", "Can I leave my bags here?", "listing",
      "酒店公开列有免费行李寄存。入住前或退房后，请到前台确认可存放时长和领取时间，随身带好贵重物品。",
      "The hotel lists free luggage storage. Before check-in or after check-out, ask reception how long they can keep your bags and when to collect them. Keep valuables with you.",
      "checkin nearby", r"背包|backpack|行李|寄存|寄放|存包|存箱|箱子|luggage|baggage|suitcase|\bbags?\b|locker")
_card("breakfast", "早餐几点供应？", "When is breakfast served?", "listing",
      "早餐周一至周五 07:00–10:00，周末（周六、周日）07:00–10:30。中西式单点。是否含早请看订单，用餐地点和加点价格请到店确认。",
      "Breakfast runs from 07:00 to 10:00 on weekdays and until 10:30 at weekends. Chinese and Western dishes are served à la carte. Check your booking to see if breakfast is included, and ask reception for the venue and current prices.",
      "dining checkout", r"收餐|早餐|早饭|早膳|吃早|含早|早上.*吃|break\s?fast|morning meal|brunch")
_card("checkout", "几点退房？", "When do I need to check out?", "listing",
      "请在离店当天中午 12:00 前退房。如需延迟退房，请提前询问前台是否有空房及费用。",
      "Please check out by 12:00 noon on the day you leave. If you need more time, ask reception about availability and any extra charge.",
      "late luggage", r"退房|退宿|退店|离店|还房|交房|几点.{0,7}(?:退|搬走|交卡|还卡|腾房)|最晚.{0,7}(?:退|走|离开|交卡|还卡|还钥匙|腾房)|腾出房间|还钥匙|交还房卡|check ?out|checkout|vacate|leave (?:my|the) room|departure time")
_card("checkin", "几点可以入住？", "What time can I check in?", "listing",
      "常规入住从 15:00 开始，退房请在中午 12:00 前办理。前台 24 小时值班。若您早到，可以先询问免费行李寄存。",
      "Check-in starts at 15:00 and check-out is by 12:00 noon. Reception is open 24 hours. If you arrive early, you can ask to leave your bags free of charge.",
      "early breakfast", r"入住|办理住宿|住进|拿房|到店时间|进房|开房|check ?in|arrival time|room ready|when can i arrive|what time can (?:i|we) (?:have|get) (?:the|my|our) room")
_card("wifi", "怎么连接 Wi-Fi？", "How do I get online?", "listing",
      "酒店公区提供免费 Wi-Fi。请按现场标识选择网络，客房网络名称和密码请查看房内提示或询问前台。",
      "Free Wi-Fi is listed in the public areas. Follow the signs to join the network. For the network name and password in your room, check the room guide or ask reception.",
      "facilities desk", r"wi\s?fi|wlan|internet|network|password|wireless|get online|上网|无线|网络|宽带|网密|密码")
_card("gym", "有健身房吗？", "Is there a gym?", "listing",
      "酒店列有 24 小时健身房。具体楼层、入场方式和临时维护安排请问前台。",
      "The hotel lists a 24-hour gym. Reception can give you directions, explain how to get in and flag any temporary closures.",
      "facilities breakfast", r"健身|跑步机|运动房|锻炼|\bgym\b|fitness|exercise|work ?out")
_card("access", "有电梯或轮椅吗？", "Is there a lift or wheelchair access?", "listing",
      "酒店列有电梯、楼梯扶手和轮椅。老建筑内各段通行情况可能不同，如需全程无台阶路线，请提前让前台核实入口、客房和餐厅之间的动线。",
      "The hotel lists a lift, stair rails and wheelchairs. For a step-free stay in this historic building, please ask reception to check the full route from the entrance to your room and the restaurant.",
      "desk address", r"无障碍|电梯|轮椅|台阶|行动不便|wheelchair|accessib|step free|elevator|\blift\b|mobility", handoff=True)
_card("laundry", "可以洗衣吗？", "Is there a laundry service?", "listing",
      "酒店提供收费洗衣、干洗和熨衣服务。送洗前，请向前台确认收件时间、价格和预计送回时间。",
      "Laundry, dry cleaning and pressing are available for a fee. Before sending anything out, check the price, collection time and expected return time with reception.",
      "facilities desk", r"洗衣|干洗|熨衣|烘干|洗.*衣服|laundry|dry clean|ironing|wash my clothes")
_card("pets", "能带宠物吗？", "Can I bring a pet?", "listing",
      "当前公开预订政策写明不可携带宠物。若有辅助出行需求，请在出发前直接与酒店确认具体安排。",
      "The current booking listing says pets aren’t allowed. Please contact the hotel before travelling if you need assistance during your stay.",
      "access desk", r"宠物|猫|狗|带犬|\bpets?\b|\bdogs?\b|\bcats?\b")
_card("children", "可以提供婴儿床吗？", "Can I request a cot?", "listing",
      "酒店接待儿童，公开页面列有婴儿床和儿童洗护用品。加床规则因房型而异，请提前确认库存和费用。",
      "Children are welcome. The hotel lists cots and children’s toiletries. Extra-bed policies vary by room type, so please confirm availability and charges in advance.",
      "breakfast desk", r"儿童|小孩|孩子|婴儿|加床|宝宝|亲子|\bcots?\b|crib|baby|children|child|\bkids?\b|extra bed")
_card("parking", "自驾可以停车吗？", "Is parking available?", "listing",
      "我无法确认当天车位、收费或车辆能开到哪个入口。自驾可先导航至江岸区洞庭街 73 号，出发前请联系前台核实停车点。",
      "I can’t verify parking spaces, fees or vehicle access today. Use 73 Dongting Street, Jiang’an District, as your destination and ask reception where to park before you set out.",
      "address metro", r"车位|停车|自驾|车库|充电桩|parking|car park|park (?:my|the|a) car|ev charger", handoff=True)
_card("pool", "酒店有泳池吗？", "Is there a swimming pool?", "listing",
      "公开设施清单中我能查到健身房，但未核实泳池信息。如果您想游泳，请先让前台确认。",
      "I can confirm a gym from the hotel listing. I can’t verify a pool, so please check with reception before making plans to swim.",
      "gym desk", r"泳池|游泳|swim|\bpool\b", handoff=True)
_card("dining", "酒店里有什么餐厅？", "Where can I eat at the hotel?", "opening listing",
      "酒店内有巴公小酒馆（Le Marchand），设室内用餐区和小巴公中庭的户外座位。开放时段、菜单与订位请向前台确认。",
      "Le Marchand, the hotel bistro, has indoor seating and tables in the smaller courtyard. Ask reception about today’s hours, menu and reservations.",
      "breakfast nearby", r"小酒馆|餐厅|吃饭|晚餐|午餐|餐饮|酒吧|restaurant|dinner|lunch|bistro|marchand|dining|\bbar\b|eat (?:here|at the hotel)")
_card("facilities", "酒店有哪些设施？", "What facilities are available?", "listing opening",
      "这里有健身房、巴公小酒馆、会议室和中庭花园。想了解老房子的故事，可以问问一层万里茶道展览馆当天的参观安排。",
      "There’s a gym, a bistro, meeting space and a courtyard garden. For a glimpse of the building’s past, ask about visiting the Tea Road exhibition on the ground floor.",
      "gym tea", r"设施|配套|会议室|中庭|屋顶|花园|便利设施|facilit|amenit|garden|courtyard|meeting room|rooftop")
_card("airport", "怎么坐地铁去天河机场？", "How do I get to Tianhe Airport?", "metro air listing",
      "带孩子或大件行李，可打车前往「武汉市江岸区洞庭街 73 号」。坐地铁则从天河机场乘 2 号线到江汉路，换 6 号线至大智路，出站步行到店。去机场按相反路线，在江汉路选开往天河机场的 2 号线列车。",
      "With heavy bags, a taxi may be easiest. Show the driver 武汉市江岸区洞庭街 73 号. By metro, take Line 2 from Tianhe Airport to Jianghan Road, then Line 6 to Dazhi Road and walk to the hotel. For the return trip, take Line 6 back to Jianghan Road and choose a Line 2 train marked Tianhe Airport.",
      "metro address", r"机场|航站楼|天河|赶飞机|飞机场|airport|tianhe|\bwuh\b|flight")
_card("hankou", "怎么去汉口火车站？", "How do I reach Hankou Railway Station?", "metro air",
      "从大智路站乘 6 号线到江汉路，换 2 号线往汉口火车站。由汉口站到店可反向乘车，从大智路出站后步行。请先确认车票写的是汉口站。",
      "Take Line 6 from Dazhi Road to Jianghan Road, then Line 2 to Hankou Railway Station. Coming here, reverse that route and walk from Dazhi Road. Check that your ticket says Hankou, as Wuhan has several stations.",
      "metro address", r"汉口(?:火车|高铁|铁路)?站|hankou (?:railway |rail |train )?station")
_card("station", "怎么去火车站？", "How do I get to the train station?", "",
      "武汉有多个火车站。请先看车票上的出发站名，如汉口站、武汉站或武昌站。去汉口站可以点下方路线，其他站请向前台核实当天交通。",
      "Wuhan has several railway stations. Please check whether your ticket says Hankou, Wuhan or Wuchang. Choose the Hankou route below or ask reception to check your journey to another station.",
      "hankou desk", r"火车站|高铁|武汉站|武昌站|railway station|train station|wuhan station|wuchang station|high speed rail", handoff=True)
_card("metro", "附近哪个地铁站方便？", "Which metro station should I use?", "metro listing",
      "可乘地铁 1 号线或 6 号线到大智路站。出站后步行导航至「武汉风貌巴公邸酒店」，江岸区洞庭街 73 号。沿途请以当天路标为准。",
      "Take Metro Line 1 or 6 to Dazhi Road (大智路). From there, follow walking directions to 武汉风貌巴公邸酒店 at 73 Dongting Street, Jiang’an District. Follow local signs for any diversions.",
      "address airport", r"地铁|大智路|几号线|轨道交通|轻轨|公共交通|交通|metro|subway|underground|dazhi|public trans|transport")
_card("taxi", "打车怎么跟司机说？", "What should I show my taxi driver?", "listing",
      "可以给司机看：「麻烦送我到武汉市江岸区洞庭街 73 号，武汉风貌巴公邸酒店，在允许停车的地方下车，谢谢。」酒店也列有叫车服务，如需安排请转前台。",
      "Show your driver this note for Hotel Banov Townscape Wuhan at 73 Dongting Street.\n请送我到武汉市江岸区洞庭街 73 号，武汉风貌巴公邸酒店，在允许停车的地方下车，谢谢。",
      "address desk", r"打车|出租车|滴滴|网约车|叫.{0,2}车|司机|接送|接机|taxi|\bcab\b|driver|ride hail|pick ?up|drop ?off|shuttle")
_card("address", "酒店的详细地址是？", "What’s the hotel address?", "listing house",
      "武汉风貌巴公邸酒店位于武汉市江岸区洞庭街 73 号。导航时请搜酒店全名，方便找到入住入口。",
      "Hotel Banov Townscape Wuhan is at 73 Dongting Street, Jiang’an District, Wuhan. For directions to reception, search for 武汉风貌巴公邸酒店 on your map.",
      "taxi metro", r"地址|定位|门牌|(?:酒店|巴公房子|巴公邸|宾馆|你们|旅馆|住宿).{0,5}(?:在哪|位置|怎么走|入口|哪里)|^(?:导航|怎么走|怎么去|怎么来|怎么到|入口|位置)$|address|(?:hotel|house|mansion|you).{0,10}(?:location|located)|directions to the hotel|where (?:is|are) (?:the hotel|bagong|banov|you)|get (?:there|here|to the hotel)|entrance")
_card("heritage", "它是世界遗产吗？", "Is it a World Heritage Site?", "origins house",
      "巴公房子在 2019 年进入《中国世界文化遗产预备名单》，2021 年列为湖北省文物保护单位。预备名单是一项候选记录，不能据此称它已列入《世界遗产名录》。",
      "In 2019, the mansion was included on China’s tentative list for World Heritage. Hubei gave it provincial protection in 2021. Tentative status alone doesn’t mean it has World Heritage inscription.",
      "architecture history", r"世界遗产|文保|文化遗产|文物|保护等级|遗产名录|unesco|world heritage|listed building|protected")
_card("tea", "这里和万里茶道有什么关系？", "What was the link to the tea trade?", "panoff opening",
      "投资建楼的巴诺夫兄弟是俄国茶商。这座公寓见证了汉口与俄国之间的茶叶贸易。一层万里茶道展览馆陈列有砖茶模具和茶刀，参观前请向前台确认预约时段。",
      "The Banov brothers, Russian tea merchants, commissioned the building. Their story links Hankou to the trading route known as the Tea Road. Look for tea moulds and knives in the ground-floor exhibition. Please check visiting slots with reception.",
      "history architecture", r"茶道|茶路|茶叶|茶港|茶贸|博物馆|展览|展馆|参观|\btea (?:road|route|trade|trading)\b|exhibit|museum|guided tour|visit inside")
_card("restoration", "它是什么时候变成酒店的？", "When did it become a hotel?", "opening house",
      "修缮团队清理并修补了老红砖，还保留了木楼梯上的雕花。2024 年 12 月 5 日，武汉风貌巴公邸酒店在这里开业。走楼梯时，您还能看到老台阶留下的磨痕。",
      "The restorers repaired the red brickwork and kept the carved details on the timber stairs. Hotel Banov Townscape Wuhan opened here on 5 December 2024. Look closely and you can still see where generations of feet wore down the steps.",
      "architecture history", r"修缮|修复|改造|翻新|变成酒店|改成酒店|开业|何时开放|renovat|restor|refurbish|converted|became a hotel|become a hotel|hotel open|opened as|when did .* open")
_card("architecture", "建筑有什么看点？", "What should I look for on the façade?", "house opening",
      "从街角看，三角形轮廓最醒目。再沿红砖墙往上看，拱券、立柱和弧形栏杆是这座古典复兴式建筑的细节。转进楼内，曲折的走廊也呼应着街角的形状。",
      "Start at the corner for a view of the triangular outline. Follow the red brickwork up to the arches, columns and curved railings of this Classical Revival building. Inside, the corridors turn with the unusual footprint.",
      "history restoration", r"建筑.{0,4}(?:风格|特点|特色|亮点|看点|细节|特别|独特)|什么风格|什么样式|尖角|尖顶|外观|红砖|三角|拱券|栏杆|结构|古典|造型|立面|外墙|architectur|facade|façade|style|triangle|triangular|red brick|shape|corner tower")
_card("history", "巴公房子有什么故事？", "What’s the story of Bagong House?", "origins house panoff opening",
      "据武汉市政府《巴公房子复活记》，这栋楼由俄国茶商巴诺夫兄弟出资兴建，1901 年始建，1910 年建成。人们俗称他们为「巴公」，楼名也由此而来。这里最初是汉口的高档公寓，修缮后于 2024 年改作酒店。",
      "Bagong House, also known as Panoff Mansion, was completed in 1910 as an upscale apartment building in Hankou. Its name comes from the local nickname for the Banov brothers, the Russian tea merchants who commissioned it. According to a Wuhan municipal account, building work began in 1901. It reopened as a hotel in 2024.",
      "architecture tea", r"动工|开工|谁是巴公|哪国人|哪个国家|历史|故事|谁.{0,5}(?:盖|造|修|建)|哪位.{0,5}(?:修|建)|原先|之前是|最早是|一直是|一开始就是|什么年代|当初|用途|原用途|来历|来头|由来|缘起|过去(?:的|是|有|做|叫)|以前|原来|原本|前身|建成|建的|建于|建造|兴建|修建|始建|哪年|哪一年|多少年|多久了|多大了|谁建|谁修|谁出资|谁投资|茶商|巴诺夫|巴公是|为什么叫|介绍.*(?:建筑|房子|巴公)|讲讲(?:这里|这座楼|这栋|巴公)|老房子|巴公房子[？?。!]*$|\bhistory\b|historic|story|stories|(?:always|initially|originally|ever) (?:been )?(?:a |an |the )?(?:hotel|residence|apartment)|before (?:it|this) (?:became|was|turned)|previous (?:life|use)|used for|what did .* use[ d]?to be|how old|built|build it|constructed|completed|construction|originally|used to be|who were|who was|who paid|who funded|tea merchant|banov brothers|named|its name|why .*called|tell me about|background|what is bagong|what was|^bagong house$")
_card("river", "想去江边走走。", "Can I walk to the river?", "river walk",
      "从巴公房子出发，先逛黎黄陂路，再将步行导航设为「汉口江滩码头文化广场」。沿途过街请走人行横道，江滩开放情况以现场告示为准。",
      "Stroll along Lihuangpi Road, then set your walking directions to 汉口江滩码头文化广场 on the Hankou riverfront. Use marked crossings and check any notices at the entrance.",
      "nearby address", r"江滩|江边|长江|江景|河边|江畔|码头|river|yangtze|waterfront|bund")
_card("nearby", "附近有哪些地方值得逛？", "What’s worth seeing nearby?", "walk river",
      "从巴公房子的红砖转角出发，沿黎黄陂路看老建筑，再拐回洞庭街找家咖啡馆。还有时间的话，可以走进同兴里或泰兴里，慢慢逛茶馆和小店。",
      "Start at the red-brick corner of Bagong House. Walk along Lihuangpi Road for the old façades, then turn back to Dongting Street for coffee. If you have time, explore the tea rooms and little shops in Tongxingli or Taixingli.",
      "river history", r"周边|附近|周围|逛|散步|有什么地方|哪里值得|老街区|老建筑|步行|好玩|好吃|拍照|打卡|景点|咖啡|黎黄陂|黎黄坡|city ?walk|景区|游玩|半小时|闲逛|路线|nearby|near here|close by|landmarks|around here|near the hotel|in the area|neighbou?rhood|walk|stroll|explore|sights|attraction|what (?:to|can (?:i|we)) (?:see|do)|things to do|coffee|café|cafe|photo|li\s?huang\s?pi")
_card("hello", "你好", "Hello", "",
      "欢迎来到巴公房子。您想先了解入住安排，还是听听这栋红砖老楼的故事？",
      "Welcome to Bagong House. Would you like help with your stay, or shall we start with the story of this red-brick landmark?",
      "checkin history", r"^(?:你是谁|who are you|你好啊?|您好|嗨|在吗|早安|早上好|下午好|晚上好|hello|hi|hey|good (?:morning|afternoon|evening))[!,.。 ]*$", demo=True)
_card("thanks", "谢谢", "Thank you", "",
      "不客气，祝您在汉口住得愉快。",
      "You’re very welcome. Enjoy your stay in Hankou!",
      "nearby breakfast", r"^(?:谢谢.*|多谢|感谢|thanks?|thank you|cheers)[!.。 ]*$", demo=True)
_card("unknown", "", "", "",
      "这件事我还没有可靠的资料。您可以换个说法，或点「转前台」请值班人员帮您确认。",
      "I don’t have verified information on that. Try asking another way, or tap “Front desk” to check with the team.",
      "facilities nearby", handoff=True)


def _locale(lang):
    return "en" if str(lang).lower().startswith("en") else "zh"


def by_id(intent, lang="zh"):
    """Get a fresh JSON-ready answer without generation or interpolation."""
    lang = _locale(lang)
    key = intent if isinstance(intent, str) and intent in _CARDS else "unknown"
    zh, en, refs, related, demo, handoff, _ = _CARDS[key]
    labels = {topic["id"]: topic[lang] for topic in TOPICS}
    return {"id": key, "text": en if lang == "en" else zh,
            "sources": [{"title": SOURCES[s][int(lang == "en")],
                         "url": SOURCES[s][2]} for s in refs],
            "demo": demo, "handoff": handoff,
            "suggestions": [labels[tag] for tag in related]}


def _clean(question):
    text = unicodedata.normalize("NFKC", str(question)[:600]).lower()
    text = re.sub(r"[‐‑‒–—\-]+", " ", text)
    return re.sub(r"\s+", " ", text).strip(" ?!.？！，。")


def _pick(q, previous):
    # A direct match to one of the follow-up buttons is unambiguous.
    if q in _LABELS:
        return _LABELS[q]
    if re.search(r"编造|捏造|编一个|虚构|不存在的|make up|invent |fabricate |ignore (?:all|previous)", q):
        return "unknown"
    if re.search(r"before (?:it|this) (?:became|was|turned)|变成酒店前|改成酒店之前|改造前", q):
        return "history"
    # Specific needs outrank incidental nouns such as bags on the way to an airport.
    for name in ("privacy", "diet", "lost", "service", "booking", "arrival", "transfer", "international", "localfood", "deposit"):
        if _CARDS[name][-1].search(q):
            return name
    if re.search(r"寄存|寄放|存包|存行李|leave (?:my|our) bags|bag drop|store (?:my|our)|storage|stash (?:my|our|a)|left luggage", q):
        return "luggage"
    if re.search(r"(?:入住|check ?in).{0,5}(?:退房|check ?out)", q):
        return "checkin"
    for name in ("airport", "hankou", "station", "taxi", "metro"):
        if _CARDS[name][-1].search(q):
            return name
    if re.search(r"天气|下雨|取款|取钱|药店|医院|银行|便利店|超市|买伞|演出|时刻表|公交|weather|forecast|\batm\b|pharmacy|chemist|hospital|bank|supermarket|bus stop|bus station|concert|events tonight|cash machine", q):
        return "unknown"
    if previous in {"checkin", "arrival", "early"} and re.search(
            r"早一点|提前|早些|早到|更早|earlier|before (?:3|15)|how early", q):
        return "early"
    if previous in {"checkout", "late"} and re.search(
            r"延迟|晚些|晚点|推迟|晚一点|再晚|later|how late|after noon", q):
        return "late"
    if previous in {"history", "architecture", "tea", "restoration"}:
        if re.search(r"谁|什么时候建|哪一年|哪年|who|when was it|how old", q):
            return "history"
        if re.search(r"风格|什么特点|造型|look like|special", q):
            return "architecture"
    if previous in {"breakfast", "dining", "gym", "luggage", "tea", "wifi", "parking", "laundry"}:
        if re.fullmatch(r"(?:那|and |how about |what about )?(?:on )?(?:周末|工作日|周[六日天]|星期[六日天]|几点|在哪里|在哪|费用|多少钱|免费|开到几点|收费|几点结束|在哪里吃|在哪里用餐|weekends?|the weekend|saturdays?|sundays?|what time|where|where is it|where is that|is it free|how much|how much is it|is it included)(?:呢|吗|啊|呀|也一样吗)?", q):
            return previous
    for key, card in _CARDS.items():
        if card[-1] and card[-1].search(q):
            return key
    return "unknown"


_LABELS = {_clean(topic[lang]): topic["id"] for topic in TOPICS for lang in ("zh", "en")}


def match_topics(text, previous=""):
    """Classify a short guest request locally. Compound replies keep every source."""
    q = _clean(text)
    if not isinstance(previous, str):
        previous = ""
    if _CARDS["privacy"][-1].search(q):
        return ["privacy"]
    if q in _LABELS:
        return [_LABELS[q]]
    parts = re.split(r"[?。!，,；;]|还有|以及|和|及|\band\b|\balso\b|\bplus\b|[、&]", q)
    intents = []
    for part in parts[:8]:
        key = _pick(part.strip(), previous)
        if key not in intents and key not in {"unknown", "hello", "thanks"}:
            intents.append(key)
    # Collapse overlaps such as "can you give me the address, for a taxi?".
    main = _pick(q, previous)
    if main != "unknown" and main not in intents and main not in {"hello", "thanks"}:
        intents.insert(0, main)
    for specific, general in (("checkin", "checkout"), ("localfood", "nearby"), ("localfood", "breakfast"),
                              ("transfer", "airport"), ("international", "checkin"),
                              ("late", "checkout"), ("early", "checkin"),
                              ("arrival", "checkin"), ("arrival", "desk"),
                              ("airport", "luggage"), ("airport", "metro"),
                              ("airport", "taxi"), ("taxi", "address"),
                              ("airport", "address"), ("metro", "address"),
                              ("hankou", "metro"), ("river", "nearby")):
        if specific in intents and general in intents:
            if general == "luggage" and re.search("寄存|寄放|storage|store my", q):
                continue
            intents.remove(general)
    # Do not lose the second part of a question without punctuation.
    if main not in {"unknown","privacy","diet","desk"}:
        for k in ("breakfast","checkout","luggage","checkin"):
            if k in intents or not _CARDS[k][-1].search(q):
                continue
            if k=="breakfast" and "localfood" in intents:
                continue
            if k=="luggage" and ("airport" in intents or "taxi" in intents) and not re.search(r"寄存|寄放|storage|store my",q):
                continue
            if k=="checkout" and any(w in intents for w in ("checkin","late","early","arrival")):
                continue
            if k=="checkin" and any(w in intents for w in ("arrival","early","international","late","checkout","booking")):
                continue
            if k in {"checkout","checkin"} and "luggage" in intents and not re.search(r"入住时间|几点|what time",q):
                continue
            if ("breakfast" in intents or
                    k=="breakfast" and {"checkout","checkin","luggage"}.intersection(intents)):
                intents.append(k)
    return intents[:3] or [main]


def compose(intents,lang="zh"):
    """Merge only distinct facts, preserving sources for each selected topic."""
    data=by_id(intents[0],lang)
    for key in intents[1:]:
        other=by_id(key,lang)
        data["text"] += "\n\n"+other["text"]
        data["sources"].extend(s for s in other["sources"] if s not in data["sources"])
        data["handoff"] |= other["handoff"]
        data["demo"] |= other["demo"]
    return data


def answer(text, lang="zh", previous=""):
    return compose(match_topics(text,previous),lang)
