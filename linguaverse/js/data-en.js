/* ============================================================
   语界课程数据 · 英语 English
   A1 零基础 → A2 初级 → B1 中级，每级 2 单元
   单元 = 词汇 8 + 语法点 2（各含练习） + 听力对话 + 口语跟读
   ============================================================ */

window.LV_DATA_EN = {
  code: "en",
  name: "英语",
  native: "English",
  stamp: "A",
  color: "#1F3D8C",
  ttsLang: "en-US",
  asrLang: "en-US",
  desc: "世界通用语 · 从零基础问候到职场邮件，三个阶梯循序渐进。",
  levels: [
    {
      id: "a1", name: "A1 · 零基础入门", tag: "BEGINNER",
      desc: "从 26 个字母和最基础的问候语出发，掌握自我介绍、数字与日常表达。",
      units: [
        {
          id: "u1",
          title: "初次见面 · Greetings",
          sub: "打招呼、自我介绍与礼貌用语",
          vocab: [
            { w: "hello", roma: "həˈləʊ", zh: "你好；问候", pos: "interj.", ex: "Hello! Long time no see.", exZh: "你好！好久不见。" },
            { w: "name", roma: "neɪm", zh: "名字", pos: "n.", ex: "My name is Li Hua.", exZh: "我叫李华。" },
            { w: "morning", roma: "ˈmɔːnɪŋ", zh: "早晨；上午", pos: "n.", ex: "Good morning, class!", exZh: "同学们，早上好！" },
            { w: "nice", roma: "naɪs", zh: "令人愉快的；好的", pos: "adj.", ex: "Nice to meet you.", exZh: "很高兴见到你。" },
            { w: "meet", roma: "miːt", zh: "遇见；认识", pos: "v.", ex: "Let's meet at the gate.", exZh: "我们在大门口见吧。" },
            { w: "teacher", roma: "ˈtiːtʃə", zh: "老师", pos: "n.", ex: "She is my English teacher.", exZh: "她是我的英语老师。" },
            { w: "student", roma: "ˈstjuːdənt", zh: "学生", pos: "n.", ex: "I am a new student.", exZh: "我是一名新学生。" },
            { w: "goodbye", roma: "ˌɡʊdˈbaɪ", zh: "再见", pos: "interj.", ex: "Goodbye, see you tomorrow.", exZh: "再见，明天见。" }
          ],
          grammar: [
            {
              title: "be 动词：am / is / are",
              pattern: "I am… / You are… / He·She is…",
              explain: "be 动词相当于中文的「是」。主语是 I 用 am；单数的人或物用 is；you / we / they 以及复数用 are。",
              examples: [
                { t: "I am a student.", zh: "我是学生。" },
                { t: "She is my teacher.", zh: "她是我的老师。" },
                { t: "We are friends.", zh: "我们是朋友。" }
              ],
              drills: [
                { q: "选择正确的 be 动词：He ___ my brother.", opts: ["am", "is", "are", "be"], ans: 1, note: "He 是第三人称单数，用 is。" },
                { q: "They ___ from China.", opts: ["is", "be", "are", "am"], ans: 2, note: "they 作主语时 be 动词用 are。" },
                { q: "I ___ very happy today.", opts: ["is", "are", "be", "am"], ans: 3, note: "I 永远搭配 am。" }
              ]
            },
            {
              title: "询问姓名：What's your name?",
              pattern: "What's your name? — My name is…",
              explain: "what's = what is。回答既可以说 My name is…，也可以更口语地说 I'm…。",
              examples: [
                { t: "What's your name?", zh: "你叫什么名字？" },
                { t: "My name is Wang Fang. / I'm Wang Fang.", zh: "我叫王芳。" }
              ],
              drills: [
                { q: "选出口语中更简洁的回答：What's your name?", opts: ["My name is Tom.", "I'm Tom.", "Tom is me.", "Me Tom."], ans: 1, note: "口语中 I'm Tom 更自然。" },
                { q: "What's ___ name? — I'm Anna.", opts: ["you", "your", "yours", "he"], ans: 1, note: "要用形容词性物主代词 your 修饰 name。" }
              ]
            }
          ],
          listening: {
            title: "清晨的教室",
            lines: [
              { s: "A", t: "Good morning! I'm Mr. Lee. What's your name?", zh: "早上好！我是李老师。你叫什么名字？" },
              { s: "B", t: "Good morning, Mr. Lee. My name is Anna.", zh: "早上好，李老师。我叫安娜。" },
              { s: "A", t: "Nice to meet you, Anna. Are you a new student?", zh: "很高兴认识你，安娜。你是新学生吗？" },
              { s: "B", t: "Yes, I am. Nice to meet you too!", zh: "是的。我也很高兴认识你！" }
            ],
            quiz: [
              { q: "说话的男士是谁？", opts: ["一位新学生", "一位老师", "安娜的父亲", "校车司机"], ans: 1 },
              { q: "Anna 是来做什么的？", opts: ["买早餐", "问路", "作为新学生报到", "找朋友玩"], ans: 2 }
            ]
          },
          speaking: [
            { t: "Hello! My name is Li Hua. Nice to meet you.", zh: "你好！我叫李华，很高兴见到你。", tip: "注意 nice 中 /aɪ/ 双元音要饱满，先发 a 再滑向 i。" },
            { t: "Good morning, everyone. I'm a new student here.", zh: "大家早上好，我是这里的新学生。", tip: "morning 结尾的 -ing 不要丢鼻音 /ŋ/。" },
            { t: "Goodbye, Mr. Lee. See you tomorrow!", zh: "再见李老师，明天见！", tip: "tomorrow 重音在第二个音节 to-MOR-row。" }
          ]
        },
        {
          id: "u2",
          title: "数字与日常 · Numbers & Daily Life",
          sub: "数字、时间与三餐表达",
          vocab: [
            { w: "breakfast", roma: "ˈbrekfəst", zh: "早餐", pos: "n.", ex: "I have breakfast at seven.", exZh: "我七点吃早餐。" },
            { w: "lunch", roma: "lʌntʃ", zh: "午餐", pos: "n.", ex: "Let's have lunch together.", exZh: "我们一起吃午饭吧。" },
            { w: "dinner", roma: "ˈdɪnə", zh: "晚餐；正餐", pos: "n.", ex: "Dinner is ready!", exZh: "晚饭好了！" },
            { w: "today", roma: "təˈdeɪ", zh: "今天", pos: "adv.", ex: "Today is Monday.", exZh: "今天是星期一。" },
            { w: "tomorrow", roma: "təˈmɒrəʊ", zh: "明天", pos: "adv.", ex: "See you tomorrow.", exZh: "明天见。" },
            { w: "school", roma: "skuːl", zh: "学校", pos: "n.", ex: "I go to school by bus.", exZh: "我坐公交上学。" },
            { w: "work", roma: "wɜːk", zh: "工作；上班", pos: "v./n.", ex: "I work in a hospital.", exZh: "我在医院工作。" },
            { w: "busy", roma: "ˈbɪzi", zh: "忙碌的", pos: "adj.", ex: "Are you busy tonight?", exZh: "你今晚忙吗？" }
          ],
          grammar: [
            {
              title: "现在时第三人称单数",
              pattern: "I work → He works",
              explain: "一般现在时中，主语是 he / she / it 时，动词要加 -s 或 -es：work→works, go→goes, watch→watches。",
              examples: [
                { t: "She works at a school.", zh: "她在一所学校工作。" },
                { t: "He goes to work by subway.", zh: "他坐地铁上班。" }
              ],
              drills: [
                { q: "My father ___ in a bank.", opts: ["work", "works", "working", "to work"], ans: 1, note: "father 是第三人称单数，动词加 s。" },
                { q: "She ___ to school every day.", opts: ["go", "going", "goes", "gone"], ans: 2, note: "go 的三单形式是 goes。" },
                { q: "选出正确的一句：", opts: ["He like apples.", "He likes apples.", "He liking apples.", "He is like apples."], ans: 1, note: "like→likes，动词三单加 s。" }
              ]
            },
            {
              title: "时间表达：at + 时刻",
              pattern: "at seven / at half past seven",
              explain: "在几点钟用介词 at。half past seven 表示「七点半」，a quarter past 表示「几点一刻」。",
              examples: [
                { t: "I get up at six thirty.", zh: "我六点半起床。" },
                { t: "The class begins at nine.", zh: "九点开始上课。" }
              ],
              drills: [
                { q: "选对介词：I have breakfast ___ 7:00.", opts: ["in", "on", "at", "to"], ans: 2, note: "具体时刻前用 at。" },
                { q: "half past nine 是几点？", opts: ["8:30", "9:15", "9:30", "10:30"], ans: 2, note: "past 表示「过了」，九点半即 9:30。" }
              ]
            }
          ],
          listening: {
            title: "忙碌的周一下午",
            lines: [
              { s: "A", t: "What time is it now?", zh: "现在几点了？" },
              { s: "B", t: "It's half past four. I'm so busy today!", zh: "四点半。我今天太忙了！" },
              { s: "A", t: "Do you have time for dinner?", zh: "你有时间一起吃晚饭吗？" },
              { s: "B", t: "Sorry, I still have a lot of work. How about tomorrow?", zh: "抱歉，我还有很多工作。明天怎么样？" }
            ],
            quiz: [
              { q: "现在是什么时间？", opts: ["4:00", "4:15", "4:30", "5:30"], ans: 2 },
              { q: "B 今天能一起吃晚饭吗？", opts: ["能，马上就去", "不能，要加班", "能，但要先吃午饭", "没说"], ans: 1 }
            ]
          },
          speaking: [
            { t: "What time is it now?", zh: "现在几点了？", tip: "注意 what time 连读时 /t/ 会轻化。" },
            { t: "I usually have breakfast at half past seven.", zh: "我通常七点半吃早餐。", tip: "usually 中 /ʒ/ 音类似「日」，不要读成 /dʒ/。" },
            { t: "I'm busy today, but I'm free tomorrow.", zh: "我今天很忙，但明天有空。", tip: "but 与 today 之间可稍作停顿，突出对比。" }
          ]
        }
      ]
    },
    {
      id: "a2", name: "A2 · 初级", tag: "ELEMENTARY",
      desc: "走进购物与出行场景，学会询问价格、指路问路与日常请求。",
      units: [
        {
          id: "u1",
          title: "购物与金钱 · Shopping",
          sub: "询价、砍价与付款表达",
          vocab: [
            { w: "price", roma: "praɪs", zh: "价格", pos: "n.", ex: "The price is too high.", exZh: "价格太贵了。" },
            { w: "cheap", roma: "tʃiːp", zh: "便宜的", pos: "adj.", ex: "This shirt is cheap and nice.", exZh: "这件衬衫便宜又好看。" },
            { w: "expensive", roma: "ɪkˈspensɪv", zh: "昂贵的", pos: "adj.", ex: "That bag looks expensive.", exZh: "那个包看起来很贵。" },
            { w: "buy", roma: "baɪ", zh: "购买", pos: "v.", ex: "I want to buy a pair of shoes.", exZh: "我想买双鞋。" },
            { w: "size", roma: "saɪz", zh: "尺码；大小", pos: "n.", ex: "Do you have a bigger size?", exZh: "有大一点的码吗？" },
            { w: "color", roma: "ˈkʌlə", zh: "颜色", pos: "n.", ex: "My favorite color is blue.", exZh: "我最喜欢的颜色是蓝色。" },
            { w: "cash", roma: "kæʃ", zh: "现金", pos: "n.", ex: "Can I pay in cash?", exZh: "我能付现金吗？" },
            { w: "receipt", roma: "rɪˈsiːt", zh: "收据；小票", pos: "n.", ex: "Could I have the receipt?", exZh: "能给我张小票吗？" }
          ],
          grammar: [
            {
              title: "询问价格：How much",
              pattern: "How much is / are…?",
              explain: "问单个东西的价格用 How much is…，问多个或多件用 How much are…。回答直接说 It's… dollars / yuan。",
              examples: [
                { t: "How much is this jacket?", zh: "这件夹克多少钱？" },
                { t: "They're 200 yuan.", zh: "两百块。" }
              ],
              drills: [
                { q: "How much ___ these shoes?", opts: ["is", "are", "has", "does"], ans: 1, note: "shoes 是复数，用 are。" },
                { q: "礼貌地问价格，选出最自然的说法：", opts: ["How much this?", "What price this hat?", "How much is this hat?", "How many is this hat?"], ans: 2, note: "询问价格用 how much + is + 单数名词。" }
              ]
            },
            {
              title: "礼貌请求：Can I / Could I…?",
              pattern: "Could I try it on?",
              explain: "Could I…? 比 Can I…? 更客气。购物场景常用：try it on（试穿）、have a look（看一看）。",
              examples: [
                { t: "Could I try this on, please?", zh: "我能试穿一下吗？" },
                { t: "Can I have a look at that one?", zh: "我能看看那个吗？" }
              ],
              drills: [
                { q: "想更礼貌地请求试穿，应说：", opts: ["Try it on!", "You try it on.", "Could I try it on?", "I try it on?"], ans: 2, note: "Could I…? 是最礼貌的请求句式。" },
                { q: "选出礼貌的回答（店员同意你试穿）：", opts: ["No, you can't.", "Of course. The fitting room is over there.", "You can't try.", "I don't know."], ans: 1, note: "Of course 表示欣然同意。" }
              ]
            }
          ],
          listening: {
            title: "在服装店",
            lines: [
              { s: "A", t: "Excuse me, how much is this blue shirt?", zh: "请问这件蓝衬衫多少钱？" },
              { s: "B", t: "It's 150 yuan. It's on sale today.", zh: "150 元，今天打折。" },
              { s: "A", t: "Great! Could I try it on? I wear size M.", zh: "太好了！能试穿吗？我穿 M 码。" },
              { s: "B", t: "Sure, the fitting room is right over there.", zh: "当然，试衣间就在那边。" }
            ],
            quiz: [
              { q: "这件衬衫今天的原价与现价关系是？", opts: ["涨价了", "正在打折", "只能批发", "先付定金"], ans: 1 },
              { q: "顾客穿什么尺码？", opts: ["S", "M", "L", "没提到"], ans: 1 }
            ]
          },
          speaking: [
            { t: "Excuse me, how much is this shirt?", zh: "请问这件衬衫多少钱？", tip: "excuse 中 /ks/ 要轻巧清晰，重音在第二音节 ex-CUSE。" },
            { t: "Could I try it on, please?", zh: "请问我能试穿一下吗？", tip: "try 与 it 连读成 /traɪ-tɪt/，句末升调更有礼貌。" },
            { t: "I'll take it. Can I pay by card?", zh: "我要了，能刷卡吗？", tip: "I'll 的 /aɪl/ 要连成一个音，不要读成 I will。" }
          ]
        },
        {
          id: "u2",
          title: "出行与方向 · Travel & Directions",
          sub: "问路、交通与方位介词",
          vocab: [
            { w: "airport", roma: "ˈeəpɔːt", zh: "机场", pos: "n.", ex: "How do I get to the airport?", exZh: "怎么去机场？" },
            { w: "ticket", roma: "ˈtɪkɪt", zh: "票", pos: "n.", ex: "Two tickets to London, please.", exZh: "两张去伦敦的票。" },
            { w: "station", roma: "ˈsteɪʃn", zh: "车站", pos: "n.", ex: "The station is near the hotel.", exZh: "车站在酒店附近。" },
            { w: "left", roma: "left", zh: "左边", pos: "n./adj.", ex: "Turn left at the corner.", exZh: "在拐角左转。" },
            { w: "right", roma: "raɪt", zh: "右边", pos: "n./adj.", ex: "The bank is on your right.", exZh: "银行在你右手边。" },
            { w: "straight", roma: "streɪt", zh: "直地；笔直的", pos: "adv./adj.", ex: "Go straight for 200 meters.", exZh: "直走两百米。" },
            { w: "corner", roma: "ˈkɔːnə", zh: "拐角；街角", pos: "n.", ex: "The café is around the corner.", exZh: "咖啡馆就在拐角处。" },
            { w: "miss", roma: "mɪs", zh: "错过；想念", pos: "v.", ex: "Hurry up, or we'll miss the train!", exZh: "快点，不然要误火车了！" }
          ],
          grammar: [
            {
              title: "存在句：there is / there are",
              pattern: "There is a hotel nearby. / There are two banks…",
              explain: "表示「某处有某物」：单数用 There is，复数用 There are。疑问形式 Is there…? / Are there…?",
              examples: [
                { t: "Is there a hotel nearby?", zh: "附近有酒店吗？" },
                { t: "There are two banks on this street.", zh: "这条街上有两家银行。" }
              ],
              drills: [
                { q: "___ there a bus stop near here?", opts: ["Is", "Are", "Has", "Do"], ans: 0, note: "a bus stop 是单数，用 Is。" },
                { q: "There ___ a lot of people in the park.", opts: ["is", "are", "be", "was"], ans: 1, note: "a lot of people 是复数概念，用 are。" },
                { q: "选出方位正确的一句：", opts: ["The station is on your right side.", "The station is at your right side.", "The station is of your right.", "The station right is."], ans: 0, note: "on your right 是固定搭配。" }
              ]
            },
            {
              title: "祈使句指路",
              pattern: "Go straight / Turn left at…",
              explain: "指路用祈使句开头：Go straight（直走）、Turn left/right（左转/右转）、Take the first…（走第一个……）。加 please 更礼貌。",
              examples: [
                { t: "Go straight and turn left at the second corner.", zh: "直走，在第二个拐角左转。" },
                { t: "Take the subway to the airport, please.", zh: "请坐地铁去机场。" }
              ],
              drills: [
                { q: "对方说 Turn right at the corner，你应：", opts: ["在拐角左转", "在拐角右转", "直走不拐", "掉头"], ans: 1, note: "turn right = 右转。" },
                { q: "「直走两百米」正确的说法是：", opts: ["Go straight for 200 meters.", "Go straightly 200 meters.", "Walk straightly to 200 meters.", "Straight go 200 meters."], ans: 0, note: "go straight + 距离，straight 此处是副词习惯用法。" }
              ]
            }
          ],
          listening: {
            title: "去车站怎么走",
            lines: [
              { s: "A", t: "Excuse me, how can I get to the train station?", zh: "请问，去火车站怎么走？" },
              { s: "B", t: "Go straight for two blocks, then turn left at the bank.", zh: "直走两个街区，然后在银行那儿左转。" },
              { s: "A", t: "Is it far from here?", zh: "离这儿远吗？" },
              { s: "B", t: "Not really, just ten minutes on foot. You won't miss it.", zh: "不远，走路十分钟。你不会错过的。" }
            ],
            quiz: [
              { q: "去车站要在哪里转弯？", opts: ["银行处左转", "邮局右转", "第二个红绿灯直行", "不用转弯"], ans: 0 },
              { q: "步行大约要多久？", opts: ["5 分钟", "10 分钟", "20 分钟", "要坐公交"], ans: 1 }
            ]
          },
          speaking: [
            { t: "Excuse me, how can I get to the train station?", zh: "请问去火车站怎么走？", tip: "how can I 连读时 can 弱读成 /kən/。" },
            { t: "Go straight and turn left at the second corner.", zh: "直走，在第二个拐角左转。", tip: "注意 straight 中 /eɪ/ 的滑动，别丢尾音 /t/。" },
            { t: "Is there a bus stop nearby?", zh: "附近有公交站吗？", tip: "nearby 重音在 near，句末语调上扬。" }
          ]
        }
      ]
    },
    {
      id: "b1", name: "B1 · 中级", tag: "INTERMEDIATE",
      desc: "表达观点与未来计划，掌握职场沟通与正式邮件用语。",
      units: [
        {
          id: "u1",
          title: "观点与计划 · Opinions & Plans",
          sub: "表达观点、赞同与未来打算",
          vocab: [
            { w: "opinion", roma: "əˈpɪnjən", zh: "观点；看法", pos: "n.", ex: "In my opinion, it's too expensive.", exZh: "在我看来，这太贵了。" },
            { w: "agree", roma: "əˈɡriː", zh: "同意；赞同", pos: "v.", ex: "I totally agree with you.", exZh: "我完全同意你。" },
            { w: "disagree", roma: "ˌdɪsəˈɡriː", zh: "不同意", pos: "v.", ex: "I disagree with that idea.", exZh: "我不赞同那个想法。" },
            { w: "prefer", roma: "prɪˈfɜː", zh: "更喜欢", pos: "v.", ex: "I prefer tea to coffee.", exZh: "比起咖啡我更喜欢茶。" },
            { w: "plan", roma: "plæn", zh: "计划；打算", pos: "n./v.", ex: "We're planning a trip to Japan.", exZh: "我们正计划去日本旅行。" },
            { w: "decide", roma: "dɪˈsaɪd", zh: "决定", pos: "v.", ex: "I've decided to change my job.", exZh: "我已决定换工作。" },
            { w: "probably", roma: "ˈprɒbəbli", zh: "很可能；大概", pos: "adv.", ex: "It will probably rain tonight.", exZh: "今晚大概会下雨。" },
            { w: "instead", roma: "ɪnˈsted", zh: "代替；反而", pos: "adv.", ex: "Let's walk instead of driving.", exZh: "我们走路去吧，别开车了。" }
          ],
          grammar: [
            {
              title: "将来时：will vs. be going to",
              pattern: "It will rain. / I'm going to study…",
              explain: "will 常表示临时决定或预测；be going to 表示事先打算好的计划或明显迹象。两者不能随意互换。",
              examples: [
                { t: "I'm going to visit my grandma this weekend.", zh: "这周末我打算去看奶奶。（计划）" },
                { t: "Look at the clouds — it will probably rain.", zh: "看那些云——可能要下雨了。（预测）" }
              ],
              drills: [
                { q: "「我已经决定了，明天开始晨跑」应说：", opts: ["I will jog tomorrow, I just decided.", "I'm going to jog from tomorrow.", "I jog tomorrow maybe.", "I would jog tomorrow."], ans: 1, note: "事先打算好的计划用 be going to。" },
                { q: "选出正确的一句：", opts: ["I will to call you later.", "I'm going to call you last night.", "I'll call you when I arrive.", "I'm go to call you."], ans: 2, note: "will 后接动词原形；主将从现。" }
              ]
            },
            {
              title: "表达观点：I think / In my opinion",
              pattern: "I think (that)… is…",
              explain: "表达观点可用 I think… / I believe… / In my opinion…。同意说 I agree；委婉反对用 I'm not sure about that…",
              examples: [
                { t: "I think learning a language takes time.", zh: "我认为学语言需要时间。" },
                { t: "In my opinion, practice matters more than talent.", zh: "在我看来，练习比天赋更重要。" }
              ],
              drills: [
                { q: "委婉表达不同意，最合适的是：", opts: ["You are wrong.", "I'm not so sure about that.", "No!", "That's stupid."], ans: 1, note: "I'm not so sure about that 委婉且不失礼貌。" },
                { q: "「在我看来，练习更重要」译为：", opts: ["In my opinion, practice matters more.", "In my opinion, practice matter more.", "In my opinion practice is matter more.", "On my opinion, practice matters more."], ans: 0, note: "固定短语 in my opinion，且 practice 作主语动词用三单。" }
              ]
            }
          ],
          listening: {
            title: "周末去哪儿",
            lines: [
              { s: "A", t: "Any plans for the weekend?", zh: "周末有什么安排吗？" },
              { s: "B", t: "I'm going to hike in the mountains with friends. How about you?", zh: "我打算和朋友们去爬山。你呢？" },
              { s: "A", t: "I think I'll just stay home and read. I need the rest.", zh: "我想就待家里看书，我需要休息。" },
              { s: "B", t: "Fair enough. In my opinion, a good book beats a crowded trail anyway!", zh: "也挺好。依我看，一本好书总好过拥挤的山道！" }
            ],
            quiz: [
              { q: "B 周末打算做什么？", opts: ["在家看书", "去爬山", "去加班", "去购物"], ans: 1 },
              { q: "A 的态度更接近？", opts: ["想一起爬山", "更想休息看书", "觉得爬山很棒", "没有计划"], ans: 1 }
            ]
          },
          speaking: [
            { t: "In my opinion, learning a new language is always worth the time.", zh: "在我看来，学一门新语言总是值得的。", tip: "opinion 重音在第一音节，/əˈpɪn/，别读成 /əˈpɪnjən/ 的重音错位。" },
            { t: "I'm planning to study abroad next year.", zh: "我打算明年出国留学。", tip: "planning 双写 n，发音短促；abroad 重音在第二音节。" },
            { t: "I'd prefer to leave early instead of taking the night train.", zh: "我更愿意早点出发，而不是坐夜车。", tip: "I'd prefer 连读 /aɪd prɪˈfɜː/，语气坚定而礼貌。" }
          ]
        },
        {
          id: "u2",
          title: "职场与邮件 · Work & Emails",
          sub: "会议安排、期限与礼貌邮件",
          vocab: [
            { w: "meeting", roma: "ˈmiːtɪŋ", zh: "会议", pos: "n.", ex: "The meeting is at 3 p.m.", exZh: "会议下午三点开。" },
            { w: "deadline", roma: "ˈdedlaɪn", zh: "截止日期", pos: "n.", ex: "The deadline is next Friday.", exZh: "截止日期是下周五。" },
            { w: "schedule", roma: "ˈskedʒuːl", zh: "日程；安排", pos: "n./v.", ex: "My schedule is full this week.", exZh: "我这周日程排满了。" },
            { w: "report", roma: "rɪˈpɔːt", zh: "报告", pos: "n./v.", ex: "I'm writing the annual report.", exZh: "我在写年度报告。" },
            { w: "colleague", roma: "ˈkɒliːɡ", zh: "同事", pos: "n.", ex: "My colleagues are very friendly.", exZh: "我的同事们很友好。" },
            { w: "attach", roma: "əˈtætʃ", zh: "附上；附上附件", pos: "v.", ex: "Please find the file attached.", exZh: "附件请查收文件。" },
            { w: "reply", roma: "rɪˈplaɪ", zh: "回复", pos: "v./n.", ex: "I've already replied to the email.", exZh: "我已经回复了那封邮件。" },
            { w: "available", roma: "əˈveɪləbl", zh: "有空的；可用的", pos: "adj.", ex: "Are you available on Monday?", exZh: "你周一有空吗？" }
          ],
          grammar: [
            {
              title: "现在完成时：have / has done",
              pattern: "I've finished the report.",
              explain: "现在完成时表示「过去发生的动作对现在有影响」，结构为 have/has + 过去分词。just / already / yet 是常见信号词。",
              examples: [
                { t: "I've already sent the report to the manager.", zh: "我已经把报告发给经理了。" },
                { t: "Have you replied to that email yet?", zh: "你回复那封邮件了吗？" }
              ],
              drills: [
                { q: "I ___ already finished my part of the work.", opts: ["has", "have", "am", "was"], ans: 1, note: "主语 I 用 have。" },
                { q: "选出正确的一句：", opts: ["I have finish the task.", "I have finished the task yet.", "I've finished the task already.", "I has finished the task."], ans: 2, note: "already 通常与完成时肯定句搭配。" },
                { q: "「你回复了吗（还没）？」问句应为：", opts: ["Did you reply yet?", "Have you replied yet?", "Do you reply already?", "Have you reply yet?"], ans: 1, note: "yet 用于疑问/否定，助动词用 have + 过去分词 replied。" }
              ]
            },
            {
              title: "职场礼貌请求：Could you please…?",
              pattern: "Could you please send me…?",
              explain: "邮件与职场沟通中的黄金句式：Could you please + 动词原形。回复可用 No problem / Sure, I'll do it right away。",
              examples: [
                { t: "Could you please send me the latest version?", zh: "能麻烦你发我最新版本吗？" },
                { t: "Would you mind checking the numbers again?", zh: "你介意再核对一下数字吗？" }
              ],
              drills: [
                { q: "请同事周五前发报告，最得体的说法是：", opts: ["Send me the report by Friday.", "Could you please send me the report by Friday?", "You must send the report.", "The report, Friday, send."], ans: 1, note: "Could you please… 是职场标准礼貌句式。" },
                { q: "Would you mind…? 的礼貌肯定回答是：", opts: ["Yes, I would.", "Not at all.", "No, I mind.", "Yes of course I mind."], ans: 1, note: "Not at all 表示「不介意」，即同意。" }
              ]
            }
          ],
          listening: {
            title: "确认会议时间",
            lines: [
              { s: "A", t: "Hi Kate, are you available on Monday afternoon?", zh: "嗨凯特，你周一下午有空吗？" },
              { s: "B", t: "Let me check… Yes, after 3 p.m. What's up?", zh: "我看一下日程……有，三点以后。怎么了？" },
              { s: "A", t: "Could we schedule the project meeting then? The report is due on Wednesday.", zh: "能把项目会安排在那会儿吗？报告周三截止。" },
              { s: "B", t: "No problem. I'll book Room 4 and send you the invite right away.", zh: "没问题，我订 4 号会议室，马上给你发邀请。" }
            ],
            quiz: [
              { q: "会议安排在什么时候？", opts: ["周一上午", "周一 3 点后", "周三全天", "周三点后"], ans: 1 },
              { q: "报告的截止日期是？", opts: ["周一", "周二", "周三", "周五"], ans: 2 }
            ]
          },
          speaking: [
            { t: "Could you send me the report by Friday, please?", zh: "麻烦你周五前把报告发给我。", tip: "by Friday 的 /baɪ/ 与 /fraɪ/ 注意双元音滑动，句末降调。" },
            { t: "I've already replied to your email this morning.", zh: "今天早上我已经回复了你的邮件。", tip: "I've 与 already 之间轻轻连读，already 重音在第一音节。" },
            { t: "Let's schedule the meeting for Monday at three.", zh: "我们把会议定在周一三点吧。", tip: "Let's = let us，尾音 /ts/ 要轻而脆。" }
          ]
        }
      ]
    }
  ]
};
