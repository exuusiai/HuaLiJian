// 可随前端发布。只放美术资源、展示信息和组件 ID。空资源使用占位图。
// 普通脚本保留双击 index.html 的能力，同时可从 Node 加载做契约测试。
;(() => {
  const catalog = {
    schemaVersion: 1,
    defaultTheme: 'studio',
    cover: 'assets/bedroom.png',
    // 自由画室可先邀请的客席艺术家。关卡奖励根据存档单独合并。
    guests: [],
    chapters: [{id:'colors', title:'颜色的秘密'}],
    themes: {
      grid: {
        tokens: {
          paper: '#f8f6ee', surface: '#fffefa', text: '#202120', muted: '#605f5a',
          accent: '#204f9e', emphasis: '#d8432d', highlight: '#f5c944', portrait: '#b8cdeb',
          border: '#cecabd', error: '#983928', radius: '6px', shadow: '4px 4px',
          font: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        logo: null, rewardView: 'default',
      },
      paper: {
        tokens: {
          paper: '#f8f5ee', surface: '#fffdf7', text: '#283748', muted: '#57665e',
          accent: '#315f53', emphasis: '#ae492f', highlight: '#f3da98', portrait: '#dde9e1',
          border: '#c4cdbf', error: '#983928', radius: '18px', shadow: '0 4px #28374820',
          font: '"Songti SC", "Noto Serif CJK SC", serif',
        },
        logo: null, rewardView: 'default',
      },
    },
    // 编号、姓名与展厅的 18 张原版头像一致。名册只负责展示，权限来自正式单元回执。
    artists: Object.fromEntries([
      ['mondrian','蒙德里安','直线','assets/portraits/1.webp'],
      ['matisse','马蒂斯','色块','assets/portraits/2.webp'],
      ['kandinsky','康定斯基','组合','assets/portraits/3.webp'],
      ['morris','威廉·莫里斯','图案','assets/portraits/4.webp'],
      ['korin','尾形光琳','轮廓','assets/portraits/5.webp'],
      ['fengzikai','丰子恺','简笔','assets/portraits/6.webp'],
      ['vangogh','梵高','笔触与节奏','assets/portraits/7.webp'],
      ['zhuda','朱耷','留白','assets/portraits/8.webp'],
      ['qibaishi','齐白石','浓淡','assets/portraits/9.webp'],
      ['signac','西涅克','色彩','assets/portraits/10.webp'],
      ['seurat','修拉','混色','assets/portraits/11.webp'],
      ['monet','莫奈','光影','assets/portraits/12.webp'],
      ['blanchard','布兰查德','解构','assets/portraits/13.webp'],
      ['grandville','格朗维尔','幻想','assets/portraits/14.webp'],
      ['arcimboldo','阿尔钦博托','重组','assets/portraits/15.webp'],
      ['lisong','李嵩','细节','assets/portraits/16.webp'],
      ['hokusai','葛饰北斋','空间','assets/portraits/17.webp'],
      ['zhangzeduan','张择端','场景','assets/portraits/18.webp'],
    ].map(([id,name,focus,src],i)=>[id,{name,focus,number:i+1,avatars:{default:src}}])),
    inks:{'vangogh-swirl':{name:'星夜笔刷'}},
    artworks:{'the-starry-night':{title:'星月夜',year:'1889'}},
    units:[{
      unitId:'starry-night',revision:1,chapter:'colors',title:'点亮星月夜',
      artistId:'vangogh',inkId:'vangogh-swirl',artworkId:'the-starry-night',
      activity:'starryNight',exercise:'default',integrated:true,
      intro:'用手指画一阵风，点亮星星，再给山脚下的小镇挑一盏灯。'
    }],
  }
  catalog.artists.vangogh.bio='梵高是荷兰画家。他画过向日葵，也画过深蓝的夜空。在《星月夜》里，他把一笔笔短线排成旋涡。顺着它们看，风好像也有了形状。'
  catalog.themes.studio = {
    ...catalog.themes.paper,
    tokens:{...catalog.themes.paper.tokens, paper:'#faf5e9', accent:'#286758', text:'#303e39', emphasis:'#b95837', muted:'#66665a'}
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog
  else globalThis.ArtCatalog = catalog
})()
