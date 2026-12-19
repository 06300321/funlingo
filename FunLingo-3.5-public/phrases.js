/**
 * FunLingo 吉祥物句库 (phrases.js)
 * ------------------------------------------------------------
 * 想给悬浮小猫增加新句子？有两种方法：
 * 1. 最省事：双击本机的 admin.html，在「吉祥物句库管理」里选语种、填句子和中文意思，
 *    点击「导出最新 phrases.js」覆盖本文件即可。
 * 2. 手动改：直接在下面对应语种的 items 数组里仿照格式多加一行：
 *    { text: '外语句子', zh: '中文意思' },
 */

const mascotPhrases = {
  ar: {
    name: '阿拉伯语',
    bcp: 'ar-SA',
    items: [
      { text: 'أَهْلًا وَسَهْلًا', zh: '欢迎 / 你好' },
      { text: 'أَنَا طَالِبٌ', zh: '我是学生' },
      { text: 'شُكْرًا', zh: '谢谢' },
    ],
  },
  en: {
    name: '英语',
    bcp: 'en-US',
    items: [
      { text: 'Nice to meet you!', zh: '很高兴认识你！' },
      { text: 'How are you?', zh: '你好吗？' },
      { text: 'Thank you so much!', zh: '非常感谢！' },
    ],
  },
  es: {
    name: '西班牙语',
    bcp: 'es-ES',
    items: [
      { text: '¡Hola!', zh: '你好！' },
      { text: '¡Mucho gusto!', zh: '很高兴认识你！' },
      { text: 'Gracias', zh: '谢谢' },
    ],
  },
  ja: {
    name: '日语',
    bcp: 'ja-JP',
    items: [
      { text: 'こんにちは', zh: '你好' },
      { text: 'はじめまして', zh: '初次见面' },
      { text: 'ありがとうございます', zh: '非常感谢' },
    ],
  },
  fr: {
    name: '法语',
    bcp: 'fr-FR',
    items: [
      { text: 'Bonjour !', zh: '你好！' },
      { text: 'Enchanté !', zh: '幸会 / 很高兴认识你！' },
      { text: 'Merci beaucoup !', zh: '非常感谢！' },
    ],
  },
};
