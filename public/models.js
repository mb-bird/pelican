/**
 * 鹈鹕骑自行车 · 模型作品清单
 *
 * 添加新模型只需两步：
 * 1. 将新模型生成的动态 SVG 文件保存到 ./svgs/<文件名>.svg
 * 2. 在下方数组中新增一个对象即可（页面会自动渲染卡片、筛选标签与灯箱对比）
 */
window.PELICAN_PROMPT = 'Generate an animated SVG of a pelican riding a bicycle.'

window.PELICAN_MODELS = [
  {
    id: 'gemini-carbon-medium',
    model: 'Gemini Carbon (中)',
    modelEn: 'Gemini Carbon (Medium)',
    provider: 'Google',
    date: '2026-12-30',
    svg: 'svgs/gemini-carbon-medium.svg',
    note: '《木栈道晨风》：系着蓝白水手领巾的鹈鹕骑着钴蓝复古单车掠过海滨木栈道，藤编车筐里的小银鱼欢快摆尾，双腿按 24 帧反向运动学精准蹬踏，金色喉囊随节奏轻晃。',
    noteEn: 'Boardwalk Breeze. A pelican in a fluttering sailor neckerchief pedals a cobalt cruiser with a wicker basket and wiggling silver fish along a sunny seaside boardwalk, driven by 24-frame IK legs.'
  },
  {
    id: 'gpt-6-2-astra-coast-post',
    model: 'GPT-6.2 Astra (中)',
    modelEn: 'GPT-6.2 Astra (Medium)',
    provider: 'OpenAI',
    date: '2026-12-30',
    svg: 'svgs/gpt-6-2-astra-coast-post.svg',
    note: '《海岸邮差》：戴邮帽的鹈鹕踩着珊瑚红自行车送信，远处的灯塔映着晨光。',
    noteEn: 'Coast Post. A pelican postie pedals a coral bicycle on its morning delivery round by the lighthouse.'
  },
  {
    id: 'gpt-6-3-astra-medium',
    model: 'GPT-6.3 Astra (中)',
    modelEn: 'GPT-6.3 Astra (Medium)',
    provider: 'OpenAI',
    date: '2026-12-30',
    svg: 'svgs/gpt-6-alpine.svg',
    note: '戴红帽的鹈鹕骑过雪山下的松林。脚蹼交替蹬踏，红围巾随风起伏。',
    noteEn: 'A red-capped pelican pedals past pines below snowy peaks, its webbed feet circling in time with the cranks and its scarf lifting in the breeze.'
  },
  {
    id: 'gemini-neon-medium',
    model: 'Gemini Neon (中)',
    modelEn: 'Gemini Neon (Medium)',
    provider: 'Google',
    date: '2026-12-29',
    svg: 'svgs/gemini-neon-medium.svg',
    note: '画廊首发动态 SVG。车轮、链条、曲柄与双腿同步踩踏，红围巾迎风飘动，云朵与路面流动，鹈鹕还会自然眨眼。',
    noteEn: 'Opening animated SVG exhibit. Spinning wheels, moving chain, synced pedaling legs, fluttering scarf, drifting clouds, and blinking eye.'
  },
  {
    id: 'claude-opus-5-5-medium',
    model: 'Claude Opus 5.5 (中)',
    modelEn: 'Claude Opus 5.5 (Medium)',
    provider: 'Anthropic',
    date: '2026-12-29',
    svg: 'svgs/claude-opus-5-5-medium.svg',
    note: '动态 SVG：夕阳海滨骑行。车轮与曲柄旋转，双腿按反向运动学跟随踏板蹬踏，喉囊晃动、冠羽飘动、会眨眼，海浪、云朵与沙滩向后流动。',
    noteEn: 'Animated SVG: sunset seaside ride. Spinning wheels and cranks, IK legs that track the pedals, wobbling pouch, fluttering crest, blinking eye, and scrolling waves, clouds and sand.'
  },
  {
    id: 'gpt-6-2-astra-medium',
    model: 'GPT-6.2 Astra (中)',
    modelEn: 'GPT-6.2 Astra (Medium)',
    provider: 'OpenAI',
    date: '2026-12-30',
    svg: 'svgs/gpt-6-2-astra-medium.svg',
    note: '《月晷夜骑》：披着紫色星纹斗篷的鹈鹕骑过山脊天文台。脚蹼踩动黄铜高轮车，大前轮上的刻度像一圈转动的星盘。',
    noteEn: 'The Moon Dial. A pelican in a violet star cape pedals a brass penny-farthing past a moonlit observatory. The markings on its front wheel turn like a star chart.'
  },
  {
    id: 'gpt-6-2-sol-medium',
    model: 'GPT-6.2 Sol (中)',
    modelEn: 'GPT-6.2 Sol (Medium)',
    provider: 'OpenAI',
    date: '2026-12-30',
    svg: 'svgs/gpt-6.svg',
    note: '海风中的复古骑行插画。朱红车架、金色长喙、反向运动学蹬踏、旋转车轮与链条、飘动围巾、眨眼和流动海岸。',
    noteEn: 'A vintage coastal ride with a vermilion frame, golden bill, IK pedaling, spinning wheels and chain, fluttering scarf, blinking eye, and scrolling shoreline.'
  }
]
