const config = {
  //网页元数据
  metaData:{
    title: '我願一直向著陽光(ZGZYH)的个人主页🎉',
    description: '欢迎来到ZGZYH的奇妙世界！',
    keywords: '我願一直向著陽光,zgzyh,个人主页,个人网站',
    icon: '/img/favicon.ico'   //网页图标，支持外链
  },

  avatar: "/img/avatar.jpg", // 头像
  welcometitle: "Hi, I'm ZGZYH", // 标题

  // 颜色配置
  color: {
    themecolor: "#FFFFFF", // 主题颜色，推荐趋于亮白可带有轻微色调，例： #D1FFEC
    welcometitlecolor: "#FFFFFF", // 标题颜色 例： #7BFFC9
  },
  
  brightness: 85, // 背景亮度 --%
  blur: 5, // 毛玻璃模糊效果

  // 我的标签
  tags : ['擅长删库','擅长跑路','专搞长安（朋友）','啥也不会','不会幽默','不刚就阿','善解人意(🤔)'],

  // 默认背景壁纸
  background: {
    "pc":{   //pc端
      "type":"pic",   //"pic":静态壁纸;"video":动态壁纸
      "datainfo":{
        "title":"海洋女孩", 
        "preview":"/img/wallpaper/static/海洋女孩/image-pre.webp",
        "url":"https://i.xiaofa520.cn/pc/",     //当然，也可填写网络地址或壁纸api，如随机PC壁纸api："url":"https://t.mwm.moe/pc"
      },
    },
    "mobile":{   //移动端
      "type":"pic",
      "datainfo":{
        "title":"0001", 
        "preview":"/img/wallpaper/static-mobile/0001/image-pre.webp",
        "url":"https://i.xiaofa520.cn/m/"  //同理，随机移动端壁纸："url":"https://t.mwm.moe/mp"
      }
    }
      
  },

  //极坐标图数据
  /*polarChart:{
    skills: ['Vue.js', 'React', 'JavaScript', 'Node', 'Java', 'Python', 'linux', 'Docker', 'MySQL', 'MongoDB', 'AWS'],
    skillPoints: [85, 78, 88, 90, 80, 78, 85, 65, 82, 78, 70],
  },*/

  //社交按钮
  socialPlatformIcons: [
    {icon:"mdi-home",link:"https://wyyzxzyg.cn"},
    {icon:"mdi-github",link:"https://www.github.com/zgzyh"},
    {icon:"mdi-email",link:"mailto:2738226109@qq.com"},
    {icon:"mdi-qqchat",link:"https://qm.qq.com/q/GneX034gyO"},
    {icon:"mdi-wechat",link:"https://u.wechat.com/MMuJwmsPOV3Bpg4lvICPbaA"},
    /*{icon:"mdi-youtube",link:"https://www.youtube.com"},
    {icon:"mdi-facebook",link:"https://www.facebook.com"}*/
  ],

  //打字机
  typeWriterStrings: [
    "欢迎访问我願一直向著陽光(ZGZYH)的个人界面",
    "如果你看到了这行字，说明我已经成功吸引到了你的注意力。",
    "顶峰的少年，给了你所有细节，你却说我不是迪迦，给不了你想要的光。",
    "心简单，世界就简单，幸福才会生长；心自由，生活就自由，到哪都有快乐。",
    "生命太短，没有时间留给遗憾，若不是终点，请微笑一直向前。"
  ],

  //音乐播放配置，采用MetingJS Api(https://github.com/metowolf/MetingJS)
  /*musicPlayer:{
    server: 'netease',  //服务提供商 --网易云音乐
    type: 'playlist',   //歌单类型
    id: '2028178887'  //歌单id ---> music.163.com/#/playlist?id=2028178887
  },*/

  //壁纸数据 -----可以将壁纸文件上传到uhsea.com获取网络直链。若想调用api，请前往脚本自行修改逻辑
  wallpaper:{
    pic:[
      {"title":"海洋女孩","preview":"/img/wallpaper/static/海洋女孩/image-pre.webp","url":"/img/wallpaper/static/海洋女孩/image.png"},
      {"title":"书房夜晚","preview":"/img/wallpaper/static/书房夜晚/image-pre.webp","url":"/img/wallpaper/static/书房夜晚/image.png"},
      {"title":"安逸舒适","preview":"/img/wallpaper/static/安逸舒适/image-pre.webp","url":"/img/wallpaper/static/安逸舒适/image.png"},
      {"title":"jswcMaMj","preview":"https://file.uhsea.com/2503/76a4f03e8654d6e66bbbc7e8149c2fe33M.png","url":"https://file.uhsea.com/2503/5b8a20a5f2b269659911c9485d0d0c3f0F.png"},
      {"title":"pgtTqoqq","preview":"https://file.uhsea.com/2503/caeae6b4fc1aba41bff4ad4ec59d6d8aA5.png","url":"https://file.uhsea.com/2503/45aa0a5a31a0ae95f7cc660e3ab4148eUT.png"},
      {"title":"cvKMKhue","preview":"https://file.uhsea.com/2503/7a693bf725b501e0907ce40f18d2edc49P.png","url":"https://file.uhsea.com/2503/55e7191130d160a8e4421497308ffb67DT.png"},
      {"title":"XpxvQVoP","preview":"https://file.uhsea.com/2503/f4b6804c7189357d3252aa0f981b59c4EF.png","url":"https://file.uhsea.com/2503/66359907715d46e0a4523da0142a6f63EU.png"},
      {"title":"fVEEjEOA","preview":"https://file.uhsea.com/2503/ed0a4c0a43118ac4e2f39bab75ec19f4PI.png","url":"https://file.uhsea.com/2503/4adbf54af317a075c6b98483a552641f61.png"},
      {"title":"jgnIKMpd","preview":"https://file.uhsea.com/2503/5d4d35ed1c286afc930184231456edc9BR.png","url":"https://file.uhsea.com/2503/3bf8025d8ad7ccefcf7e72c9368a245cLL.png"},
      {"title":"mgqyySeh","preview":"https://file.uhsea.com/2503/38994dc4ef8659067537a3ea11af0927KB.png","url":"https://file.uhsea.com/2503/6e3b14778e879234826b9d5c793474ffOS.png"},
      {"title":"dSXZfZp","preview":"https://file.uhsea.com/2503/22c27ea8c1e44209a223a28026146115LS.png","url":"https://file.uhsea.com/2503/8d1203a01e7a5a639caf91ca6c9608acVL.png"},
      
    ],
    picMobile:[
      {"title":"0001","preview":"/img/wallpaper/static-mobile/0001/image-pre.webp","url":"/img/wallpaper/static-mobile/0001/image.png"},
      {"title":"0002","preview":"/img/wallpaper/static-mobile/0002/image-pre.webp","url":"/img/wallpaper/static-mobile/0002/image.png"},
      {"title":"0003","preview":"/img/wallpaper/static-mobile/0003/image-pre.webp","url":"/img/wallpaper/static-mobile/0003/image.png"},
      {"title":"0004","preview":"/img/wallpaper/static-mobile/0004/image-pre.webp","url":"/img/wallpaper/static-mobile/0004/image.png"},
      {"title":"DfNHPPcc","preview":"https://file.uhsea.com/2503/e3510f4d0286e37b828f74494230f0efM2.png","url":"https://file.uhsea.com/2503/97b50adb3d4cd6f1a4132f6d3e8c98483T.png"},
      {"title":"WIOlrGSy","preview":"https://file.uhsea.com/2503/99162abfe07e18cfe6182ca3458561ef3A.png","url":"https://file.uhsea.com/2503/609532b992163117db9b341dde87b78f3C.png"},
      {"title":"cZZwzhis","preview":"https://file.uhsea.com/2503/cf558fa1989c07726778c60be47b9928K8.png","url":"https://file.uhsea.com/2503/e27b91f1604f73d0444c807024ef7c9fI3.png"},
      {"title":"aANKZHPX","preview":"https://file.uhsea.com/2503/0aa1cb875c8c7c20afd1aa72530294350K.png","url":"https://file.uhsea.com/2503/b09b65e20e176cb0d22dbc319981b5b45L.png"},
    ],
    video:[
      {
        "title":"尼尔：机械纪元 团队",
        "preview":"/img/wallpaper/dynamic/尼尔：机械纪元 团队/Nier-Automata-Team-pre.webm",
        "url":"/img/wallpaper/dynamic/尼尔：机械纪元 团队/Nier-Automata-Team.webm"
      },
      {
        "title":"向往航天的女孩",
        "preview":"/img/wallpaper/dynamic/向往航天的女孩/Toy-Aeroplane-pre.webm",
        "url":"/img/wallpaper/dynamic/向往航天的女孩/Toy-Aeroplane.webm"
      },
    ],
    videoMobile:[
      {
        "title":"幻觉镇-gaako_illust",
        "preview":"/img/wallpaper/dynamic-mobile/幻觉镇-gaako_illust/Hallucination_town-pre.mp4",
        "url":"/img/wallpaper/dynamic-mobile/幻觉镇-gaako_illust/Hallucination_town.mp4"
      },
      {
        "title":"chuva",
        "preview":"/img/wallpaper/dynamic-mobile/chuva/chuva-pre.mp4",
        "url":"/img/wallpaper/dynamic-mobile/chuva/chuva.mp4"
      },
      {
        "title":"Doodle-小猫女仆降临",
        "preview":"/img/wallpaper/dynamic-mobile/Doodle-小猫女仆降临/d12-pre.mp4",
        "url":"/img/wallpaper/dynamic-mobile/Doodle-小猫女仆降临/d12.mp4"
      },
    ],
  },

  /*chatbot: {
  src: "https://ai.xiaofa520.cn/js/iframe.js",
  id: "chatbot-iframe",
  dataBotSrc: "https://ai.xiaofa520.cn/chat/share?shareId=kosf0l0alc7gz1k9716jganm",
  dataDefaultOpen: "false",
  dataDrag: "true",
  dataOpenIcon: "data:image/svg+xml;base64,...",
  dataCloseIcon: "data:image/svg+xml;base64,...",
},*/

  //项目卡片 其中 字段"show"控制初始卡片的text是否展开
  projectcards:[ 
    {go:"🚀 前往",img:"/img/IMG_1860.png",title:"博客（WP版）",subtitle:"个人博客", text:"这是基于WordPress的个人博客",url:"https://wyyzxzyg.cn",show:false},
    {go:"📝 前往",img:"/img/IMG_1860.png",title:"博客（Vue版）",subtitle:"技术博客", text:"这是基于VuePress的技术博客",url:"https://blogs.wyyzxzyg.cn",show:false},
    {go:"🗂️ 前往",img:"/img/IMG_4238.png",title:"下载站",subtitle:"提供网络资源", text:"本下载站由橘络信息科技工作室提供计算机及其他资源，可供下载使用。",url:"https://download.juluo.org",show:false},
    {go:"🌏 前往",img:"https://whois.wyyzxzyg.cn/favicon.ico",title:"WHOIS查询",subtitle:"网站WHOIS查询工具", text:"自己搭建的WHOIS查询平台。",url:"https://whois.wyyzxzyg.cn",show:false},
  /*{go:"🗃 前往",img:"/img/sunshine.jpg",title:"Project 5",subtitle:"5,000 miles of wonder", text:"If you see this line, I've managed to get your attention.",url:"https://leleo.top",show:false},
    {go:"🎨 前往",img:"/img/sunshine.jpg",title:"Project 6",subtitle:"6,000 miles of wonder", text:"If you see this line, I've managed to get your attention.",url:"https://leleo.top",show:false},
    {go:"💍 前往",img:"/img/sunshine.jpg",title:"Project 7",subtitle:"7,000 miles of wonder", text:"If you see this line, I've managed to get your attention.",url:"https://leleo.top",show:false},
    {go:"🔍 前往",img:"/img/sunshine.jpg",title:"Project 8",subtitle:"8,000 miles of wonder", text:"If you see this line, I've managed to get your attention.",url:"https://leleo.top",show:false},*/
  ],

  // 友情链接（/友情链接 页面）
  friendLinks: {
    // 自定义检测接口（可选）。若填写，提交时会 POST { domain } 到该地址，
    // 期望返回 { title, description, logo, online }；留空则使用前端公共 CORS 代理检测。
    detectApi: '/api/detect',
    // 友链分类
    categories: ['个人主页', '技术博客', '资源站点', '工具站点', '友情站点'],
    // 种子友链（演示数据，可替换为真实友链）
    links: [
      {
        name: 'WHOIS 查询',
        url: 'https://whois.wyyzxzyg.cn',
        logo: '',
        description: '自己搭建的网站 WHOIS 查询工具。',
        category: '工具站点',
        status: 'online',
        linkedBack: true,
        clicks: 1,
        updatedAt: '2026-12-23',
      },
      {
        name: '我願一直向著陽光の博客',
        url: 'https://wyyzxzyg.cn',
        logo: '',
        description: '基于 WordPress 搭建的个人博客。',
        category: '技术博客',
        status: 'online',
        linkedBack: true,
        clicks: 0,
        updatedAt: '2026-12-23',
      },
      {
        name: '技术博客（VuePress 版）',
        url: 'https://blogs.wyyzxzyg.cn',
        logo: '',
        description: '基于 VuePress 搭建的技术博客。',
        category: '技术博客',
        status: 'online',
        linkedBack: true,
        clicks: 0,
        updatedAt: '2026-12-20',
      },
      {
        name: '橘络下载站',
        url: 'https://download.juluo.org',
        logo: '',
        description: '提供计算机及其他网络资源下载。',
        category: '资源站点',
        status: 'online',
        linkedBack: false,
        clicks: 0,
        updatedAt: '2026-12-18',
      },
    ],
  },

  statement: ["Copyright © 2025 我願一直向著陽光."],
}

export default config
