/**
 * FunLingo 课程与多语种总目录 (catalog.js)
 * ------------------------------------------------------------
 * 1. 顶部大图轮播（heroBanners）：
 *    放你想展示的横版图片；也可直接把 01.png / 02.png / 03.png 放进 banners/ 文件夹，
 *    线上会自动识别并加入轮播（不用改代码）。
 *
 * 2. 下方「精选与最新」课程轮播：
 *    给任意课程加上 featured: true，就会出现在「精选推荐」栏；
 *    「最新发布」栏会自动按新增/课号倒序展示各语种最新课程。
 *
 * 3. 外部链接：
 *    加上 url 字段即可接入外部网页，openMode 可选 'iframe'（站内打开）或 'external'（新标签页）。
 */

const heroBanners = [
  {
    image: 'campus.png',
    eyebrow: 'FunLingo · 多语种学习模块',
    title: '从一句你好，到开口对话。',
    desc: '听角色对话，点词看释义，再跟读一遍。',
    ctaText: '▶　开始学习',
    ctaHref: '#courses',
  },
  // 也可以在这里继续添加顶部轮播图，或直接把 01.png / 02.png 放进 banners/ 文件夹：
  // {
  //   image: 'banners/01.png',
  //   eyebrow: '阿拉伯语 · 校园场景',
  //   title: '走进真实对话场景',
  //   desc: '跟着角色一起开口练习。',
  //   ctaText: '▶　去看看',
  //   ctaHref: '#ar/intro/01/002',
  // },
];

const catalog = [
  {
    id: 'ar',
    name: '阿拉伯语',
    native: 'العربية',
    greeting: 'أَهْلًا',
    hero: 'campus.png',
    tagline: '从问候与自我介绍开始，走进日常对话场景。',
    books: [
      {
        id: 'intro',
        name: '入门系列',
        volumes: [
          {
            id: '01',
            name: '第一册',
            lessons: [
              {
                id: '001',
                title: '初次见面',
                topic: '问候',
                subtitle: 'أَهْلًا وَسَهْلًا',
                cover: 'hello.svg',
                featured: true,
                heroDesc: '从第一句热情问候开始，听角色对话并跟读练习。',
              },
              {
                id: '002',
                title: '我是学生',
                topic: '身份',
                subtitle: 'أَنَا طَالِبٌ',
                cover: 'campus.png',
                featured: true,
                heroDesc: '走进校园认识新朋友，学会介绍自己和询问对方身份。',
              },
            ],
          },
          {
            id: 'materials',
            name: '日常资料',
            lessons: [
              {
                id: '001',
                title: '阿拉伯语写作常用连接词与表达',
                topic: '写作',
                subtitle: 'عِبَارَاتُ الرَّبْطِ وَالتَّعْبِيرِ',
                cover: 'campus.png',
                file: 'index.html',
                featured: true,
                heroDesc: '16 大类、60 条高频写作表达，全标符逐词中文释义，内嵌原声录音可离线朗读。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'en',
    name: '英语',
    native: 'English',
    greeting: 'Hello',
    tagline: '高频生活对话与情景跟读模块筹备中。',
    books: [],
  },
  {
    id: 'es',
    name: '西班牙语',
    native: 'Español',
    greeting: '¡Hola!',
    tagline: '实用旅游与日常交流互动剧场筹备中。',
    books: [],
  },
  {
    id: 'ja',
    name: '日语',
    native: '日本語',
    greeting: 'こんにちは',
    tagline: '日常寒暄与情景听力练习筹备中。',
    books: [],
  },
  {
    id: 'fr',
    name: '法语',
    native: 'Français',
    greeting: 'Bonjour',
    tagline: '日常问候与法式生活情景对话筹备中。',
    books: [],
  },
];
