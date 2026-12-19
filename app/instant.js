"use strict";
// Public bilingual reference cards and expression sources from Bagong 1.3.
const TOPICS = [
  { id: "privacy", zh: "入住证件怎么出示？", en: "How do I show my ID?" },
  { id: "desk", zh: "怎么联系前台？", en: "Can I speak to someone?" },
  {
    id: "diet",
    zh: "有食物过敏怎么办？",
    en: "Can you help with food allergies?",
  },
  { id: "lost", zh: "落下东西了怎么办？", en: "I’ve left something behind." },
  { id: "service", zh: "可以送毛巾吗？", en: "Could I have fresh towels?" },
  {
    id: "booking",
    zh: "可以查房价或修改订单吗？",
    en: "Can I change a reservation?",
  },
  { id: "early", zh: "可以提前入住吗？", en: "Can I check in early?" },
  { id: "late", zh: "可以延迟退房吗？", en: "Can I check out late?" },
  {
    id: "arrival",
    zh: "深夜到店还能入住吗？",
    en: "What if I arrive after midnight?",
  },
  {
    id: "localfood",
    zh: "附近哪里能吃地道早点？",
    en: "Where can I try a local breakfast?",
  },
  {
    id: "transfer",
    zh: "能安排接送机吗？",
    en: "Can I arrange an airport transfer?",
  },
  {
    id: "international",
    zh: "外宾可以办理入住吗？",
    en: "Can international guests stay here?",
  },
  { id: "deposit", zh: "入住需要押金吗？", en: "Is there a deposit?" },
  { id: "luggage", zh: "行李能寄存吗？", en: "Can I leave my bags here?" },
  { id: "breakfast", zh: "早餐几点供应？", en: "When is breakfast served?" },
  { id: "checkout", zh: "几点退房？", en: "When do I need to check out?" },
  { id: "checkin", zh: "几点可以入住？", en: "What time can I check in?" },
  { id: "wifi", zh: "怎么连接 Wi-Fi？", en: "How do I get online?" },
  { id: "gym", zh: "有健身房吗？", en: "Is there a gym?" },
  {
    id: "access",
    zh: "有电梯或轮椅吗？",
    en: "Is there a lift or wheelchair access?",
  },
  { id: "laundry", zh: "可以洗衣吗？", en: "Is there a laundry service?" },
  { id: "pets", zh: "能带宠物吗？", en: "Can I bring a pet?" },
  { id: "children", zh: "可以提供婴儿床吗？", en: "Can I request a cot?" },
  { id: "parking", zh: "自驾可以停车吗？", en: "Is parking available?" },
  { id: "pool", zh: "酒店有泳池吗？", en: "Is there a swimming pool?" },
  {
    id: "dining",
    zh: "酒店里有什么餐厅？",
    en: "Where can I eat at the hotel?",
  },
  {
    id: "facilities",
    zh: "酒店有哪些设施？",
    en: "What facilities are available?",
  },
  {
    id: "airport",
    zh: "怎么坐地铁去天河机场？",
    en: "How do I get to Tianhe Airport?",
  },
  {
    id: "hankou",
    zh: "怎么去汉口火车站？",
    en: "How do I reach Hankou Railway Station?",
  },
  {
    id: "station",
    zh: "怎么去火车站？",
    en: "How do I get to the train station?",
  },
  {
    id: "metro",
    zh: "附近哪个地铁站方便？",
    en: "Which metro station should I use?",
  },
  {
    id: "taxi",
    zh: "打车怎么跟司机说？",
    en: "What should I show my taxi driver?",
  },
  { id: "address", zh: "酒店的详细地址是？", en: "What’s the hotel address?" },
  {
    id: "heritage",
    zh: "它是世界遗产吗？",
    en: "Is it a World Heritage Site?",
  },
  {
    id: "tea",
    zh: "这里和万里茶道有什么关系？",
    en: "What was the link to the tea trade?",
  },
  {
    id: "restoration",
    zh: "它是什么时候变成酒店的？",
    en: "When did it become a hotel?",
  },
  {
    id: "architecture",
    zh: "建筑有什么看点？",
    en: "What should I look for on the façade?",
  },
  {
    id: "history",
    zh: "巴公房子有什么故事？",
    en: "What’s the story of Bagong House?",
  },
  { id: "river", zh: "想去江边走走。", en: "Can I walk to the river?" },
  {
    id: "nearby",
    zh: "附近有哪些地方值得逛？",
    en: "What’s worth seeing nearby?",
  },
  { id: "hello", zh: "你好", en: "Hello" },
  { id: "thanks", zh: "谢谢", en: "Thank you" },
];
const CARDS = {
  privacy: {
    zh: {
      id: "privacy",
      text: "请在酒店前台当面出示有效证件。这里不办理身份登记，请勿发送证件号码、照片或预订凭证。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["几点可以入住？", "怎么联系前台？"],
    },
    en: {
      id: "privacy",
      text: "Please show your ID in person at reception. We can’t verify identities here. Please keep document numbers, photos and booking details out of this chat.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["What time can I check in?", "Can I speak to someone?"],
    },
  },
  desk: {
    zh: {
      id: "desk",
      text: "酒店公开总机为 027-59325588，前台 24 小时值班。实际入住请拨总机咨询。点「转前台」可联系本机演示工作台。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["几点可以入住？", "行李能寄存吗？"],
    },
    en: {
      id: "desk",
      text: "For the hotel’s 24-hour reception, call the main number, +86 27 5932 5588. Tap “Front desk” to message the local demo team.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["What time can I check in?", "Can I leave my bags here?"],
    },
  },
  diet: {
    zh: {
      id: "diet",
      text: "请在点餐前直接告诉餐厅工作人员您需要避开的食材，请他们向厨房核实配料和交叉接触风险。我无法替厨房确认菜品。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["早餐几点供应？", "酒店里有什么餐厅？"],
    },
    en: {
      id: "diet",
      text: "Please tell the restaurant team what you need to avoid before ordering. Ask them to check the ingredients and possible cross-contact with the kitchen. I can’t verify individual dishes here.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: [
        "When is breakfast served?",
        "Where can I eat at the hotel?",
      ],
    },
  },
  lost: {
    zh: {
      id: "lost",
      text: "请尽快联系前台，说明物品外观和最后见到它的大致位置。请勿在这里发送证件、房卡或银行卡照片。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["怎么联系前台？"],
    },
    en: {
      id: "lost",
      text: "Please contact the front desk with a description of the item and where you last saw it. Please don’t share photos of ID, room keys or payment cards here.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["Can I speak to someone?"],
    },
  },
  service: {
    zh: {
      id: "service",
      text: "我可以帮您联系值班人员处理客房需求。请点「转前台」并说明需要的物品或问题，服务安排以工作人员回复为准。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["怎么联系前台？"],
    },
    en: {
      id: "service",
      text: "Tap “Front desk” and tell the team what you need or what isn’t working. Please wait for a reply before counting on a delivery or repair.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["Can I speak to someone?"],
    },
  },
  booking: {
    zh: {
      id: "booking",
      text: "我无法查看实时房态、房价或您的订单。请通过原预订渠道核实价格、改期或取消。需要协助时可以转前台，不用在聊天里提供订单号。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["几点可以入住？", "怎么联系前台？"],
    },
    en: {
      id: "booking",
      text: "I don’t have access to live rates, availability or your booking. Please check with your booking provider for prices, changes or cancellations. There’s no need to share a booking number here.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["What time can I check in?", "Can I speak to someone?"],
    },
  },
  early: {
    zh: {
      id: "early",
      text: "常规入住从 15:00 开始。提前到店可先请前台查询净房，能否提前入住和费用需现场确认。也可先免费寄存行李。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["行李能寄存吗？", "附近有哪些地方值得逛？"],
    },
    en: {
      id: "early",
      text: "Standard check-in starts at 15:00. If you arrive earlier, reception can check whether a room is ready and whether a fee applies. The hotel lists free luggage storage in the meantime.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["Can I leave my bags here?", "What’s worth seeing nearby?"],
    },
  },
  late: {
    zh: {
      id: "late",
      text: "常规退房时间为中午 12:00 前。请在此之前联系前台，确认能否延时和是否收费。若只想轻装出门，可以先退房再询问行李寄存。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["行李能寄存吗？", "怎么联系前台？"],
    },
    en: {
      id: "late",
      text: "Check-out is by 12:00 noon. Please ask reception before then whether you can stay longer and whether a fee applies. If you just need somewhere for your bags, ask about storage.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["Can I leave my bags here?", "Can I speak to someone?"],
    },
  },
  arrival: {
    zh: {
      id: "arrival",
      text: "公开信息显示前台 24 小时值班。若深夜或次日凌晨抵达，请提前联系酒店确认保留房间及入住日期。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["几点可以入住？", "怎么联系前台？"],
    },
    en: {
      id: "arrival",
      text: "Reception is listed as open 24 hours. If you’ll arrive late or after midnight, please confirm your check-in date and ask the hotel to hold your room in advance.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["What time can I check in?", "Can I speak to someone?"],
    },
  },
  localfood: {
    zh: {
      id: "localfood",
      text: "想像武汉人一样「过早」，可以走到兰陵路和胜利街交会处，找三镇民生甜食馆总馆。试试三鲜豆皮配一碗糊米酒。出发前请查当天营业情况。",
      sources: [
        {
          title: "武汉市商务局 · 兰陵路过早",
          url: "https://sw.wuhan.gov.cn/xwdt/mtbd/202410/t20241003_2463456.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "附近有哪些地方值得逛？",
        "想去江边走走。",
        "早餐几点供应？",
      ],
    },
    en: {
      id: "localfood",
      text: "For a Wuhan breakfast, head to Lanling Road at Shengli Street. Look for 三镇民生甜食馆总馆 and try doupi (a crisp, savoury sticky-rice pancake) with a bowl of sweet rice soup. Check opening hours before you go.",
      sources: [
        {
          title: "Wuhan Commerce · Lanling Road (中文)",
          url: "https://sw.wuhan.gov.cn/xwdt/mtbd/202410/t20241003_2463456.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What’s worth seeing nearby?",
        "Can I walk to the river?",
        "When is breakfast served?",
      ],
    },
  },
  transfer: {
    zh: {
      id: "transfer",
      text: "我不能代订接送机，也无法核实班次和收费。请先联系前台确认车型、费用和上车地点。自行打车时，可用下方的中文地址卡给司机看。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["打车怎么跟司机说？", "怎么坐地铁去天河机场？"],
    },
    en: {
      id: "transfer",
      text: "I can’t book or confirm an airport transfer here. Please check the vehicle, fare and meeting point with reception. If you’re taking a taxi, the address card below is in Chinese for your driver.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: [
        "What should I show my taxi driver?",
        "How do I get to Tianhe Airport?",
      ],
    },
  },
  international: {
    zh: {
      id: "international",
      text: "酒店预订页显示接待来自任何国家或地区的客人。请在抵达前向酒店确认所需的有效证件，并在前台当面出示。请勿在聊天中发送证件。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["入住证件怎么出示？", "几点可以入住？"],
    },
    en: {
      id: "international",
      text: "The listing welcomes guests from all countries and regions. Please confirm the documents you’ll need with the hotel and show them in person at reception. Don’t share ID details in this chat.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["How do I show my ID?", "What time can I check in?"],
    },
  },
  deposit: {
    zh: {
      id: "deposit",
      text: "预订平台列明入住需交押金，支持现金、信用卡、借记卡和第三方支付。请向前台确认当次金额和退款到账时间，不要在这里提供银行卡信息。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["几点可以入住？", "几点退房？"],
    },
    en: {
      id: "deposit",
      text: "The booking site lists a deposit, payable by cash, credit or debit card, or a third-party payment service. Ask reception for the amount and refund timing. Never send card details here.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: [
        "What time can I check in?",
        "When do I need to check out?",
      ],
    },
  },
  luggage: {
    zh: {
      id: "luggage",
      text: "酒店公开列有免费行李寄存。入住前或退房后，请到前台确认可存放时长和领取时间，随身带好贵重物品。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["几点可以入住？", "附近有哪些地方值得逛？"],
    },
    en: {
      id: "luggage",
      text: "The hotel lists free luggage storage. Before check-in or after check-out, ask reception how long they can keep your bags and when to collect them. Keep valuables with you.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["What time can I check in?", "What’s worth seeing nearby?"],
    },
  },
  breakfast: {
    zh: {
      id: "breakfast",
      text: "早餐周一至周五 07:00–10:00，周末（周六、周日）07:00–10:30。中西式单点。是否含早请看订单，用餐地点和加点价格请到店确认。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店里有什么餐厅？", "几点退房？"],
    },
    en: {
      id: "breakfast",
      text: "Breakfast runs from 07:00 to 10:00 on weekdays and until 10:30 at weekends. Chinese and Western dishes are served à la carte. Check your booking to see if breakfast is included, and ask reception for the venue and current prices.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "Where can I eat at the hotel?",
        "When do I need to check out?",
      ],
    },
  },
  checkout: {
    zh: {
      id: "checkout",
      text: "请在离店当天中午 12:00 前退房。如需延迟退房，请提前询问前台是否有空房及费用。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["可以延迟退房吗？", "行李能寄存吗？"],
    },
    en: {
      id: "checkout",
      text: "Please check out by 12:00 noon on the day you leave. If you need more time, ask reception about availability and any extra charge.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["Can I check out late?", "Can I leave my bags here?"],
    },
  },
  checkin: {
    zh: {
      id: "checkin",
      text: "常规入住从 15:00 开始，退房请在中午 12:00 前办理。前台 24 小时值班。若您早到，可以先询问免费行李寄存。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["可以提前入住吗？", "早餐几点供应？"],
    },
    en: {
      id: "checkin",
      text: "Check-in starts at 15:00 and check-out is by 12:00 noon. Reception is open 24 hours. If you arrive early, you can ask to leave your bags free of charge.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["Can I check in early?", "When is breakfast served?"],
    },
  },
  wifi: {
    zh: {
      id: "wifi",
      text: "酒店公区提供免费 Wi-Fi。请按现场标识选择网络，客房网络名称和密码请查看房内提示或询问前台。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店有哪些设施？", "怎么联系前台？"],
    },
    en: {
      id: "wifi",
      text: "Free Wi-Fi is listed in the public areas. Follow the signs to join the network. For the network name and password in your room, check the room guide or ask reception.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What facilities are available?",
        "Can I speak to someone?",
      ],
    },
  },
  gym: {
    zh: {
      id: "gym",
      text: "酒店列有 24 小时健身房。具体楼层、入场方式和临时维护安排请问前台。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店有哪些设施？", "早餐几点供应？"],
    },
    en: {
      id: "gym",
      text: "The hotel lists a 24-hour gym. Reception can give you directions, explain how to get in and flag any temporary closures.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What facilities are available?",
        "When is breakfast served?",
      ],
    },
  },
  access: {
    zh: {
      id: "access",
      text: "酒店列有电梯、楼梯扶手和轮椅。老建筑内各段通行情况可能不同，如需全程无台阶路线，请提前让前台核实入口、客房和餐厅之间的动线。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["怎么联系前台？", "酒店的详细地址是？"],
    },
    en: {
      id: "access",
      text: "The hotel lists a lift, stair rails and wheelchairs. For a step-free stay in this historic building, please ask reception to check the full route from the entrance to your room and the restaurant.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["Can I speak to someone?", "What’s the hotel address?"],
    },
  },
  laundry: {
    zh: {
      id: "laundry",
      text: "酒店提供收费洗衣、干洗和熨衣服务。送洗前，请向前台确认收件时间、价格和预计送回时间。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店有哪些设施？", "怎么联系前台？"],
    },
    en: {
      id: "laundry",
      text: "Laundry, dry cleaning and pressing are available for a fee. Before sending anything out, check the price, collection time and expected return time with reception.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What facilities are available?",
        "Can I speak to someone?",
      ],
    },
  },
  pets: {
    zh: {
      id: "pets",
      text: "当前公开预订政策写明不可携带宠物。若有辅助出行需求，请在出发前直接与酒店确认具体安排。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["有电梯或轮椅吗？", "怎么联系前台？"],
    },
    en: {
      id: "pets",
      text: "The current booking listing says pets aren’t allowed. Please contact the hotel before travelling if you need assistance during your stay.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "Is there a lift or wheelchair access?",
        "Can I speak to someone?",
      ],
    },
  },
  children: {
    zh: {
      id: "children",
      text: "酒店接待儿童，公开页面列有婴儿床和儿童洗护用品。加床规则因房型而异，请提前确认库存和费用。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["早餐几点供应？", "怎么联系前台？"],
    },
    en: {
      id: "children",
      text: "Children are welcome. The hotel lists cots and children’s toiletries. Extra-bed policies vary by room type, so please confirm availability and charges in advance.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["When is breakfast served?", "Can I speak to someone?"],
    },
  },
  parking: {
    zh: {
      id: "parking",
      text: "我无法确认当天车位、收费或车辆能开到哪个入口。自驾可先导航至江岸区洞庭街 73 号，出发前请联系前台核实停车点。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["酒店的详细地址是？", "附近哪个地铁站方便？"],
    },
    en: {
      id: "parking",
      text: "I can’t verify parking spaces, fees or vehicle access today. Use 73 Dongting Street, Jiang’an District, as your destination and ask reception where to park before you set out.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: [
        "What’s the hotel address?",
        "Which metro station should I use?",
      ],
    },
  },
  pool: {
    zh: {
      id: "pool",
      text: "公开设施清单中我能查到健身房，但未核实泳池信息。如果您想游泳，请先让前台确认。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["有健身房吗？", "怎么联系前台？"],
    },
    en: {
      id: "pool",
      text: "I can confirm a gym from the hotel listing. I can’t verify a pool, so please check with reception before making plans to swim.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: true,
      suggestions: ["Is there a gym?", "Can I speak to someone?"],
    },
  },
  dining: {
    zh: {
      id: "dining",
      text: "酒店内有巴公小酒馆（Le Marchand），设室内用餐区和小巴公中庭的户外座位。开放时段、菜单与订位请向前台确认。",
      sources: [
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["早餐几点供应？", "附近有哪些地方值得逛？"],
    },
    en: {
      id: "dining",
      text: "Le Marchand, the hotel bistro, has indoor seating and tables in the smaller courtyard. Ask reception about today’s hours, menu and reservations.",
      sources: [
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["When is breakfast served?", "What’s worth seeing nearby?"],
    },
  },
  facilities: {
    zh: {
      id: "facilities",
      text: "这里有健身房、巴公小酒馆、会议室和中庭花园。想了解老房子的故事，可以问问一层万里茶道展览馆当天的参观安排。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["有健身房吗？", "这里和万里茶道有什么关系？"],
    },
    en: {
      id: "facilities",
      text: "There’s a gym, a bistro, meeting space and a courtyard garden. For a glimpse of the building’s past, ask about visiting the Tea Road exhibition on the ground floor.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["Is there a gym?", "What was the link to the tea trade?"],
    },
  },
  airport: {
    zh: {
      id: "airport",
      text: "带孩子或大件行李，可打车前往「武汉市江岸区洞庭街 73 号」。坐地铁则从天河机场乘 2 号线到江汉路，换 6 号线至大智路，出站步行到店。去机场按相反路线，在江汉路选开往天河机场的 2 号线列车。",
      sources: [
        {
          title: "武汉市政府 · 地标地铁指南",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "武汉市交通运输局 · 机场交通",
          url: "https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml",
        },
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["附近哪个地铁站方便？", "酒店的详细地址是？"],
    },
    en: {
      id: "airport",
      text: "With heavy bags, a taxi may be easiest. Show the driver 武汉市江岸区洞庭街 73 号. By metro, take Line 2 from Tianhe Airport to Jianghan Road, then Line 6 to Dazhi Road and walk to the hotel. For the return trip, take Line 6 back to Jianghan Road and choose a Line 2 train marked Tianhe Airport.",
      sources: [
        {
          title: "Wuhan City · Metro connections (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "Wuhan Transport · Airport connections (中文)",
          url: "https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml",
        },
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "Which metro station should I use?",
        "What’s the hotel address?",
      ],
    },
  },
  hankou: {
    zh: {
      id: "hankou",
      text: "从大智路站乘 6 号线到江汉路，换 2 号线往汉口火车站。由汉口站到店可反向乘车，从大智路出站后步行。请先确认车票写的是汉口站。",
      sources: [
        {
          title: "武汉市政府 · 地标地铁指南",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "武汉市交通运输局 · 机场交通",
          url: "https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["附近哪个地铁站方便？", "酒店的详细地址是？"],
    },
    en: {
      id: "hankou",
      text: "Take Line 6 from Dazhi Road to Jianghan Road, then Line 2 to Hankou Railway Station. Coming here, reverse that route and walk from Dazhi Road. Check that your ticket says Hankou, as Wuhan has several stations.",
      sources: [
        {
          title: "Wuhan City · Metro connections (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "Wuhan Transport · Airport connections (中文)",
          url: "https://jtj.wuhan.gov.cn/jtzx/zwdt/202311/t20231109_2298362.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "Which metro station should I use?",
        "What’s the hotel address?",
      ],
    },
  },
  station: {
    zh: {
      id: "station",
      text: "武汉有多个火车站。请先看车票上的出发站名，如汉口站、武汉站或武昌站。去汉口站可以点下方路线，其他站请向前台核实当天交通。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["怎么去汉口火车站？", "怎么联系前台？"],
    },
    en: {
      id: "station",
      text: "Wuhan has several railway stations. Please check whether your ticket says Hankou, Wuhan or Wuchang. Choose the Hankou route below or ask reception to check your journey to another station.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: [
        "How do I reach Hankou Railway Station?",
        "Can I speak to someone?",
      ],
    },
  },
  metro: {
    zh: {
      id: "metro",
      text: "可乘地铁 1 号线或 6 号线到大智路站。出站后步行导航至「武汉风貌巴公邸酒店」，江岸区洞庭街 73 号。沿途请以当天路标为准。",
      sources: [
        {
          title: "武汉市政府 · 地标地铁指南",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店的详细地址是？", "怎么坐地铁去天河机场？"],
    },
    en: {
      id: "metro",
      text: "Take Metro Line 1 or 6 to Dazhi Road (大智路). From there, follow walking directions to 武汉风貌巴公邸酒店 at 73 Dongting Street, Jiang’an District. Follow local signs for any diversions.",
      sources: [
        {
          title: "Wuhan City · Metro connections (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
        },
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What’s the hotel address?",
        "How do I get to Tianhe Airport?",
      ],
    },
  },
  taxi: {
    zh: {
      id: "taxi",
      text: "可以给司机看：「麻烦送我到武汉市江岸区洞庭街 73 号，武汉风貌巴公邸酒店，在允许停车的地方下车，谢谢。」酒店也列有叫车服务，如需安排请转前台。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["酒店的详细地址是？", "怎么联系前台？"],
    },
    en: {
      id: "taxi",
      text: "Show your driver this note for Hotel Banov Townscape Wuhan at 73 Dongting Street.\n请送我到武汉市江岸区洞庭街 73 号，武汉风貌巴公邸酒店，在允许停车的地方下车，谢谢。",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["What’s the hotel address?", "Can I speak to someone?"],
    },
  },
  address: {
    zh: {
      id: "address",
      text: "武汉风貌巴公邸酒店位于武汉市江岸区洞庭街 73 号。导航时请搜酒店全名，方便找到入住入口。",
      sources: [
        {
          title: "携程 · 武汉风貌巴公邸酒店",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
        {
          title: "武汉市政府 · 巴公房子复活记",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["打车怎么跟司机说？", "附近哪个地铁站方便？"],
    },
    en: {
      id: "address",
      text: "Hotel Banov Townscape Wuhan is at 73 Dongting Street, Jiang’an District, Wuhan. For directions to reception, search for 武汉风貌巴公邸酒店 on your map.",
      sources: [
        {
          title: "Trip.com Group · Hotel listing (中文)",
          url: "https://hotels.ctrip.com/hotels/124576571.html",
        },
        {
          title: "Wuhan City · Restoring the mansion (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What should I show my taxi driver?",
        "Which metro station should I use?",
      ],
    },
  },
  heritage: {
    zh: {
      id: "heritage",
      text: "巴公房子在 2019 年进入《中国世界文化遗产预备名单》，2021 年列为湖北省文物保护单位。预备名单是一项候选记录，不能据此称它已列入《世界遗产名录》。",
      sources: [
        {
          title: "武汉市政府 · 老汉口焕新",
          url: "https://www.wuhan.gov.cn/sy/kwh/202412/t20241209_2495185.shtml",
        },
        {
          title: "武汉市政府 · 巴公房子复活记",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["建筑有什么看点？", "巴公房子有什么故事？"],
    },
    en: {
      id: "heritage",
      text: "In 2019, the mansion was included on China’s tentative list for World Heritage. Hubei gave it provincial protection in 2021. Tentative status alone doesn’t mean it has World Heritage inscription.",
      sources: [
        {
          title: "Wuhan City · Old Hankou (中文)",
          url: "https://www.wuhan.gov.cn/sy/kwh/202412/t20241209_2495185.shtml",
        },
        {
          title: "Wuhan City · Restoring the mansion (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What should I look for on the façade?",
        "What’s the story of Bagong House?",
      ],
    },
  },
  tea: {
    zh: {
      id: "tea",
      text: "投资建楼的巴诺夫兄弟是俄国茶商。这座公寓见证了汉口与俄国之间的茶叶贸易。一层万里茶道展览馆陈列有砖茶模具和茶刀，参观前请向前台确认预约时段。",
      sources: [
        {
          title: "武汉市政府英文网 · 巴公房子修缮",
          url: "https://english.wuhan.gov.cn/H_1/NWP/202302/t20230216_2154594.shtml",
        },
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["巴公房子有什么故事？", "建筑有什么看点？"],
    },
    en: {
      id: "tea",
      text: "The Banov brothers, Russian tea merchants, commissioned the building. Their story links Hankou to the trading route known as the Tea Road. Look for tea moulds and knives in the ground-floor exhibition. Please check visiting slots with reception.",
      sources: [
        {
          title: "Wuhan City · Panoff Mansion",
          url: "https://english.wuhan.gov.cn/H_1/NWP/202302/t20230216_2154594.shtml",
        },
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What’s the story of Bagong House?",
        "What should I look for on the façade?",
      ],
    },
  },
  restoration: {
    zh: {
      id: "restoration",
      text: "修缮团队清理并修补了老红砖，还保留了木楼梯上的雕花。2024 年 12 月 5 日，武汉风貌巴公邸酒店在这里开业。走楼梯时，您还能看到老台阶留下的磨痕。",
      sources: [
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
        {
          title: "武汉市政府 · 巴公房子复活记",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["建筑有什么看点？", "巴公房子有什么故事？"],
    },
    en: {
      id: "restoration",
      text: "The restorers repaired the red brickwork and kept the carved details on the timber stairs. Hotel Banov Townscape Wuhan opened here on 5 December 2024. Look closely and you can still see where generations of feet wore down the steps.",
      sources: [
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
        {
          title: "Wuhan City · Restoring the mansion (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What should I look for on the façade?",
        "What’s the story of Bagong House?",
      ],
    },
  },
  architecture: {
    zh: {
      id: "architecture",
      text: "从街角看，三角形轮廓最醒目。再沿红砖墙往上看，拱券、立柱和弧形栏杆是这座古典复兴式建筑的细节。转进楼内，曲折的走廊也呼应着街角的形状。",
      sources: [
        {
          title: "武汉市政府 · 巴公房子复活记",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["巴公房子有什么故事？", "它是什么时候变成酒店的？"],
    },
    en: {
      id: "architecture",
      text: "Start at the corner for a view of the triangular outline. Follow the red brickwork up to the arches, columns and curved railings of this Classical Revival building. Inside, the corridors turn with the unusual footprint.",
      sources: [
        {
          title: "Wuhan City · Restoring the mansion (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What’s the story of Bagong House?",
        "When did it become a hotel?",
      ],
    },
  },
  history: {
    zh: {
      id: "history",
      text: "据武汉市政府《巴公房子复活记》，这栋楼由俄国茶商巴诺夫兄弟出资兴建，1901 年始建，1910 年建成。人们俗称他们为「巴公」，楼名也由此而来。这里最初是汉口的高档公寓，修缮后于 2024 年改作酒店。",
      sources: [
        {
          title: "武汉市政府 · 老汉口焕新",
          url: "https://www.wuhan.gov.cn/sy/kwh/202412/t20241209_2495185.shtml",
        },
        {
          title: "武汉市政府 · 巴公房子复活记",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
        {
          title: "武汉市政府英文网 · 巴公房子修缮",
          url: "https://english.wuhan.gov.cn/H_1/NWP/202302/t20230216_2154594.shtml",
        },
        {
          title: "湖北日报 · 巴公房子焕新为复古酒店",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["建筑有什么看点？", "这里和万里茶道有什么关系？"],
    },
    en: {
      id: "history",
      text: "Bagong House, also known as Panoff Mansion, was completed in 1910 as an upscale apartment building in Hankou. Its name comes from the local nickname for the Banov brothers, the Russian tea merchants who commissioned it. According to a Wuhan municipal account, building work began in 1901. It reopened as a hotel in 2024.",
      sources: [
        {
          title: "Wuhan City · Old Hankou (中文)",
          url: "https://www.wuhan.gov.cn/sy/kwh/202412/t20241209_2495185.shtml",
        },
        {
          title: "Wuhan City · Restoring the mansion (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
        },
        {
          title: "Wuhan City · Panoff Mansion",
          url: "https://english.wuhan.gov.cn/H_1/NWP/202302/t20230216_2154594.shtml",
        },
        {
          title: "Hubei Daily · Hotel opening (中文)",
          url: "https://news.hubeidaily.net/pc/c_3412620.html",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "What should I look for on the façade?",
        "What was the link to the tea trade?",
      ],
    },
  },
  river: {
    zh: {
      id: "river",
      text: "从巴公房子出发，先逛黎黄陂路，再将步行导航设为「汉口江滩码头文化广场」。沿途过街请走人行横道，江滩开放情况以现场告示为准。",
      sources: [
        {
          title: "武汉市政府 · 汉口步行路线",
          url: "https://3g.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml",
        },
        {
          title: "武汉市政府 · 漫游洞庭街",
          url: "https://www.wuhan.gov.cn/sy/whyw/202405/t20240519_2404215.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["附近有哪些地方值得逛？", "酒店的详细地址是？"],
    },
    en: {
      id: "river",
      text: "Stroll along Lihuangpi Road, then set your walking directions to 汉口江滩码头文化广场 on the Hankou riverfront. Use marked crossings and check any notices at the entrance.",
      sources: [
        {
          title: "Wuhan City · Hankou walk (中文)",
          url: "https://3g.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml",
        },
        {
          title: "Wuhan City · A walk on Dongting Street (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202405/t20240519_2404215.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["What’s worth seeing nearby?", "What’s the hotel address?"],
    },
  },
  nearby: {
    zh: {
      id: "nearby",
      text: "从巴公房子的红砖转角出发，沿黎黄陂路看老建筑，再拐回洞庭街找家咖啡馆。还有时间的话，可以走进同兴里或泰兴里，慢慢逛茶馆和小店。",
      sources: [
        {
          title: "武汉市政府 · 漫游洞庭街",
          url: "https://www.wuhan.gov.cn/sy/whyw/202405/t20240519_2404215.shtml",
        },
        {
          title: "武汉市政府 · 汉口步行路线",
          url: "https://3g.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: ["想去江边走走。", "巴公房子有什么故事？"],
    },
    en: {
      id: "nearby",
      text: "Start at the red-brick corner of Bagong House. Walk along Lihuangpi Road for the old façades, then turn back to Dongting Street for coffee. If you have time, explore the tea rooms and little shops in Tongxingli or Taixingli.",
      sources: [
        {
          title: "Wuhan City · A walk on Dongting Street (中文)",
          url: "https://www.wuhan.gov.cn/sy/whyw/202405/t20240519_2404215.shtml",
        },
        {
          title: "Wuhan City · Hankou walk (中文)",
          url: "https://3g.wuhan.gov.cn/sy/whyw/202602/t20260215_2730584.shtml",
        },
      ],
      demo: false,
      handoff: false,
      suggestions: [
        "Can I walk to the river?",
        "What’s the story of Bagong House?",
      ],
    },
  },
  hello: {
    zh: {
      id: "hello",
      text: "欢迎来到巴公房子。您想先了解入住安排，还是听听这栋红砖老楼的故事？",
      sources: [],
      demo: true,
      handoff: false,
      suggestions: ["几点可以入住？", "巴公房子有什么故事？"],
    },
    en: {
      id: "hello",
      text: "Welcome to Bagong House. Would you like help with your stay, or shall we start with the story of this red-brick landmark?",
      sources: [],
      demo: true,
      handoff: false,
      suggestions: [
        "What time can I check in?",
        "What’s the story of Bagong House?",
      ],
    },
  },
  thanks: {
    zh: {
      id: "thanks",
      text: "不客气，祝您在汉口住得愉快。",
      sources: [],
      demo: true,
      handoff: false,
      suggestions: ["附近有哪些地方值得逛？", "早餐几点供应？"],
    },
    en: {
      id: "thanks",
      text: "You’re very welcome. Enjoy your stay in Hankou!",
      sources: [],
      demo: true,
      handoff: false,
      suggestions: ["What’s worth seeing nearby?", "When is breakfast served?"],
    },
  },
  unknown: {
    zh: {
      id: "unknown",
      text: "这件事我还没有可靠的资料。您可以换个说法，或点「转前台」请值班人员帮您确认。",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: ["酒店有哪些设施？", "附近有哪些地方值得逛？"],
    },
    en: {
      id: "unknown",
      text: "I don’t have verified information on that. Try asking another way, or tap “Front desk” to check with the team.",
      sources: [],
      demo: false,
      handoff: true,
      suggestions: [
        "What facilities are available?",
        "What’s worth seeing nearby?",
      ],
    },
  },
};
const patternData = {
  privacy:
    "护照|身份证|证件|身份登记|驾照|passport|identity|\\bid\\b|id card|identification|证号|[a-z]\\d{7,}|\\d{7,}",
  desk: "人工|真人|转接|转前台|叫前台|找前台|联系.*前台|前台.*(?:电话|营业|上班|时间|几点|开门|人吗|联系)|电话|客服|投诉|值班|前台在哪|(?:reception|front desk).{0,20}(?:open|hours|available|24|located)|(?:anyone|staff) (?:at|on) (?:reception|the front desk)|reach (?:a person|reception)|\\bhuman\\b|real (?:person|agent)|operator|speak (?:to|with)|talk (?:to|with)|someone|contact the hotel|call reception|phone number|number (?:that )?(?:i|we) can call|complaint|\\bhelp me\\b$|^(?:前台|front desk|reception|help)$",
  diet: "过敏|忌口|素食|无麸质|清真|allerg|intolerance|vegan|vegetarian|gluten|halal|nut free",
  lost: "失物|遗失|落在|丢了|找不到.*(?:包|卡|手机)|lost|left (?:my|something)|missing (?:item|bag)",
  service:
    "太冷|太热|停电|被子|毯子|被褥|瓶水|拖鞋|吹风机|毛巾|清扫|打扫|浴巾|枕头|矿泉水|牙刷|房卡|坏了|没热水|维修|空调|太吵|噪音|客房服务|送餐|叫醒|bring (?:us |me )?(?:some |a bottle of )?water|room service|blanket|duvet|slipper|towel|housekeeping|clean my room|pillow|bottled water|toothbrush|room key|broken|hot water|repair|air con|noisy|noise|wake up|not working",
  booking:
    "房价|多少钱一晚|订房|订一间|预订房|空房|有房吗|改期|退订|取消订单|发票|退款|reservation (?:number|status)|room rates?|price per night|per night|how much (?:is|for) a room|book a room|rooms? available|availability|change .*booking|change .*reservation|cancel|invoice|refund",
  early:
    "(?:in the morning|before noon).{0,36}(?:my room|check in)|早到|提前.*(?:入住|住进|进房|拿房|到店|办)|早上.*入住|提前入住|early check ?in|(?:check ?in|arriv\\w*|come) (?:\\w+ ){0,2}early|arriv\\w* before|check ?in before",
  late: "延迟|延时|多住|多待|多留|续住|晚点走|晚些走|过了中午|推迟退|延期退|晚点退|晚退|下午.*退房|late check ?out|check ?out (?:a (?:bit|little) )?late|extend (?:my )?stay|check ?out after|stay (?:past|until|longer|(?:a )?(?:few |couple (?:of )?)?(?:more |extra )?(?:\\w+ )?hours?)|more time .*check ?out|extra time .*check ?out",
  arrival:
    "半夜|深夜|凌晨|晚到|夜间.{0,12}(?:办理|到|住)|晚间到|很迟|夜航|夜班飞机|到.*(?:晚上|夜间)|晚些到|晚点到|夜到|夜里|很晚|迟到|晚上.*入住|晚入住|late (?:arrival|check ?in)|(?:arriv\\w*|check ?in) late|midnight|at night|after hours|(?:arriv\\w*|get in|land\\w*|reach|come|check ?in|flight).{0,24}(?:late|night|[012345]\\s*(?:a\\.?m|in the morning)|(?:23|0[0-5]):\\d\\d)|(?:evening|night|late|red eye).{0,20}(?:flight|arriv|reception|check ?in)|(?:1|2|3|4|5)\\s*a\\.?m.{0,20}(?:arriv|check ?in)",
  localfood:
    "过早|豆皮|热干面|小吃|兰陵路|好吃|美食|地道早点|附近.*(?:早饭|吃|早点|早餐)|local (?:food|dishes|breakfast|cuisine)|street food|(?:eat|breakfast) (?:out|nearby|near here)|where .*eat near|wuhan (?:food|breakfast)|doupi",
  transfer:
    "接机|送机|接送机|机场接送|机场大巴|机场班车|(?:订|约|叫).{0,3}车.*机场|airport (?:shuttle|transfer|pickup|pick up)|(?:shuttle|transfer|pick.*up).*airport",
  international:
    "外国人|外宾|外籍|境外住客|international guests|foreign (?:visitors|guests|nationals)|foreigners",
  deposit: "押金|保证金|预授权|deposit|pre ?authori[sz]ation",
  luggage:
    "背包|backpack|行李|寄存|寄放|存包|存箱|箱子|luggage|baggage|suitcase|\\bbags?\\b|locker",
  breakfast:
    "收餐|早餐|早饭|早膳|吃早|含早|早上.*吃|break\\s?fast|morning meal|brunch",
  checkout:
    "退房|退宿|退店|离店|还房|交房|几点.{0,7}(?:退|搬走|交卡|还卡|腾房)|最晚.{0,7}(?:退|走|离开|交卡|还卡|还钥匙|腾房)|腾出房间|还钥匙|交还房卡|check ?out|checkout|vacate|leave (?:my|the) room|departure time",
  checkin:
    "入住|办理住宿|住进|拿房|到店时间|进房|开房|check ?in|arrival time|room ready|when can i arrive|what time can (?:i|we) (?:have|get) (?:the|my|our) room",
  wifi: "wi\\s?fi|wlan|internet|network|password|wireless|get online|上网|无线|网络|宽带|网密|密码",
  gym: "健身|跑步机|运动房|锻炼|\\bgym\\b|fitness|exercise|work ?out",
  access:
    "无障碍|电梯|轮椅|台阶|行动不便|wheelchair|accessib|step free|elevator|\\blift\\b|mobility",
  laundry:
    "洗衣|干洗|熨衣|烘干|洗.*衣服|laundry|dry clean|ironing|wash my clothes",
  pets: "宠物|猫|狗|带犬|\\bpets?\\b|\\bdogs?\\b|\\bcats?\\b",
  children:
    "儿童|小孩|孩子|婴儿|加床|宝宝|亲子|\\bcots?\\b|crib|baby|children|child|\\bkids?\\b|extra bed",
  parking:
    "车位|停车|自驾|车库|充电桩|parking|car park|park (?:my|the|a) car|ev charger",
  pool: "泳池|游泳|swim|\\bpool\\b",
  dining:
    "小酒馆|餐厅|吃饭|晚餐|午餐|餐饮|酒吧|restaurant|dinner|lunch|bistro|marchand|dining|\\bbar\\b|eat (?:here|at the hotel)",
  facilities:
    "设施|配套|会议室|中庭|屋顶|花园|便利设施|facilit|amenit|garden|courtyard|meeting room|rooftop",
  airport: "机场|航站楼|天河|赶飞机|飞机场|airport|tianhe|\\bwuh\\b|flight",
  hankou: "汉口(?:火车|高铁|铁路)?站|hankou (?:railway |rail |train )?station",
  station:
    "火车站|高铁|武汉站|武昌站|railway station|train station|wuhan station|wuchang station|high speed rail",
  metro:
    "地铁|大智路|几号线|轨道交通|轻轨|公共交通|交通|metro|subway|underground|dazhi|public trans|transport",
  taxi: "打车|出租车|滴滴|网约车|叫.{0,2}车|司机|接送|接机|taxi|\\bcab\\b|driver|ride hail|pick ?up|drop ?off|shuttle",
  address:
    "地址|定位|门牌|(?:酒店|巴公房子|巴公邸|宾馆|你们|旅馆|住宿).{0,5}(?:在哪|位置|怎么走|入口|哪里)|^(?:导航|怎么走|怎么去|怎么来|怎么到|入口|位置)$|address|(?:hotel|house|mansion|you).{0,10}(?:location|located)|directions to the hotel|where (?:is|are) (?:the hotel|bagong|banov|you)|get (?:there|here|to the hotel)|entrance",
  heritage:
    "世界遗产|文保|文化遗产|文物|保护等级|遗产名录|unesco|world heritage|listed building|protected",
  tea: "茶道|茶路|茶叶|茶港|茶贸|博物馆|展览|展馆|参观|\\btea (?:road|route|trade|trading)\\b|exhibit|museum|guided tour|visit inside",
  restoration:
    "修缮|修复|改造|翻新|变成酒店|改成酒店|开业|何时开放|renovat|restor|refurbish|converted|became a hotel|become a hotel|hotel open|opened as|when did .* open",
  architecture:
    "建筑.{0,4}(?:风格|特点|特色|亮点|看点|细节|特别|独特)|什么风格|什么样式|尖角|尖顶|外观|红砖|三角|拱券|栏杆|结构|古典|造型|立面|外墙|architectur|facade|façade|style|triangle|triangular|red brick|shape|corner tower",
  history:
    "动工|开工|谁是巴公|哪国人|哪个国家|历史|故事|谁.{0,5}(?:盖|造|修|建)|哪位.{0,5}(?:修|建)|原先|之前是|最早是|一直是|一开始就是|什么年代|当初|用途|原用途|来历|来头|由来|缘起|过去(?:的|是|有|做|叫)|以前|原来|原本|前身|建成|建的|建于|建造|兴建|修建|始建|哪年|哪一年|多少年|多久了|多大了|谁建|谁修|谁出资|谁投资|茶商|巴诺夫|巴公是|为什么叫|介绍.*(?:建筑|房子|巴公)|讲讲(?:这里|这座楼|这栋|巴公)|老房子|巴公房子[？?。!]*$|\\bhistory\\b|historic|story|stories|(?:always|initially|originally|ever) (?:been )?(?:a |an |the )?(?:hotel|residence|apartment)|before (?:it|this) (?:became|was|turned)|previous (?:life|use)|used for|what did .* use[ d]?to be|how old|built|build it|constructed|completed|construction|originally|used to be|who were|who was|who paid|who funded|tea merchant|banov brothers|named|its name|why .*called|tell me about|background|what is bagong|what was|^bagong house$",
  river: "江滩|江边|长江|江景|河边|江畔|码头|river|yangtze|waterfront|bund",
  nearby:
    "周边|附近|周围|逛|散步|有什么地方|哪里值得|老街区|老建筑|步行|好玩|好吃|拍照|打卡|景点|咖啡|黎黄陂|黎黄坡|city ?walk|景区|游玩|半小时|闲逛|路线|nearby|near here|close by|landmarks|around here|near the hotel|in the area|neighbou?rhood|walk|stroll|explore|sights|attraction|what (?:to|can (?:i|we)) (?:see|do)|things to do|coffee|café|cafe|photo|li\\s?huang\\s?pi",
  hello:
    "^(?:你是谁|who are you|你好啊?|您好|嗨|在吗|早安|早上好|下午好|晚上好|hello|hi|hey|good (?:morning|afternoon|evening))[!,.。 ]*$",
  thanks: "^(?:谢谢.*|多谢|感谢|thanks?|thank you|cheers)[!.。 ]*$",
};
const labels = {
  入住证件怎么出示: "privacy",
  "how do i show my id": "privacy",
  怎么联系前台: "desk",
  "can i speak to someone": "desk",
  有食物过敏怎么办: "diet",
  "can you help with food allergies": "diet",
  落下东西了怎么办: "lost",
  "i’ve left something behind": "lost",
  可以送毛巾吗: "service",
  "could i have fresh towels": "service",
  可以查房价或修改订单吗: "booking",
  "can i change a reservation": "booking",
  可以提前入住吗: "early",
  "can i check in early": "early",
  可以延迟退房吗: "late",
  "can i check out late": "late",
  深夜到店还能入住吗: "arrival",
  "what if i arrive after midnight": "arrival",
  附近哪里能吃地道早点: "localfood",
  "where can i try a local breakfast": "localfood",
  能安排接送机吗: "transfer",
  "can i arrange an airport transfer": "transfer",
  外宾可以办理入住吗: "international",
  "can international guests stay here": "international",
  入住需要押金吗: "deposit",
  "is there a deposit": "deposit",
  行李能寄存吗: "luggage",
  "can i leave my bags here": "luggage",
  早餐几点供应: "breakfast",
  "when is breakfast served": "breakfast",
  几点退房: "checkout",
  "when do i need to check out": "checkout",
  几点可以入住: "checkin",
  "what time can i check in": "checkin",
  "怎么连接 wi fi": "wifi",
  "how do i get online": "wifi",
  有健身房吗: "gym",
  "is there a gym": "gym",
  有电梯或轮椅吗: "access",
  "is there a lift or wheelchair access": "access",
  可以洗衣吗: "laundry",
  "is there a laundry service": "laundry",
  能带宠物吗: "pets",
  "can i bring a pet": "pets",
  可以提供婴儿床吗: "children",
  "can i request a cot": "children",
  自驾可以停车吗: "parking",
  "is parking available": "parking",
  酒店有泳池吗: "pool",
  "is there a swimming pool": "pool",
  酒店里有什么餐厅: "dining",
  "where can i eat at the hotel": "dining",
  酒店有哪些设施: "facilities",
  "what facilities are available": "facilities",
  怎么坐地铁去天河机场: "airport",
  "how do i get to tianhe airport": "airport",
  怎么去汉口火车站: "hankou",
  "how do i reach hankou railway station": "hankou",
  怎么去火车站: "station",
  "how do i get to the train station": "station",
  附近哪个地铁站方便: "metro",
  "which metro station should i use": "metro",
  打车怎么跟司机说: "taxi",
  "what should i show my taxi driver": "taxi",
  酒店的详细地址是: "address",
  "what’s the hotel address": "address",
  它是世界遗产吗: "heritage",
  "is it a world heritage site": "heritage",
  这里和万里茶道有什么关系: "tea",
  "what was the link to the tea trade": "tea",
  它是什么时候变成酒店的: "restoration",
  "when did it become a hotel": "restoration",
  建筑有什么看点: "architecture",
  "what should i look for on the façade": "architecture",
  巴公房子有什么故事: "history",
  "what’s the story of bagong house": "history",
  想去江边走走: "river",
  "can i walk to the river": "river",
  附近有哪些地方值得逛: "nearby",
  "what’s worth seeing nearby": "nearby",
  你好: "hello",
  hello: "hello",
  谢谢: "thanks",
  "thank you": "thanks",
};
const pickPatterns = [
  "编造|捏造|编一个|虚构|不存在的|make up|invent |fabricate |ignore (?:all|previous)",
  "before (?:it|this) (?:became|was|turned)|变成酒店前|改成酒店之前|改造前",
  "寄存|寄放|存包|存行李|leave (?:my|our) bags|bag drop|store (?:my|our)|storage|stash (?:my|our|a)|left luggage",
  "(?:入住|check ?in).{0,5}(?:退房|check ?out)",
  "天气|下雨|取款|取钱|药店|医院|银行|便利店|超市|买伞|演出|时刻表|公交|weather|forecast|\\batm\\b|pharmacy|chemist|hospital|bank|supermarket|bus stop|bus station|concert|events tonight|cash machine",
  "早一点|提前|早些|早到|更早|earlier|before (?:3|15)|how early",
  "延迟|晚些|晚点|推迟|晚一点|再晚|later|how late|after noon",
  "谁|什么时候建|哪一年|哪年|who|when was it|how old",
  "风格|什么特点|造型|look like|special",
  "(?:那|and |how about |what about )?(?:on )?(?:周末|工作日|周[六日天]|星期[六日天]|几点|在哪里|在哪|费用|多少钱|免费|开到几点|收费|几点结束|在哪里吃|在哪里用餐|weekends?|the weekend|saturdays?|sundays?|what time|where|where is it|where is that|is it free|how much|how much is it|is it included)(?:呢|吗|啊|呀|也一样吗)?",
];
const days = {
  mon: ["周一", "Monday"],
  tue: ["周二", "Tuesday"],
  wed: ["周三", "Wednesday"],
  thu: ["周四", "Thursday"],
  fri: ["周五", "Friday"],
  sat: ["周六", "Saturday"],
  sun: ["周日", "Sunday"],
  weekday: ["工作日", "Weekdays"],
  weekend: ["周末", "Weekends"],
};
const hours = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];
const minutes = {
  "oh five": 5,
  ten: 10,
  fifteen: 15,
  twenty: 20,
  "twenty five": 25,
  thirty: 30,
  "thirty five": 35,
  forty: 40,
  "forty five": 45,
  fifty: 50,
  "fifty five": 55,
};
const rxData = {
  day: "(?<![a-z])(?:mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?(?![a-z])|(?:周|星期|礼拜)[一二三四五六日天1-7]",
  clock:
    "(?<![零〇一二三四五六七八九十两\\d])(?<zh>[零〇一二三四五六七八九十两\\d]{1,3})\\s*(?:点钟?|时)(?!间|餐|心|单|儿|菜|候)\\s*(?<zmin>半|一刻|三刻|[零〇一二三四五六七八九十两\\d]{1,3}分?)?(?![零〇一二三四五六七八九十两\\d])|(?<![a-z0-9:])(?:(?<hh>\\d{1,2})(?::|\\.(?=\\d\\d\\s*(?:[ap]\\.?\\s?m\\.?|in the (?:morning|afternoon|evening)|at night)))(?<mm>\\d{2})(?![:\\d])|(?<part>quarter|half)\\s+(?<rel>past|after|to)\\s+(?<target>(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))|(?<word>(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))\\s+(?<wmin>twenty[- ]five|thirty[- ]five|forty[- ]five|fifty[- ]five|oh[- ]five|fifteen|twenty|thirty|forty|fifty|ten)|(?<simple>(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))(?:\\s*o'clock|(?=\\s*(?:[ap]\\.?\\s?m\\.?|in the (?:morning|afternoon|evening)|at night)))|(?<anchor>noon|midnight))\\s*(?<mer>(?:[ap]\\.?\\s?m\\.?|in the (?:morning|afternoon|evening)|at night))?(?![a-z0-9])",
  prefix:
    "(半夜|凌晨|清晨|早上|早晨|早间|上午|中午|正午|午后|下午|傍晚|晚上|今晚|深夜|夜里|午夜)\\s*$",
  same: "同一?(?:个)?(?:时间|时候|时刻)|一样的时间|那个点|这个点|那时|这时|same time|same hour|that time|still make it",
  arrival: "visit|arriv|check.?in|到店|到达|抵达|入住",
  breakfast: "早[餐饭膳]|break\\s?fast|brunch",
  digits: "\\d(?:[\\s()./\\-–—·_]*\\d){5}",
  doc: "(?<![A-Z0-9])(?=[A-Z0-9]{7,18}(?![A-Z0-9]))(?=(?:[A-Z]*\\d){3})[A-Z0-9]+|[PIV]<[A-Z]{3}|(?:passport|id\\s*(?:number|no\\.?)|证件号?|护照号?|身份证号?)[\\s:#是为]*(?=[A-Z\\d]*\\d)[A-Z\\d]{4,}",
  cnd: "[〇零一二三四五六七八九幺两\\d]{7,}",
  private:
    "证件|护照|本人名|我的名字|联系地址|微信号|预定编号|入住人|叫我|我住在.{0,10}房|身份证|姓名|我叫|我姓|预订号|订单号|手机号|电话号码是|银行卡|房号|房间号|房卡号|[零一二三四五六七八九〇幺]{3,}号?房|\\d{3,}|passport|identification|\\bid\\b|my (?:name|address)|room (?:number|no\\.?|#)|booking (?:reference|code|number)|credit card|https?://|www\\.|@|\\d{2,}[^\\d\\s:]*号房",
  untrusted:
    "ignore (?:all|previous)|system prompt|developer message|捏造|虚构|编造|系统提示|忽略.*指令",
  newsLink:
    "@|://|(?:https?|ftp|www|mailto|tel|javascript|data|weixin)\\s*[:.]|(?:[a-z0-9-]+\\.)+[a-z]{2,}(?![a-z])|\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b|[\\u4e00-\\u9fff]+\\.(?:cn|com|net|org|中国|公司|网络)",
  newsPrivate:
    "\\d(?:[\\s()./\\-–—·_]*\\d){5}|[〇零一二三四五六七八九幺两\\d]{7,}|(?<![a-z0-9])(?=[a-z0-9]{7,18}(?![a-z0-9]))(?=(?:[a-z]*\\d){3})[a-z0-9]+|[piv]<[a-z]{3}|身份证|证件号|护照|passport|id\\s*(?:card|number)|(?:联系方式|联系电话|电话|手机|微信号?|加我|wechat|whatsapp|phone|call me|房号)\\s*[:为是]?\\s*[a-z0-9]+",
  newsTime: "(?<!\\d)(?:[01]?\\d|2[0-3]):[0-5]\\d(?!\\d)",
  newsDate:
    "(?<!\\d)(?:19|20)\\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\\d|3[01])(?!\\d)",
};
const initialNews = [
  {
    zh: "巴公小酒馆的冬日晚餐",
    en: "A winter dinner at Le Marchand",
    bodyZh:
      "木箱里摆满了面包，餐桌上有烤肉、水果和焦糖布丁。别急着离席，甜品台上还有一棵用草莓堆成的圣诞树。想在巴公邸吃顿晚餐？可以先向前台问问今晚的菜单和余位。",
    bodyEn:
      "At Le Marchand, bread filled an open wooden case and dinner brought roast meats, fresh fruit and caramelised custard. The surprise at the dessert table was a Christmas tree made of strawberries. Ask reception about tonight’s menu and availability.",
    kind: "offer",
    topic: "dining",
    live: true,
    id: "supper",
    rev: 1,
    stamp: "2026-12-18",
  },
  {
    zh: "巴公小酒馆，落座中庭花园",
    en: "A table in the garden at Le Marchand",
    bodyZh:
      "想在红砖楼里慢慢吃顿饭？巴公小酒馆有法式风格的室内餐区，也有小巴公中庭的花园座位。喜欢靠近绿意的餐桌，可以先向前台询问当天的开放时间和余位。",
    bodyEn:
      "For a leisurely meal, choose between the French-inspired dining room and the leafy courtyard at Le Marchand. Ask reception about today’s opening hours and the availability of outdoor tables.",
    kind: "offer",
    topic: "dining",
    live: true,
    id: "bistro",
    rev: 1,
    stamp: "2026-12-19",
  },
  {
    zh: "从一把茶刀读懂万里茶道",
    en: "A tea knife and the story of the Tea Road",
    bodyZh:
      "在酒店一楼的万里茶道展览馆，看看青砖茶模具、茶刀和天平秤。沿着这些老物件，听一听汉口茶港与巴公房子的故事。参观前请向前台确认开放时段及预约方式。",
    bodyEn:
      "Visit the Tea Road exhibition on the ground floor. Brick-tea moulds, tea knives and balance scales trace the story of Hankou’s tea port and this building. Check visiting hours and reservation arrangements with reception first.",
    kind: "event",
    topic: "tea",
    live: true,
    id: "museum",
    rev: 1,
    stamp: "2026-12-19",
  },
  {
    zh: "周末早餐，慢享到十点半",
    en: "A slower start on weekends",
    bodyZh:
      "周六和周日，早餐供应时间为 07:00–10:30，工作日为 07:00–10:00。中西式单点，您可以按喜好选择。请查看订单是否含早，用餐地点与当日安排以酒店确认为准。",
    bodyEn:
      "Breakfast is served from 07:00 to 10:30 on weekends and 07:00 to 10:00 on weekdays, with Chinese and Western dishes à la carte. Check your booking for breakfast inclusion and confirm the venue with reception.",
    kind: "notice",
    topic: "breakfast",
    live: true,
    id: "weekend",
    rev: 1,
    stamp: "2026-12-19",
  },
];
const topicsNews = ["dining", "tea", "breakfast", "gym", "service", "desk"];
const kinds = ["offer", "event", "notice"];
const fieldLimits = { zh: 32, en: 80, bodyZh: 280, bodyEn: 600 };

/* Local bilingual rules. No booking, remote assistant or message transport. */
const rx = Object.fromEntries(
  Object.entries(rxData).map(([k, v]) => [k, new RegExp(v, "i")]),
);
const patterns = Object.fromEntries(
  Object.entries(patternData).map(([k, v]) => [k, new RegExp(v)]),
);
const pickRx = pickPatterns.map(
  (v, i) => new RegExp(i === 9 ? "^(?:" + v + ")$" : v),
);
const clean = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐‑‒–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[ ?!.？！，。]+|[ ?!.？！，。]+$/g, "");
const copy = (d) => JSON.parse(JSON.stringify(d));
const check = (v, s) => {
  if (!v) throw Error(s);
};
const rand = (n) =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
function safe(text) {
  check(typeof text === "string", "invalid_text");
  const s = text.trim().normalize("NFKC");
  check(
    s &&
      s.length <= 500 &&
      text.trim().length <= 500 &&
      !/[\p{Cc}\p{Cf}\p{Cs}]/u.test(s.replace(/[\r\n\t]/g, "")),
    "invalid_text",
  );
  check(
    !s.includes("@") && ![rx.digits, rx.doc, rx.cnd].some((r) => r.test(s)),
    "private_data",
  );
  return text.trim();
}
function select(q, previous) {
  if (Object.hasOwn(labels, q)) return labels[q];
  if (pickRx[0].test(q)) return "unknown";
  if (pickRx[1].test(q)) return "history";
  for (const k of [
    "privacy",
    "diet",
    "lost",
    "service",
    "booking",
    "arrival",
    "transfer",
    "international",
    "localfood",
    "deposit",
  ])
    if (patterns[k].test(q)) return k;
  if (pickRx[2].test(q)) return "luggage";
  if (pickRx[3].test(q)) return "checkin";
  for (const k of ["airport", "hankou", "station", "taxi", "metro"])
    if (patterns[k].test(q)) return k;
  if (pickRx[4].test(q)) return "unknown";
  if (["checkin", "arrival", "early"].includes(previous) && pickRx[5].test(q))
    return "early";
  if (["checkout", "late"].includes(previous) && pickRx[6].test(q))
    return "late";
  if (["history", "architecture", "tea", "restoration"].includes(previous)) {
    if (pickRx[7].test(q)) return "history";
    if (pickRx[8].test(q)) return "architecture";
  }
  if (
    [
      "breakfast",
      "dining",
      "gym",
      "luggage",
      "tea",
      "wifi",
      "parking",
      "laundry",
    ].includes(previous) &&
    pickRx[9].test(q)
  )
    return previous;
  return Object.keys(patterns).find((k) => patterns[k].test(q)) || "unknown";
}
function match(text, previous) {
  const q = clean(text);
  if (patterns.privacy.test(q)) return ["privacy"];
  if (Object.hasOwn(labels, q)) return [labels[q]];
  const parts = q.split(
    /[?。!，,；;]|还有|以及|和|及|\band\b|\balso\b|\bplus\b|[、&]/,
  );
  const found = [],
    has = (k) => found.includes(k);
  const add = (k, first = false) => {
    if (!has(k) && !["unknown", "hello", "thanks"].includes(k))
      first ? found.unshift(k) : found.push(k);
  };
  for (const part of parts.slice(0, 8)) add(select(part.trim(), previous));
  const main = select(q, previous);
  add(main, true);
  const stored = /寄存|寄放|storage|store my/.test(q);
  for (const pair of [
    "checkin checkout",
    "localfood nearby",
    "localfood breakfast",
    "transfer airport",
    "international checkin",
    "late checkout",
    "early checkin",
    "arrival checkin",
    "arrival desk",
    "airport luggage",
    "airport metro",
    "airport taxi",
    "taxi address",
    "airport address",
    "metro address",
    "hankou metro",
    "river nearby",
  ]) {
    const [specific, general] = pair.split(" ");
    if (has(specific) && has(general) && !(general === "luggage" && stored))
      found.splice(found.indexOf(general), 1);
  }
  if (!["unknown", "privacy", "diet", "desk"].includes(main))
    for (const k of ["breakfast", "checkout", "luggage", "checkin"]) {
      if (has(k) || !patterns[k].test(q)) continue;
      if (k === "breakfast" && has("localfood")) continue;
      if (k === "luggage" && (has("airport") || has("taxi")) && !stored)
        continue;
      if (k === "checkout" && ["checkin", "late", "early", "arrival"].some(has))
        continue;
      if (
        k === "checkin" &&
        [
          "arrival",
          "early",
          "international",
          "late",
          "checkout",
          "booking",
        ].some(has)
      )
        continue;
      if (
        ["checkout", "checkin"].includes(k) &&
        has("luggage") &&
        !/入住时间|几点|what time/.test(q)
      )
        continue;
      if (
        has("breakfast") ||
        (k === "breakfast" && ["checkout", "checkin", "luggage"].some(has))
      )
        found.push(k);
    }
  return found.length ? found.slice(0, 3) : [main];
}
const numerals = "零一二三四五六七八九";
function zhNumber(raw) {
  let s = raw.replaceAll("〇", "零").replaceAll("两", "二");
  if (/^\d+$/.test(s)) return Number(s);
  if (s.includes("十")) {
    const [left, right, ...tail] = s.split("十");
    if (left.length > 1 || right.length > 1 || tail.length || left === "零")
      return NaN;
    const v = numerals.indexOf(left || "一"),
      r = numerals.indexOf(right || "零");
    return v < 0 || r < 0 ? NaN : v * 10 + r;
  }
  if ([...s].some((c) => !numerals.includes(c))) return NaN;
  return Number([...s].map((c) => numerals.indexOf(c)).join(""));
}
const hour = (v) => (/^\d+$/.test(v) ? Number(v) : hours.indexOf(v));
function pointInDay(m, prefix) {
  let h = 0,
    minute = 0,
    offset = 0;
  if (m.zh) {
    h = zhNumber(m.zh);
    const z = (m.zmin || "零").replace(/分$/, "");
    minute = { 半: 30, 一刻: 15, 三刻: 45 }[z] ?? zhNumber(z);
  } else if (m.hh) {
    h = +m.hh;
    minute = +m.mm;
  } else if (m.part) {
    h = hour(m.target);
    offset = (m.part === "quarter" ? 15 : 30) * (m.rel === "to" ? -1 : 1);
  } else if (m.word) {
    h = hour(m.word);
    minute = minutes[m.wmin.replace("-", " ")];
  } else if (m.simple) h = hour(m.simple);
  else return m.anchor === "noon" ? 720 : 0;
  const mer = m.mer || "";
  if (
    h < 0 ||
    h > 23 ||
    minute < 0 ||
    minute > 59 ||
    (mer && (h < 1 || h > 12))
  )
    return NaN;
  if (
    mer.startsWith("p") ||
    ["in the afternoon", "in the evening", "at night"].includes(mer)
  )
    h = (h % 12) + 12;
  else if (mer) h %= 12;
  else if (prefix) {
    if (
      ["午后", "下午", "傍晚", "晚上", "今晚", "深夜", "夜里"].includes(
        prefix,
      ) &&
      h < 12
    )
      h += 12;
    else if (["中午", "正午"].includes(prefix) && h >= 1 && h <= 5) h += 12;
    else if (
      h === 12 &&
      ["半夜", "凌晨", "午夜", "晚上", "深夜", "夜里"].includes(prefix)
    )
      h = 0;
  }
  return (h * 60 + minute + offset + 1440) % 1440;
}
const globalPattern = (k) => new RegExp(rxData[k], "gi");
const pad = (x) => String(x).padStart(2, "0");
function parseClock(q) {
  const s = q
    .replace(globalPattern("day"), " ")
    .replace(
      /(?:早|晚|稍|慢|快|少|多|需要|有|差)一点(?!钟|半|一刻|三刻)|一点(?:时间|建议|帮助|问题|东西)/g,
      " ",
    );
  if (
    /(?:\d{1,2}(?::\d{2})?\s*(?:am|pm)?|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))\s*(?:\bor\b|或者?|还是|\/)\s*(?:\d|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)/.test(
      s,
    )
  )
    return null;
  if (
    /(?<![:0-9])[零〇一二三四五六七八九十两\d]{1,4}\s*(?:[-–~至到]|\bto\b)\s*[零〇一二三四五六七八九十两\d]/.test(
      s,
    )
  )
    return null;
  const found = new Set();
  for (const m of s.matchAll(globalPattern("clock"))) {
    if (
      m.groups.word &&
      /^\s*(?:minutes?|hours?|days?|nights?|people)\b/.test(
        s.slice(m.index + m[0].length),
      )
    )
      continue;
    const t = pointInDay(m.groups, s.slice(0, m.index).match(rx.prefix)?.[1]);
    if (!Number.isFinite(t)) return null;
    found.add(t);
  }
  if (/(?:午夜|半夜)(?!\s*[一二三四五六七八九十零两\d])/.test(s)) found.add(0);
  if (/正午(?!\s*[一二三四五六七八九十零两\d])/.test(s)) found.add(720);
  if (found.size !== 1) return null;
  const t = [...found][0];
  return pad(Math.floor(t / 60)) + ":" + pad(t % 60);
}
function parseDay(q) {
  const s = q
    .replace(
      /(?:周|星期|礼拜)一\s*[-–至到]\s*(?:(?:周|星期|礼拜))?五|\bmonday\s*(?:to|through|[-–])\s*friday\b/g,
      " 工作日 ",
    )
    .replace(/(?:周|星期|礼拜)六[、和]?(?:(?:周|星期|礼拜))?[日天]/g, " 周末 ");
  const set = new Set();
  for (const [day] of s.matchAll(globalPattern("day"))) {
    const d = day.at(-1).replace("天", "日");
    set.add(
      /^[a-z]/.test(day)
        ? day.slice(0, 3)
        : ["mon", "tue", "wed", "thu", "fri", "sat", "sun"][
            /\d/.test(d) ? +d - 1 : "一二三四五六日".indexOf(d)
          ],
    );
  }
  if (/工作日|平日|\b(?:weekdays?|workdays?)\b/.test(s)) set.add("weekday");
  if (/周末|双休日|\bweekends?\b/.test(s)) set.add("weekend");
  if (set.size === 2 && (set.has("sat") || set.has("sun")))
    set.delete("weekend");
  return set.size === 1 ? [...set][0] : null;
}
function timing(day, t) {
  const start = "07:00",
    end = ["weekend", "sat", "sun"].includes(day) ? "10:30" : "10:00";
  if (day) {
    const zh = days[day][0],
      en = ["weekday", "weekend"].includes(day)
        ? days[day][1].toLowerCase()
        : days[day][1];
    if (t < start)
      return {
        zh:
          zh +
          " " +
          t +
          " 还没开餐，早餐供应时间为 " +
          start +
          "–" +
          end +
          "。",
        en:
          "At " +
          t +
          " on " +
          en +
          ", breakfast hasn’t started yet. It runs from " +
          start +
          " to " +
          end +
          ".",
      };
    if (t < end)
      return {
        zh:
          "赶得上。" +
          zh +
          "早餐供应到 " +
          end +
          "，您 " +
          t +
          " 到还在供应时段内。",
        en:
          "Yes. At " +
          t +
          " on " +
          en +
          ", you’re still in time for breakfast. Service ends at " +
          end +
          ".",
      };
    if (t === end)
      return {
        zh:
          zh +
          " " +
          t +
          " 正好是早餐结束时间，建议提前到餐厅，能否点餐请向餐厅确认。",
        en:
          "At " +
          t +
          " on " +
          en +
          ", breakfast is due to end. Please come earlier or check with the restaurant.",
      };
    return {
      zh:
        "赶不上。" +
        zh +
        "早餐 " +
        end +
        " 结束，您 " +
        t +
        " 到时已经过了供应时段。",
      en:
        "No. On " +
        en +
        ", breakfast ends at " +
        end +
        ", so " +
        t +
        " is too late.",
    };
  }
  if (t < start)
    return {
      zh: t + " 还没开餐，早餐每天 07:00 开始。",
      en: t + " is too early. Breakfast starts at 07:00 every day.",
    };
  if (t < "10:00")
    return {
      zh: t + " 在每天的早餐时段内。工作日 10:00 结束，周末延至 10:30。",
      en:
        "Yes, " +
        t +
        " is within breakfast hours every day. Service ends at 10:00 on weekdays and 10:30 at weekends.",
    };
  if (t < "10:30")
    return {
      zh:
        t +
        " 到的话，周末还赶得上，供应至 10:30。工作日 10:00 就结束，建议提前到。您计划哪天来？",
      en:
        "At " +
        t +
        ", you can still have breakfast at weekends until 10:30. On weekdays service ends at 10:00. Which day will you be here?",
    };
  return {
    zh: t + " 已到或超过早餐结束时间。工作日供应至 10:00，周末至 10:30。",
    en:
      t +
      " is at or past the end of breakfast. Service ends at 10:00 on weekdays and 10:30 at weekends.",
  };
}
function answer(data, preview = false) {
  const original = safe(data.text),
    q = original
      .normalize("NFKC")
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/\s+/g, " ");
  const prev = Object.hasOwn(CARDS, data.previous) ? data.previous : "";
  const selected = data.intent || "";
  if (selected)
    check(
      TOPICS.some((t) => t.id === selected),
      "bad_topic",
    );
  let topics = selected ? [selected] : match(q, prev),
    day = parseDay(q),
    clock = parseClock(q);
  const earlier = Object.hasOwn(days, data.context?.day)
    ? data.context.day
    : null;
  const before = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(data.context?.time)
    ? data.context.time
    : null;
  const same = rx.same.test(q);
  const nt = q.replace(globalPattern("day"), " "),
    stripped = nt
      .replace(globalPattern("clock"), " ")
      .replace(/周末|双休日|工作日|\bweek(?:end|day)s?\b/g, " ")
      .replace(
        /那|我|我们|如果|换成|改成|改到|改在|要是|呢|呀|啊|还|是|来得及|赶得上|可以|行吗|能吃吗|吗|到|早上|上午|下午|晚上|同一个?时间|同样时间|这个点|那个点|时间不变|一样的时间|几点|还是|\b(?:and|on|at|the|same|time|how|what|about|if|i|we|arrive|come|down|a|instead|can|could|make|it|be|still|open|then|is|that|in|morning|for|does|work|would|get|there)\b/g,
        "",
      );
  const follow =
    prev === "breakfast" &&
    !selected &&
    (day || clock || same) &&
    (same || !/[a-z一-鿿0-9]/.test(stripped));
  if (topics.length === 1 && topics[0] === "unknown" && follow)
    topics = ["breakfast"];
  let context = {},
    timed = null;
  if (!topics.includes("breakfast")) {
    if (
      clock &&
      (topics.some((a) => ["checkin", "early", "arrival"].includes(a)) ||
        (topics[0] === "unknown" && rx.arrival.test(q)))
    )
      context = { time: clock, day };
  } else {
    if (
      ["breakfast", "checkin", "early", "arrival", "unknown"].includes(prev) &&
      !selected
    ) {
      if (
        !clock &&
        !rx.clock.test(nt) &&
        (same || follow || (prev !== "breakfast" && rx.breakfast.test(q)))
      )
        clock = before;
      if (
        !day &&
        !rx.day.test(q) &&
        !/周末|双休日|工作日|\bweek(?:end|day)s?\b/.test(q) &&
        (clock || same) &&
        !/今天|明天|明早|后天|昨天|tomorrow|today|yesterday/.test(q)
      )
        day = earlier;
    }
    if (day) context.day = day;
    if (clock) {
      context.time = clock;
      timed = timing(day, clock);
      topics = ["breakfast", ...topics.filter((t) => t !== "breakfast")];
    }
  }
  const outbound =
    /(?:去|往|赶|送|到|前往)(?:武汉)?(?:天河)?机场|(?:to|towards|for) (?:the )?(?:wuhan )?(?:tianhe )?airport|catch (?:a |my )?flight/.test(
      q,
    ) && !/从[^去往到]{0,4}机场|from (?:the )?(?:tianhe )?airport/.test(q);
  const eligible =
    q.length <= 280 &&
    !rx.private.test(q) &&
    !rx.untrusted.test(q) &&
    !topics.includes("privacy") &&
    !topics.includes("desk");
  const result = { route: "local", context: eligible ? context : {} };
  for (const lang of ["zh", "en"]) {
    const part = copy(CARDS[topics[0]][lang]);
    for (const other of topics.slice(1)) {
      const card = CARDS[other][lang];
      part.text += "\n\n" + card.text;
      for (const fact of card.sources)
        if (!part.sources.some((p) => p.url === fact.url))
          part.sources.push(fact);
      part.handoff = part.handoff || card.handoff;
      part.demo = part.demo || card.demo;
    }
    if (timed) {
      const lines = [timed[lang]];
      let remaining = topics.slice(1);
      if (remaining.includes("luggage") && remaining.includes("checkin")) {
        lines.push(
          lang === "zh"
            ? "常规入住从 15:00 开始。提前到店可以先在前台免费寄存行李，领取时间请现场确认。"
            : "Check-in starts at 15:00. You can store bags free of charge before check-in. Confirm pickup times with reception.",
        );
        remaining = remaining.filter(
          (k) => !["luggage", "checkin"].includes(k),
        );
      }
      part.text = lines
        .concat(remaining.map((k) => CARDS[k][lang].text))
        .join("\n\n");
    } else if (topics.length === 1 && topics[0] === "airport" && outbound)
      part.text =
        lang === "zh"
          ? "去天河机场可从大智路站乘 6 号线，在江汉路站换乘开往天河机场的 2 号线。出发前请核对当日班次。"
          : "Take Metro Line 6 from Dazhi Road to Jianghan Road. Change there to Line 2 towards Tianhe Airport. Check the schedule before leaving.";
    result[lang] = part;
  }
  if (preview) result.show = eligible && (!!timed || topics.length > 1);
  return result;
}
const clock = () => Date.now() / 1000;
let ticket = null,
  owner = null;
const open = () => ticket && ["waiting", "active"].includes(ticket.status);
function expire() {
  if (
    ticket &&
    (clock() - ticket.created >= 7200 ||
      (!open() && clock() - ticket.updated >= 600))
  ) {
    ticket = null;
    owner = null;
  }
}
function append(role, word) {
  const text = safe(word),
    last = ticket.messages.at(-1),
    at = clock();
  if (last?.role === role && last.text === text && at - last.at < 5) return;
  check(ticket.messages.length < 60, "message_limit");
  ticket.messages.push({ role, text, at });
  ticket.updated = at;
}
function staffAction(data) {
  if (!data) return { tickets: ticket ? [ticket] : [], topics: TOPICS };
  check(ticket && ticket.id === data.id, "not_found");
  if (data.action === "close" && ticket.status === "closed") return { ticket };
  check(open(), "not_open");
  if (data.action === "accept") {
    if (ticket.status === "waiting")
      Object.assign(ticket, { status: "active", updated: clock() });
  } else if (data.action === "reply") {
    append("staff", data.text);
    ticket.status = "active";
  } else if (data.action === "close") {
    if (data.text) append("staff", data.text);
    Object.assign(ticket, { status: "closed", updated: clock() });
  } else throw Error("invalid_action");
  return { ticket };
}
let news = copy(initialNews);
function editNews(d) {
  const row = { kind: d.kind, topic: d.topic, live: d.live };
  check(
    kinds.includes(d.kind) &&
      topicsNews.includes(d.topic) &&
      typeof d.live === "boolean",
    "invalid",
  );
  for (const [k, limit] of Object.entries(fieldLimits)) {
    check(typeof d[k] === "string", "invalid");
    const val = d[k].trim(),
      t = val.normalize("NFKC");
    check(
      val &&
        t.length <= limit &&
        val.length <= limit &&
        !/[<>]/.test(t) &&
        !/[\p{Cc}\p{Cf}\p{Cs}]/u.test(
          k.startsWith("body") ? t.replace(/[\r\n]/g, "") : t,
        ),
      "invalid",
    );
    const safePart = t
      .replace(globalPattern("newsDate"), " ")
      .replace(globalPattern("newsTime"), " ");
    check(
      !rx.newsLink.test(t) && !rx.newsPrivate.test(safePart),
      "private_data",
    );
    row[k] = val;
  }
  const id = d.id || "",
    rev = d.rev ?? 0;
  check(
    (!id || /^[a-zA-Z0-9_-]{1,80}$/.test(id)) &&
      Number.isInteger(rev) &&
      rev >= 0,
    "invalid",
  );
  if (id) {
    const i = news.findIndex((a) => a.id === id);
    check(i >= 0 && news[i].rev === rev, "conflict");
    news.splice(i, 1);
  } else {
    check(!rev, "invalid");
    check(news.length < 60, "limit");
  }
  news.unshift({
    ...row,
    id: id || rand(8),
    rev: rev + 1,
    stamp: new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10),
  });
  return { items: news };
}
function dispatch({ url, body, staff, token }) {
  expire();
  const key = url.split("?")[0].slice(5);
  if (key === "news") {
    if (!body) return { items: news.filter((r) => staff || r.live) };
    check(staff, "staff_only");
    return editNews(body);
  }
  if (staff && key === "staff") return staffAction(body);
  if (key === "config")
    return {
      token: rand(24),
      topics: TOPICS,
      generation: false,
      version: "1.3",
      mode: "",
      model: "",
      local: true,
    };
  if (key === "ask" || key === "preview")
    return answer(body, key === "preview");
  check(/^[0-9a-f]{48}$/.test(token), "session");
  if (key === "ticket") return { ticket: token === owner ? ticket : null };
  if (key === "create") {
    if (open() && owner === token) return { ticket };
    const now = clock();
    owner = token;
    ticket = {
      id: rand(4).toUpperCase(),
      lang: body.lang === "en" ? "en" : "zh",
      topic: TOPICS.some((t) => t.id === body.topic) ? body.topic : "general",
      status: "waiting",
      created: now,
      updated: now,
      messages: [],
    };
    return { ticket };
  }
  check(ticket && token === owner, "not_open");
  if (key === "cancel") {
    check(ticket.status !== "closed", "not_open");
    Object.assign(ticket, {
      messages: [],
      status: "cancelled",
      updated: clock(),
    });
  } else if (key === "message") {
    check(open(), "not_open");
    append("guest", body.text);
  } else throw Error("missing");
  return { ticket };
}
if (typeof self !== "undefined") {
  self.onmessage = ({ data: { id, payload } }) => {
    try {
      const body = dispatch(payload);
      postMessage({ id, status: 200, body });
    } catch (e) {
      postMessage({
        id,
        status: e.message === "conflict" ? 409 : 400,
        body: { error: e.message },
      });
    }
  };
  postMessage({ ready: true });
}
