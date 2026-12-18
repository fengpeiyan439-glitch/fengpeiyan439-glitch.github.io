import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  Play,
  Pause,
  Upload,
  Check,
  X,
  Menu,
  Sparkles,
  Send,
  Image as ImageIcon,
  Copy,
  FolderArchive,
  Plus,
  ZoomIn,
  Database,
  Download,
  Trash2,
  Link2,
  Code2,
  RefreshCw,
  FileText,
} from 'lucide-react';

// ============================================================================
// 0. 永久媒体固化配置区（GitHub 仓库直连 + 自动 CDN 容错）
// ============================================================================
const GITHUB_REPO_OWNER = 'fengpeiyan439-glitch';
const GITHUB_REPO_NAME = '-';
const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/main`;
const GITHUB_MASTER_BASE = `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/master`;

function buildGitHubRawUrl(filePath, branch = 'main') {
  const encodedPath = filePath
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  // 直接使用 raw.githubusercontent.com，无 50MB 仓库体积限制，首刷即秒开
  return `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/${branch}/${encodedPath}`;
}

function handleMediaImgError(e) {
  const img = e.currentTarget;
  const step = Number(img.dataset.fallbackStep || 0);
  const currentSrc = img.src || '';
  if (step === 0 && currentSrc.startsWith(`${GITHUB_RAW_BASE}/`)) {
    img.dataset.fallbackStep = '1';
    img.src = currentSrc.replace(GITHUB_RAW_BASE, GITHUB_MASTER_BASE);
  }
}

const DEFAULT_MEDIA_CONFIG = {
  // 首屏背景视频（已永久绑定 GitHub 仓库根目录 gemini_generated_video.mp4，加载失败时自动降级 3D 红光网格 Canvas）
  heroVideo: buildGitHubRawUrl('gemini_generated_video.mp4'),
  // 关于我左侧 3D/个人形象照
  aboutAvatar: '',
  // 五大板块精选案例云文档 / PDF 在线跳转链接（填入飞书/腾讯文档/语雀/网盘等公开分享链接后，点击「查看案例详情」将直接跳转，换电脑也能打开）
  projectPdfs: {
    // 01 活动会务会展设计
    'event-01': 'https://my.feishu.cn/file/QSP9byliSohsvFxhohEcD7BLn3f?from=from_copylink', // 01 光环里商业盛典开业仪式主视觉
    'event-02': 'https://my.feishu.cn/file/QeI7bP9cnoeHoax03UpcpcVRncf?from=from_copylink', // 02 宜宾博物院主题文化活动全案
    'event-03': '', // 03 四川省篮球总决赛（村BA）会务视觉
    'event-04': '', // 04 其他主视觉
    // 02 IP设计
    'ip-01': 'https://my.feishu.cn/file/M88ubOJkqol9Z3xY0W2cJRe6nNg?from=from_copylink', // 01 XIN立方IP设计
    'ip-02': 'https://my.feishu.cn/file/GnrAbfGnBoETsUxXVoMcf3hjnmg?from=from_copylink', // 02 竹海熊猫IP设计
    'ip-03': 'https://my.feishu.cn/file/AvwFbXBG4oQ6gvxUvFWcX7AYnkf?from=from_copylink', // 03 十八间IP设计
    'ip-04': 'https://my.feishu.cn/file/YYIsbCDiYorUvKxHvhmc5wzEnrd?from=from_copylink', // 04 宜宾市三中IP设计
    'ip-05': '', // 05 其他IP设计
    // 03 氛围打造
    'atmosphere-01': 'https://my.feishu.cn/file/NQCNbutHDozWqPxBi4fc3Hwqnbd?from=from_copylink', // 01 竹海七彩竹光营地打造
    'atmosphere-02': 'https://my.feishu.cn/file/ChlQbs6RXoDiVJx7Ru2c2R8Gngc?from=from_copylink', // 02 珙县非遗街区
    'atmosphere-03': 'https://my.feishu.cn/file/SucgbMBrkoIJDjxthZ8ciZBXnxg?from=from_copylink', // 03 五粮液马年氛围打造
    'atmosphere-04': 'https://my.feishu.cn/file/KdhJbo4ufoE6eSxLK6rcs7NYnLe?from=from_copylink', // 04 竹海花溪十三桥氛围
    // 04 文化墙设计
    'wall-01': 'https://my.feishu.cn/file/O4RVbngT0ojtI3xbVJWcAKHTnkc?from=from_copylink', // 01 高新投文化墙
    'wall-02': 'https://my.feishu.cn/file/PVclbsRk0o6kdLxbm6ycaLNnnEe?from=from_copylink', // 02 五粮液529文化墙
    'wall-03': 'https://my.feishu.cn/file/HdihbRBMEo46o4xpXtBcJcKLn1f?from=from_copylink', // 03 成都理工文化墙
    // 05 海报物料等设计
    'poster-05': '', // 05 海报物料等设计图片集
  },
  // 五大板块精选案例 16:9 图片槽位（0=左上 1=左下 2=右侧主图；05其他IP支持 0~5 共6张）
  slots: {
    // 01 活动会务会展设计（.3 对应右侧主视觉大图）
    'event-01-0': buildGitHubRawUrl('1.1.png'),
    'event-01-1': buildGitHubRawUrl('1.2.png'),
    'event-01-2': buildGitHubRawUrl('1.3.png'),
    'event-02-0': buildGitHubRawUrl('2.1.png'),
    'event-02-1': buildGitHubRawUrl('2.2.jpg'),
    'event-02-2': buildGitHubRawUrl('2.3.jpg'),
    'event-03-0': buildGitHubRawUrl('3.1.png'),
    'event-03-1': buildGitHubRawUrl('3.2.png'),
    'event-03-2': buildGitHubRawUrl('3.3.png'),
    'event-04-0': buildGitHubRawUrl('4.1.png'),
    'event-04-1': buildGitHubRawUrl('4.2.png'),
    'event-04-2': buildGitHubRawUrl('4.3.png'),

    // 02 IP设计（全部 18 张作品图，含 05 其他IP 6 张）
    'ip-01-0': buildGitHubRawUrl('IP1.1.jpg'),
    'ip-01-1': buildGitHubRawUrl('IP1.2.jpg'),
    'ip-01-2': buildGitHubRawUrl('IP1.3.png'),
    'ip-02-0': buildGitHubRawUrl('IP2.1.jpg'),
    'ip-02-1': buildGitHubRawUrl('IP2.2.png'),
    'ip-02-2': buildGitHubRawUrl('IP2.3.jpg'),
    'ip-03-0': buildGitHubRawUrl('IP3.1.png'),
    'ip-03-1': buildGitHubRawUrl('IP3.2.png'),
    'ip-03-2': buildGitHubRawUrl('IP3.3.png'),
    'ip-04-0': buildGitHubRawUrl('IP4.1.png'),
    'ip-04-1': buildGitHubRawUrl('IP4.2.png'),
    'ip-04-2': buildGitHubRawUrl('IP4.3.png'),
    'ip-05-0': buildGitHubRawUrl('IP5.1.png'),
    'ip-05-1': buildGitHubRawUrl('IP5.2.jpg'),
    'ip-05-2': buildGitHubRawUrl('IP5.3.jpg'),
    'ip-05-3': buildGitHubRawUrl('IP5.4.png'),
    'ip-05-4': buildGitHubRawUrl('IP5.5png.png'),
    'ip-05-5': buildGitHubRawUrl('IP5.6.jpg'),

    // 04 文化墙设计（截图确认前 4 张，其余文化墙 / 氛围打造 / 海报物料由同步引擎自动拉取）
    'wall-01-0': buildGitHubRawUrl('文化墙1.1.jpg'),
    'wall-01-1': buildGitHubRawUrl('文化墙1.2.jpg'),
    'wall-01-2': buildGitHubRawUrl('文化墙1.3.jpg'),
    'wall-02-0': buildGitHubRawUrl('文化墙2.1.jpg'),
  },
};

function getInitialDefaultSlots() {
  const result = {};
  Object.entries(DEFAULT_MEDIA_CONFIG.slots || {}).forEach(([slotKey, url]) => {
    if (!url) return;
    const rawName = decodeURIComponent(url.split('/').pop() || slotKey);
    result[slotKey] = {
      url,
      externalUrl: url,
      name: rawName,
      folder: 'GitHub 永久作品库',
    };
  });
  return result;
}

// ============================================================================
// 1. 全局杂志排版样式与自定义滚动条
// ============================================================================
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Kanit:wght@600;700;800;900&family=Noto+Sans+SC:wght@300;400;500;700;900&display=swap');

  html {
    scroll-behavior: smooth;
    background-color: #050505;
    color: #ffffff;
    font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  body {
    background-color: #050505;
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
  }

  ::selection {
    background-color: #FF261B;
    color: #ffffff;
  }

  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: #050505;
  }

  ::-webkit-scrollbar-thumb {
    background: #26262C;
    border-radius: 9999px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #FF261B;
  }
`;

// ============================================================================
// 2. 核心导航、经历、服务与五大板块精选全案数据配置
// ============================================================================
const NAV_LINKS = [
  { id: 'works', code: 'WORKS', label: '作品集' },
  { id: 'about', code: 'ABOUT', label: '关于我' },
  { id: 'services', code: 'SERVICES', label: '核心服务' },
  { id: 'projects', code: 'PROJECTS', label: '精选案例' },
  { id: 'contact', code: 'CONTACT', label: '联系合作' },
];

const NOW_BUILDING_TAGS = [
  'AIGC 商业视觉工作流',
  '政企大型会务主视觉',
  '原创 3D/潮玩 IP 孵化',
  '文旅沉浸式空间美陈',
  '品牌 VI 与企业文化墙',
];

const CAREER_TIMELINE = [
  {
    period: '2024.09 – 至今',
    company: '四川实度文创',
    role: 'AIGC / 平面设计师',
    summary:
      '主导 AI 辅助创意生成与大型政企文旅视觉落地，负责 Xin立方 IP、竹海熊猫 IP、2024 世界动力电池大会、竹博会、宜宾博物院活动、五粮液文化墙及高校文化墙全案设计，并受邀为宜宾学院讲授 AI 设计专题课程。',
  },
  {
    period: '2024.07 – 2024.09',
    company: '四川火星时代文化传媒有限公司',
    role: '平面设计师',
    summary:
      '负责各类大型文化演艺活动与剧场演出的主 KV 海报设计、视觉规范延展及线下活动导视、舞台周边物料的落地执行。',
  },
  {
    period: '2023.02 – 2024.05',
    company: '乐桃文化创意有限公司',
    role: '平面设计师',
    summary:
      '深耕商业地产全案营销与企业品牌 VI 系统建设，服务宜宾绿地、丝丽雅、长江荟、量典启辰、鸿山翡丽等十余家商业与地产客户。',
  },
];

const SERVICES_LIST = [
  {
    num: '01',
    en: 'EVENT & EXHIBITION DESIGN',
    name: '活动会务会展设计',
    desc: '针对国家级产业大会、商业启幕盛典、博物馆文化活动及大型体育赛事，提供主视觉 KV、舞台舞美延展、全套导视与会务物料统筹。',
    tools: ['主视觉 KV', '舞台舞美延展', '导视与会务物料', '印刷落地规范'],
  },
  {
    num: '02',
    en: 'IP CHARACTER & MASCOT DESIGN',
    name: 'IP设计',
    desc: '结合地域文脉与品牌基因，运用 AIGC 概念推演与矢量精修构建高辨识度原创 IP 角色、三视图设定、表情动作库及文创衍生延展。',
    tools: ['Midjourney / 即梦', '角色三视图', '动态表情延展', '潮玩文创衍生'],
  },
  {
    num: '03',
    en: 'SPATIAL ATMOSPHERE & INSTALLATION',
    name: '氛围打造',
    desc: '聚焦文旅景区夜游营地、非遗历史街区、节庆主题美陈与商业打卡装置，打造兼具沉浸感与社交传播力的线下空间氛围体验。',
    tools: ['文旅空间美陈', '节庆氛围装置', '打卡动线规划', '夜间灯光氛围'],
  },
  {
    num: '04',
    en: 'BRAND & CAMPUS CULTURAL WALL',
    name: '文化墙设计',
    desc: '为头部酒企、国资平台及高等院校定制品牌文化展厅与走廊文化墙，兼顾空间尺度比例、立体分层工艺与品牌叙事逻辑。',
    tools: ['品牌叙事梳理', '空间立面排版', '亚克力/金属工艺', '施工深化图纸'],
  },
  {
    num: '05',
    en: 'POSTER & PRINT COLLATERAL',
    name: '海报物料等设计',
    desc: '覆盖品牌 VI 识别系统、节气营销主海报、商业画册、新媒体视觉及 AIGC 动态视频物料，以高标准视觉语言赋能品牌日常传播。',
    tools: ['品牌 VI 系统', '商业创意海报', '画册与包装', 'AIGC 动态视觉'],
  },
];

const PROJECTS_BY_PILLAR = [
  {
    pillarId: 'event',
    pillarNum: '01',
    pillarName: '活动会务会展设计',
    pillarEn: 'EVENT & EXHIBITION DESIGN',
    ready: true,
    status: '4 组全案已上线',
    projects: [
      {
        num: '01',
        year: '2024 – 2025',
        category: 'COMMERCIAL OPENING // 商业启幕仪式视觉',
        title: '光环里商业盛典开业仪式主视觉',
        client: '宜宾光环里商业项目',
        role: '主视觉设计 / 现场全套物料延展',
        tools: ['Illustrator', 'Photoshop', 'CorelDRAW', 'AIGC辅助'],
        folderHint: '光环里',
        matchKeywords: ['光环里', '开业'],
        themes: ['fest-sub1', 'fest-sub2', 'fest-main'],
        summary:
          '围绕商业综合体盛大启幕的仪式感与城市潮流调性，打造极具视觉张力的开业主 KV 视觉系统，统筹主舞台背景、启动装置、美陈打卡点及全场导视物料落地。',
        deliverables: ['开业盛典主视觉 KV', '主舞台与启动仪式背景板', '商业街区道旗与导视系统', '媒体邀请函与礼宾物料'],
      },
      {
        num: '02',
        year: '2024 – 2025',
        category: 'MUSEUM CULTURE // 博物馆主题文化活动',
        title: '宜宾博物院主题文化活动全案',
        client: '宜宾博物院',
        role: '活动视觉主创 / 展陈物料设计',
        tools: ['Photoshop', 'Illustrator', 'CorelDRAW'],
        folderHint: '博物院',
        matchKeywords: ['博物院', '宜宾博物院'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '深挖宜宾历史文脉与馆藏文物美学元素，为博物院重点节庆与社教主题活动定制兼具东方雅韵与当代审美的视觉识别及互动展陈物料。',
        deliverables: ['主题文化活动主海报 KV', '馆内互动打卡美陈装置', '研学手册与文创周边视觉', '线上新媒体宣发长图'],
      },
      {
        num: '03',
        year: '2024',
        category: 'SPORTS EVENT // 省级大型体育赛事会务',
        title: '四川省篮球总决赛（村BA）会务视觉',
        client: '四川省“村BA”篮球总决赛组委会',
        role: '赛事主视觉 / 场馆氛围延展设计',
        tools: ['Illustrator', 'Photoshop', 'CorelDRAW'],
        folderHint: '篮球',
        matchKeywords: ['篮球', '村BA', '总决赛'],
        themes: ['expo-sub1', 'expo-sub2', 'expo-main'],
        summary:
          '融合热血竞技张力与巴蜀乡土文化活力，构建从赛场围挡、颁奖台背板、秩序册到荣誉证书与嘉宾证件的完整大型赛事会务视觉体系。',
        deliverables: ['总决赛官方主视觉 KV', '篮球场馆围挡与颁奖台视觉', '参赛证/嘉宾证/秩序册物料', '荣誉奖杯与证书版式设计'],
      },
      {
        num: '04',
        year: '2024',
        category: 'SUMMIT & EXPO // 国家级产业大会与展会',
        title: '其他主视觉',
        client: '世界动力电池大会 / 竹博会等大型政企会务',
        role: '主视觉设计 / 会展物料延展',
        tools: ['Illustrator', 'Photoshop', 'CorelDRAW', 'AIGC辅助'],
        folderHint: '其他',
        matchKeywords: ['动力电池', '竹博会', '主视觉'],
        themes: ['expo-sub1', 'fest-sub2', 'expo-main'],
        summary:
          '服务世界动力电池大会、国际竹产业交易博览会等高规格政企会议会展项目，以严谨的网格秩序与宏大视觉叙事完成主 KV 及多场景会务物料落地。',
        deliverables: ['大会主视觉及多比例大屏适配', '主会场舞台与签到墙设计', '嘉宾证照与手提袋物料', '城市户外氛围宣传界面'],
      },
    ],
  },
  {
    pillarId: 'ip',
    pillarNum: '02',
    pillarName: 'IP设计',
    pillarEn: 'IP CHARACTER & MASCOT DESIGN',
    ready: true,
    status: '5 组全案已上线',
    projects: [
      {
        num: '01',
        year: '2024 – 2025',
        category: 'BRAND MASCOT // 商业空间潮流 IP 孵化',
        title: 'XIN立方IP设计',
        client: 'XIN立方商业文创项目',
        role: 'IP 主创设计师 / AIGC 概念控图',
        tools: ['Midjourney', '即梦', 'Illustrator', 'Photoshop'],
        folderHint: 'XIN立方',
        matchKeywords: ['xin', '立方'],
        themes: ['ip-sub1', 'ip-sub2', 'ip-main'],
        summary:
          '以几何立方体与未来潮流玩偶为灵感原型，通过 AIGC 快速迭代多维造型与材质质感，完成从角色核心设定、三视图规范到商业美陈落地的全链路孵化。',
        deliverables: ['XIN立方主形象与三视图规范', '多姿态潮流动作延展', '商业空间美陈雕塑效果图', '品牌联名文创周边应用'],
      },
      {
        num: '02',
        year: '2024 – 2025',
        category: 'CULTURAL TOURISM IP // 城市文旅地域 IP',
        title: '竹海熊猫IP设计',
        client: '蜀南竹海文旅项目',
        role: 'IP 角色设计 / 文旅衍生延展',
        tools: ['Midjourney', '即梦', 'Illustrator', 'Photoshop'],
        folderHint: '竹海熊猫',
        matchKeywords: ['熊猫', '竹海熊猫'],
        themes: ['ip-sub1', 'ip-sub2', 'ip-main'],
        summary:
          '将宜宾蜀南竹海的翠竹意象与国宝熊猫深度融合，塑造兼具东方灵气与亲和力的文旅吉祥物形象，广泛应用于景区导视、表情包及文创伴手礼。',
        deliverables: ['竹海熊猫核心角色设定', '景区导视与游览趣味插画', '社交平台系列表情包', '文创盲盒与伴手礼包装'],
      },
      {
        num: '03',
        year: '2024',
        category: 'HOSPITALITY IP // 精品文旅宿集品牌 IP',
        title: '十八间IP设计',
        client: '十八间文旅品牌',
        role: '品牌 IP 形象设计 / 应用系统',
        tools: ['Illustrator', 'Photoshop', '即梦'],
        folderHint: '十八间',
        matchKeywords: ['十八间'],
        themes: ['ip-sub1', 'ip-sub2', 'ip-main'],
        summary:
          '提炼东方院落美学与在地生活趣味，为“十八间”打造温润雅致的品牌专属 IP 角色，赋能客房用品、茶礼包装及空间导视识别体验。',
        deliverables: ['十八间品牌主 IP 形象', '节气主题角色插画延展', '客房文创与茶礼包装视觉', '线下指引标识系统应用'],
      },
      {
        num: '04',
        year: '2024',
        category: 'CAMPUS MASCOT // 校园文化吉祥物 IP',
        title: '宜宾市三中IP设计',
        client: '四川省宜宾市第三中学校',
        role: '校园 IP 形象主创设计',
        tools: ['Illustrator', 'Photoshop', 'AIGC辅助'],
        folderHint: '三中',
        matchKeywords: ['三中', '宜宾市三中'],
        themes: ['ip-sub1', 'ip-sub2', 'ip-main'],
        summary:
          '紧扣宜宾市三中校训精神与青春阳光的学子风貌，设计富有朝气与荣誉感的校园吉祥物形象，应用于校庆盛典、校园文创及运动会视觉体系。',
        deliverables: ['校园吉祥物主形象与三视图', '学科与社团主题造型延展', '校庆纪念徽章与文创周边', '校园文化墙互动应用'],
      },
      {
        num: '05',
        year: '2024 – 2025',
        category: 'IP ARCHIVE // 多元原创 IP 与潮玩角色精选',
        title: '其他IP设计',
        slotCount: 6,
        client: '多元商业与政企定制 IP 合集',
        role: 'IP 角色设计师 / AIGC 视觉生成',
        tools: ['Midjourney', '即梦', 'Illustrator', 'Photoshop'],
        folderHint: '其他IP',
        matchKeywords: ['其他ip', 'ip5'],
        themes: ['ip-main', 'ip-sub1', 'ip-sub2', 'fest-main', 'space-main', 'expo-main'],
        summary:
          '汇集政企宣传、商业品牌及潮流文创领域的多组原创 IP 角色探索与商业落地作品，展现从扁平矢量插画到 3D 盲盒质感的多风格驾驭能力。',
        deliverables: ['多风格原创 IP 角色设定集', '3D 潮玩质感渲染与三视图', '商业品牌吉祥物升级方案', '文创衍生品落地效果图'],
      },
    ],
  },
  {
    pillarId: 'atmosphere',
    pillarNum: '03',
    pillarName: '氛围打造',
    pillarEn: 'SPATIAL ATMOSPHERE & INSTALLATION',
    ready: true,
    status: '4 组全案已上线',
    projects: [
      {
        num: '01',
        year: '2024 – 2025',
        category: 'ECO CAMPING // 文旅景区夜游营地氛围',
        title: '竹海七彩竹光营地打造',
        client: '蜀南竹海文旅景区',
        role: '空间氛围视觉 / 美陈装置设计',
        tools: ['Photoshop', 'Illustrator', 'CorelDRAW', '即梦'],
        folderHint: '七彩竹光',
        matchKeywords: ['七彩', '竹光', '营地'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '结合竹林自然生态与光影艺术装置，为七彩竹光营地规划门头形象、打卡美陈点位、夜游灯光标识及露营主题视觉物料，打造沉浸式森林夜游体验。',
        deliverables: ['营地入口主门头视觉设计', '七彩竹光打卡装置与指示牌', '露营市集氛围旗帜与灯箱', '夜游宣传主视觉海报'],
      },
      {
        num: '02',
        year: '2024',
        category: 'HERITAGE DISTRICT // 历史非遗街区焕新',
        title: '珙县非遗街区',
        client: '宜宾珙县文旅项目',
        role: '街区视觉统筹 / 文化美陈设计',
        tools: ['Illustrator', 'CorelDRAW', 'Photoshop'],
        folderHint: '珙县非遗',
        matchKeywords: ['珙县', '非遗', '街区'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '萃取珙县非物质文化遗产技艺与民俗图腾，通过现代设计语言转译为街区立面装饰、非遗工坊导视牌及沉浸式文化体验节点，激活老街文旅活力。',
        deliverables: ['非遗街区整体视觉导视系统', '传统技艺主题美陈小品', '街区商铺招牌与文化橱窗', '非遗文化节活动氛围物料'],
      },
      {
        num: '03',
        year: '2025',
        category: 'FESTIVE BRANDING // 头部酒企新春氛围打造',
        title: '五粮液马年氛围打造',
        client: '五粮液集团',
        role: '节庆氛围主创 / 美陈装置设计',
        tools: ['Photoshop', 'Illustrator', 'CorelDRAW', 'AIGC辅助'],
        folderHint: '五粮液马年',
        matchKeywords: ['五粮液马年', '马年', '五粮液'],
        themes: ['fest-sub1', 'fest-sub2', 'fest-main'],
        summary:
          '紧扣五粮液“大国浓香·和美五粮”品牌基因与马年新春祥瑞寓意，构建高端大气的园区节日美陈装置、主视觉雕塑及新春贺岁氛围物料体系。',
        deliverables: ['马年新春主题美陈主装置', '园区主干道灯杆旗与迎宾门头', '新春互动打卡点与灯光小品', '节庆专属视觉规范手册'],
      },
      {
        num: '04',
        year: '2024',
        category: 'SCENIC CORRIDOR // 景区景观节点氛围营造',
        title: '竹海花溪十三桥氛围',
        client: '蜀南竹海花溪十三桥景区',
        role: '景区氛围设计 / 节点美陈视觉',
        tools: ['Photoshop', 'Illustrator', 'CorelDRAW'],
        folderHint: '花溪十三桥',
        matchKeywords: ['花溪', '十三桥'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '依托花溪十三桥山水古桥意境，将诗词文化、竹韵水景与浪漫打卡美陈有机融合，打造移步换景的沉浸式文旅漫游氛围体验。',
        deliverables: ['十三桥节点主题打卡装置', '古桥诗词文化景墙与导视', '汉服游园会节庆氛围布置', '景区文旅宣传视觉物料'],
      },
    ],
  },
  {
    pillarId: 'wall',
    pillarNum: '04',
    pillarName: '文化墙设计',
    pillarEn: 'BRAND & CAMPUS CULTURAL WALL',
    ready: true,
    status: '3 组全案已上线',
    projects: [
      {
        num: '01',
        year: '2024',
        category: 'CORPORATE SPACE // 国资平台企业文化空间',
        title: '高新投文化墙',
        client: '宜宾高新投资集团',
        role: '企业文化墙主创 / 施工工艺深化',
        tools: ['CorelDRAW', 'Illustrator', 'Photoshop'],
        folderHint: '高新投',
        matchKeywords: ['高新投'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '围绕高新投产业赋能与科技引领的企业定位，以现代几何模块化版式结合金属烤漆与亚克力立体字工艺，打造严谨、大气且具时代感的企业文化长廊。',
        deliverables: ['企业发展历程与战略文化墙', '党建与荣誉展示区立面设计', '材质工艺标注与施工深化图', '办公空间导视识别系统'],
      },
      {
        num: '02',
        year: '2024',
        category: 'BRAND HERITAGE // 名酒企业专题文化展墙',
        title: '五粮液529文化墙',
        client: '五粮液集团',
        role: '品牌文化空间视觉 / 展墙设计',
        tools: ['CorelDRAW', 'Photoshop', 'Illustrator'],
        folderHint: '五粮液529',
        matchKeywords: ['529', '五粮液529'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '将五粮液深厚的酿造匠心与 529 专题文化脉络凝练为富有仪式感的空间展墙叙事，兼顾观展动线节奏、灯光层次与高规格落地工艺品质。',
        deliverables: ['529 主题文化展墙全景方案', '核心图文信息可视化排版', '立体造型与背光工艺深化图', '现场安装效果校对与落地'],
      },
      {
        num: '03',
        year: '2024',
        category: 'UNIVERSITY SPACE // 高等院校育人文化阵地',
        title: '成都理工文化墙',
        client: '成都理工大学（宜宾校区）',
        role: '校园文化空间设计 / 视觉统筹',
        tools: ['CorelDRAW', 'Illustrator', 'Photoshop'],
        folderHint: '成都理工',
        matchKeywords: ['成都理工', '理工'],
        themes: ['space-sub1', 'space-sub2', 'space-main'],
        summary:
          '紧扣成都理工大学“穷究于理、成就于工”的校训底蕴，为教学楼与公共空间设计兼具学术厚重感与青年活力的学科文化墙及育人展示长廊。',
        deliverables: ['学院历史与学科特色文化墙', '师生风采与科研成果展示栏', '走廊导视与空间色彩规范', '落地材质工艺施工图纸'],
      },
    ],
  },
  {
    pillarId: 'poster',
    pillarNum: '05',
    pillarName: '海报物料等设计',
    pillarEn: 'POSTER & PRINT COLLATERAL',
    ready: true,
    isGalleryMode: true,
    gallerySlotCount: 9,
    status: '统一大类图片集',
    projects: [
      {
        num: '05',
        year: '2023 – 2026',
        category: 'POSTER & VI COLLATERAL // 商业海报 · 品牌物料 · 节气视觉精选集',
        title: '海报物料等设计图片集',
        client: '商业地产 / 政企文旅 / 餐饮零售等多元客户',
        role: '品牌视觉与平面主创设计师',
        tools: ['Photoshop', 'Illustrator', 'CorelDRAW', 'Midjourney', '即梦'],
        themes: [
          'fest-main',
          'expo-main',
          'space-main',
          'ip-main',
          'fest-sub1',
          'expo-sub1',
          'space-sub1',
          'ip-sub1',
          'fest-sub2',
        ],
        summary:
          '精选商业营销主海报、二十四节气创意视觉、品牌 VI 应用延展、画册折页及新媒体传播物料，统一以 16:9 展板矩阵呈现多元视觉风格与商业落地表现力。',
        deliverables: ['活动主视觉与节点营销海报', '品牌 Logo 与 VI 基础应用系统', '宣传画册、折页与包装物料', 'AIGC 创意视觉与新媒体配图'],
      },
    ],
  },
];

// 双排作品矩阵卡片与五大核心板块实时同步（标题、分类、图片及点击跳转全联动）
const ALL_PILLAR_CARDS = PROJECTS_BY_PILLAR.flatMap((pillar) =>
  pillar.projects.map((proj, pIdx) => ({
    id: `${pillar.pillarId}-${proj.num}-${pIdx}`,
    pillarId: pillar.pillarId,
    category: `${pillar.pillarNum} // ${pillar.pillarName}`,
    year: proj.year,
    title: proj.title,
    pillarTag: pillar.pillarEn,
    slotKeys: pillar.isGalleryMode
      ? ['poster-01-0', 'poster-01-1', 'poster-01-2']
      : [`${pillar.pillarId}-${proj.num}-2`, `${pillar.pillarId}-${proj.num}-0`, `${pillar.pillarId}-${proj.num}-1`],
    fallbackTheme: proj.themes?.[2] || proj.themes?.[0] || 'fest-main',
  }))
);

const MARQUEE_ROW_1 = ALL_PILLAR_CARDS.filter((_, idx) => idx % 2 === 0);
const MARQUEE_ROW_2 = ALL_PILLAR_CARDS.filter((_, idx) => idx % 2 === 1);

const INQUIRY_SCOPES = [
  '活动会务会展设计',
  'IP 角色与潮玩设计',
  '氛围打造与空间美陈',
  '企业/校园文化墙设计',
  '海报物料与品牌 VI',
  '全职 / 资深设计师岗位',
];

// ============================================================================
// 2.5 GitHub 仓库实时作品自动拉取与根目录/子目录智能匹配引擎（多通道容错 + raw 并行探测 + 本地缓存）
// ============================================================================
const GITHUB_TREE_CACHE_KEY = 'fp_github_repo_tree_cache_v2';

async function fetchGitHubRepoTree() {
  const branches = ['main', 'master'];
  for (const branch of branches) {
    // 通道 1：GitHub Git Trees API
    try {
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/git/trees/${branch}?recursive=1`;
      const res = await fetch(apiUrl);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.tree)) {
          const paths = data.tree
            .filter((item) => item.type === 'blob')
            .map((item) => item.path);
          if (paths.length > 0) {
            try {
              localStorage.setItem(GITHUB_TREE_CACHE_KEY, JSON.stringify({ branch, paths }));
            } catch {}
            return { branch, paths };
          }
        }
      }
    } catch {}

    // 通道 2：GitHub Contents API（独立限流桶）
    try {
      const contentsUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents?ref=${branch}`;
      const res = await fetch(contentsUrl);
      if (res.ok) {
        const items = await res.json();
        if (Array.isArray(items)) {
          const paths = items.filter((it) => it.type === 'file').map((it) => it.path);
          if (paths.length > 0) {
            try {
              localStorage.setItem(GITHUB_TREE_CACHE_KEY, JSON.stringify({ branch, paths }));
            } catch {}
            return { branch, paths };
          }
        }
      }
    } catch {}
  }

  // 兜底：读取本地缓存的仓库目录树（仅当缓存超过 34 条时启用，防止旧缓存锁死）
  try {
    const cached = localStorage.getItem(GITHUB_TREE_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed?.paths) && parsed.paths.length > 34) {
        return parsed;
      }
    }
  } catch {}

  return null;
}

// 当 GitHub API 限流时，直接通过支持 CORS 且无 50MB 限制的 raw.githubusercontent.com 并发探测剩余 26 张图
async function probeRemainingSlotsFromRaw(existingSlots) {
  const probes = [];
  const exts = ['jpg', 'png', 'webp', 'jpeg'];

  const addCandidates = (slotKey, folderLabel, baseNames) => {
    if (existingSlots[slotKey]?.url) return;
    const candidates = [];
    for (const ext of exts) {
      for (const base of baseNames) {
        candidates.push(`${base}.${ext}`);
      }
    }
    probes.push({ slotKey, folderLabel, candidates });
  };

  // 1. 文化墙剩余 5 个槽位（2.2, 2.3, 3.1, 3.2, 3.3）
  [
    [2, 2],
    [2, 3],
    [3, 1],
    [3, 2],
    [3, 3],
  ].forEach(([pNum, sNum]) => {
    const slotKey = `wall-0${pNum}-${sNum - 1}`;
    addCandidates(slotKey, '文化墙设计', [
      `文化墙${pNum}.${sNum}`,
      `文化墙${pNum}.${sNum}png`,
      `文化墙${pNum}.${sNum}jpg`,
      `文化墙0${pNum}.${sNum}`,
      `wall${pNum}.${sNum}`,
    ]);
  });

  // 2. 氛围打造全部 12 个槽位（01~04 项目各 3 张）
  for (let pNum = 1; pNum <= 4; pNum++) {
    for (let sNum = 1; sNum <= 3; sNum++) {
      const slotKey = `atmosphere-0${pNum}-${sNum - 1}`;
      addCandidates(slotKey, '氛围打造', [
        `氛围${pNum}.${sNum}`,
        `氛围打造${pNum}.${sNum}`,
        `氛围${pNum}.${sNum}png`,
        `氛围${pNum}.${sNum}jpg`,
        `氛围打造${pNum}.${sNum}png`,
        `氛围打造${pNum}.${sNum}jpg`,
        `美陈${pNum}.${sNum}`,
        `${pNum + 4}.${sNum}`,
        `${pNum + 4}.${sNum}png`,
        `${pNum + 4}.${sNum}jpg`,
      ]);
    }
  }

  // 3. 海报物料图片集（探测 1~12 号海报）
  for (let idx = 1; idx <= 12; idx++) {
    const slotKey = `poster-01-${idx - 1}`;
    const pad2 = String(idx).padStart(2, '0');
    addCandidates(slotKey, '海报物料等设计', [
      `海报${idx}`,
      ...(idx < 10 ? [`海报${pad2}`] : []),
      `海报1.${idx}`,
      `海报${idx}.1`,
      `海报物料${idx}`,
      `物料${idx}`,
      `海报${idx}png`,
      `海报${idx}jpg`,
      `poster${idx}`,
      ...(idx < 10 ? [`poster${pad2}`] : []),
    ]);
  }

  if (probes.length === 0) return {};

  const discoveredSlots = {};
  const discoveredFiles = new Set();

  // 对每个缺失槽位并发执行短路探测（命中第一个 200 OK 即停止该槽位其余候选请求）
  await Promise.all(
    probes.map(async ({ slotKey, folderLabel, candidates }) => {
      const batchSize = 6;
      for (let i = 0; i < candidates.length; i += batchSize) {
        if (discoveredSlots[slotKey]) break;
        const slice = candidates.slice(i, i + batchSize);
        await Promise.all(
          slice.map(async (fileName) => {
            if (discoveredSlots[slotKey]) return;
            const url = buildGitHubRawUrl(fileName, 'main');
            try {
              const res = await fetch(url, { method: 'HEAD' });
              if (res.ok && !discoveredSlots[slotKey]) {
                discoveredFiles.add(fileName);
                discoveredSlots[slotKey] = {
                  url,
                  externalUrl: url,
                  name: fileName,
                  folder: folderLabel,
                };
              }
            } catch {}
          })
        );
      }
    })
  );

  // 将探测到的完整文件清单写入本地缓存，下次打开实现 0ms 秒出 60 张图
  if (discoveredFiles.size > 0) {
    try {
      const baseNames = Object.values(DEFAULT_MEDIA_CONFIG.slots || {}).map((u) =>
        decodeURIComponent(u.split('/').pop() || '')
      );
      const mergedPaths = Array.from(new Set([...baseNames, ...discoveredFiles])).filter(Boolean);
      if (mergedPaths.length > 34) {
        localStorage.setItem(
          GITHUB_TREE_CACHE_KEY,
          JSON.stringify({ branch: 'main', paths: mergedPaths })
        );
      }
    } catch {}
  }

  return discoveredSlots;
}

function naturalSortPaths(list) {
  return [...list].sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' }));
}

function mapGitHubFilesToPortfolio(allPaths, branch = 'main') {
  const imagePaths = naturalSortPaths(
    allPaths.filter(
      (p) => !p.includes('__MACOSX') && /\.(jpe?g|png|webp|gif)$/i.test(p)
    )
  );
  const pdfPaths = naturalSortPaths(
    allPaths.filter((p) => !p.includes('__MACOSX') && /\.pdf$/i.test(p))
  );

  const slots = getInitialDefaultSlots();
  const pdfs = { ...(DEFAULT_MEDIA_CONFIG.projectPdfs || {}) };
  const matchedFilePaths = new Set();
  const pillarBuckets = {
    event: [],
    ip: [],
    atmosphere: [],
    wall: [],
    poster: [],
  };
  const posterPaths = [];

  const makeSlotRecord = (filePath, folderLabel) => {
    matchedFilePaths.add(filePath);
    const url = buildGitHubRawUrl(filePath, branch);
    const name = filePath.split('/').pop() || filePath;
    return { url, externalUrl: url, name, folder: folderLabel };
  };

  imagePaths.forEach((filePath) => {
    const fileName = filePath.split('/').pop() || filePath;
    const baseName = fileName.replace(/\.[^.]+$/, '');
    const lowerPath = filePath.toLowerCase();
    const lowerBase = baseName.toLowerCase();

    // 1. 根目录纯数字格式：1.1 ~ 4.3 -> 活动会务会展设计
    const eventRootMatch = baseName.match(/^([1-4])[._-](\d+)/);
    if (eventRootMatch && !filePath.includes('/')) {
      const projNum = String(Number(eventRootMatch[1])).padStart(2, '0');
      const slotIdx = Math.max(0, Number(eventRootMatch[2]) - 1);
      if (slotIdx <= 2) {
        slots[`event-${projNum}-${slotIdx}`] = makeSlotRecord(filePath, '活动会务会展设计');
        pillarBuckets.event.push(filePath);
        return;
      }
    }

    // 1.5 根目录纯数字续号格式：5.1 ~ 8.3 -> 氛围打造
    const atmoNumRootMatch = baseName.match(/^([5-8])[._-](\d+)/);
    if (atmoNumRootMatch && !filePath.includes('/')) {
      const projNum = String(Number(atmoNumRootMatch[1]) - 4).padStart(2, '0');
      const slotIdx = Math.max(0, Number(atmoNumRootMatch[2]) - 1);
      if (slotIdx <= 2) {
        slots[`atmosphere-${projNum}-${slotIdx}`] = makeSlotRecord(filePath, '氛围打造');
        pillarBuckets.atmosphere.push(filePath);
        return;
      }
    }

    // 2. IP 前缀格式：IP1.1 ~ IP5.6（兼容 IP5.5png.png）
    const ipPrefixMatch = baseName.match(/^ip\s*([1-5])[._-](\d+)/i);
    if (ipPrefixMatch) {
      const projNum = String(Number(ipPrefixMatch[1])).padStart(2, '0');
      const slotIdx = Math.max(0, Number(ipPrefixMatch[2]) - 1);
      const maxSlot = projNum === '05' ? 5 : 2;
      if (slotIdx <= maxSlot) {
        slots[`ip-${projNum}-${slotIdx}`] = makeSlotRecord(filePath, 'IP设计');
        pillarBuckets.ip.push(filePath);
        return;
      }
    }

    // 3. 文化墙前缀格式：文化墙1.1 ~ 文化墙3.3（兼容 文化墙2.2png.png 等后缀）
    const wallPrefixMatch = baseName.match(/^(?:文化墙|wall)\s*([1-3])[._-](\d+)/i);
    if (wallPrefixMatch) {
      const projNum = String(Number(wallPrefixMatch[1])).padStart(2, '0');
      const slotIdx = Math.max(0, Number(wallPrefixMatch[2]) - 1);
      if (slotIdx <= 2) {
        slots[`wall-${projNum}-${slotIdx}`] = makeSlotRecord(filePath, '文化墙设计');
        pillarBuckets.wall.push(filePath);
        return;
      }
    }

    // 4. 氛围打造前缀格式：氛围1.1 / 氛围打造1.1 / 美陈1.1 ~ 4.3
    const atmoPrefixMatch = baseName.match(/^(?:氛围打造|氛围|美陈|atmosphere)\s*([1-4])[._-](\d+)/i);
    if (atmoPrefixMatch) {
      const projNum = String(Number(atmoPrefixMatch[1])).padStart(2, '0');
      const slotIdx = Math.max(0, Number(atmoPrefixMatch[2]) - 1);
      if (slotIdx <= 2) {
        slots[`atmosphere-${projNum}-${slotIdx}`] = makeSlotRecord(filePath, '氛围打造');
        pillarBuckets.atmosphere.push(filePath);
        return;
      }
    }

    // 4.5 氛围打造按项目关键词+序号命名（如 七彩1.1 / 珙县1.1 / 五粮液1.1 / 花溪1.1）
    const atmoKeywordGroups = [
      { num: '01', re: /^(?:竹海七彩|七彩|竹光|营地)\s*[._-]?(\d+)/i },
      { num: '02', re: /^(?:珙县|非遗|街区)\s*[._-]?(\d+)/i },
      { num: '03', re: /^(?:五粮液马年|五粮液|马年)\s*[._-]?(\d+)/i },
      { num: '04', re: /^(?:竹海花溪|花溪|十三桥)\s*[._-]?(\d+)/i },
    ];
    for (const grp of atmoKeywordGroups) {
      const km = baseName.match(grp.re);
      if (km) {
        const slotIdx = Math.max(0, Number(km[1]) - 1);
        if (slotIdx <= 2) {
          slots[`atmosphere-${grp.num}-${slotIdx}`] = makeSlotRecord(filePath, '氛围打造');
          pillarBuckets.atmosphere.push(filePath);
          return;
        }
      }
    }

    // 5. 海报物料前缀或目录：海报1.jpg / 物料1.png / poster/
    if (
      /^(?:海报|物料|平面|poster)/i.test(lowerBase) ||
      /(?:^|\/)(?:05|海报|物料|poster)/i.test(lowerPath)
    ) {
      posterPaths.push(filePath);
      return;
    }

    // 6. 子目录回退匹配（按目录或关键词识别）
    if (/(?:^|\/)(?:01|活动|会务|会展|event)/i.test(lowerPath)) {
      pillarBuckets.event.push(filePath);
    } else if (/(?:^|\/)(?:02|ip)/i.test(lowerPath)) {
      pillarBuckets.ip.push(filePath);
    } else if (/(?:^|\/)(?:03|氛围|美陈|营地|非遗|花溪|马年|atmosphere)/i.test(lowerPath)) {
      pillarBuckets.atmosphere.push(filePath);
    } else if (/(?:^|\/)(?:04|文化墙|高新投|529|成都理工|wall)/i.test(lowerPath)) {
      pillarBuckets.wall.push(filePath);
    }
  });

  // 为子目录回退命中的文件自动填充剩余空槽位
  PROJECTS_BY_PILLAR.forEach((pillar) => {
    if (pillar.isGalleryMode) return;
    const files = pillarBuckets[pillar.pillarId] || [];
    if (!files.length) return;
    const remaining = files.filter((fp) => !matchedFilePaths.has(fp));

    pillar.projects.forEach((proj) => {
      const slotCount = proj.slotCount || 3;
      const keywords = proj.matchKeywords || [];
      const matched = remaining.filter((fp) => {
        const lower = fp.toLowerCase();
        return keywords.some((kw) => lower.includes(kw.toLowerCase()));
      });
      const pool = matched.length > 0 ? matched : remaining;
      for (let i = 0; i < slotCount; i++) {
        const key = `${pillar.pillarId}-${proj.num}-${i}`;
        if (!slots[key] && pool.length > 0) {
          const picked = pool.shift();
          const idxInRem = remaining.indexOf(picked);
          if (idxInRem >= 0) remaining.splice(idxInRem, 1);
          slots[key] = makeSlotRecord(picked, pillar.pillarName);
        }
      }
    });
  });

  // 7. 将仓库中所有尚未被前 4 个板块占用的图片全部归入「05 海报物料等设计」画廊，确保 60 张图一张不漏
  const allUnmatchedImages = naturalSortPaths(
    imagePaths.filter((fp) => !matchedFilePaths.has(fp) && !posterPaths.includes(fp))
  );
  const sortedPosters = naturalSortPaths([...posterPaths, ...allUnmatchedImages]);
  sortedPosters.forEach((fp, idx) => {
    slots[`poster-01-${idx}`] = makeSlotRecord(fp, '海报物料等设计');
  });

  const pillarCounts = {
    event: Object.keys(slots).filter((k) => k.startsWith('event-')).length,
    ip: Object.keys(slots).filter((k) => k.startsWith('ip-')).length,
    atmosphere: Object.keys(slots).filter((k) => k.startsWith('atmosphere-')).length,
    wall: Object.keys(slots).filter((k) => k.startsWith('wall-')).length,
    poster: Object.keys(slots).filter((k) => k.startsWith('poster-')).length,
  };

  // 自动识别 GitHub 仓库中的 .pdf 文件（支持 event-01.pdf、1.pdf、IP1.pdf、文化墙1.pdf 或项目关键词命名）
  pdfPaths.forEach((filePath) => {
    const fileName = filePath.split('/').pop() || filePath;
    const baseName = fileName.replace(/\.pdf$/i, '').trim();
    const lowerBase = baseName.toLowerCase();
    const pdfUrl = buildGitHubRawUrl(filePath, branch);

    // 1. 直接匹配标准编号（如 event-01.pdf / ip-02.pdf / poster-05.pdf）
    const exactKeyMatch = lowerBase.match(/^(event|ip|atmosphere|wall|poster)-0([1-5])$/);
    if (exactKeyMatch) {
      pdfs[`${exactKeyMatch[1]}-0${exactKeyMatch[2]}`] = pdfUrl;
      return;
    }

    // 2. 匹配板块前缀编号（如 1.pdf / IP1.pdf / 文化墙1.pdf / 氛围1.pdf / 海报.pdf）
    const eventNum = baseName.match(/^([1-4])$/);
    if (eventNum) {
      pdfs[`event-0${eventNum[1]}`] = pdfUrl;
      return;
    }
    const ipNum = baseName.match(/^ip\s*([1-5])$/i);
    if (ipNum) {
      pdfs[`ip-0${ipNum[1]}`] = pdfUrl;
      return;
    }
    const wallNum = baseName.match(/^(?:文化墙|wall)\s*([1-3])$/i);
    if (wallNum) {
      pdfs[`wall-0${wallNum[1]}`] = pdfUrl;
      return;
    }
    const atmoNum = baseName.match(/^(?:氛围打造|氛围|atmosphere)\s*([1-4])$/i);
    if (atmoNum) {
      pdfs[`atmosphere-0${atmoNum[1]}`] = pdfUrl;
      return;
    }
    if (/^(?:海报|物料|poster)/i.test(lowerBase)) {
      pdfs['poster-05'] = pdfUrl;
      return;
    }

    // 3. 按项目标题或关键词模糊匹配（如 光环里.pdf / 博物院.pdf / 竹海熊猫.pdf）
    for (const pillar of PROJECTS_BY_PILLAR) {
      for (const proj of pillar.projects) {
        const keywords = [proj.title, proj.folderHint, ...(proj.matchKeywords || [])].filter(Boolean);
        if (keywords.some((kw) => lowerBase.includes(kw.toLowerCase()))) {
          pdfs[`${pillar.pillarId}-${proj.num}`] = pdfUrl;
          return;
        }
      }
    }
  });

  return {
    slots,
    pdfs,
    posterCount: Math.max(9, sortedPosters.length),
    matchedCount: Object.keys(slots).length,
    totalImages: imagePaths.length,
    pillarCounts,
  };
}

// ============================================================================
// 3. 本地持久化存储引擎（IndexedDB + 沙盒检测 + 图片压缩 + 错误边界）
// ============================================================================
const PortfolioDB = (() => {
  const DB_NAME = 'FengPeiyanPortfolioDB_v2';
  const DB_VERSION = 1;
  const STORE_NAME = 'assets';
  const memoryFallback = new Map();

  function isSandboxedFrame() {
    try {
      if (window.self !== window.top) return true;
      if (window.location.origin === 'null' || window.location.protocol === 'about:') return true;
      return false;
    } catch {
      return true;
    }
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  return {
    async checkPersistence() {
      const sandboxed = isSandboxedFrame();
      try {
        const db = await openDB();
        db.close();
        return {
          supported: true,
          sandboxed,
          label: sandboxed
            ? '隔离预览沙盒（刷新可能重置，请用 GitHub 同步或备份包）'
            : '本地 IndexedDB 已就绪（刷新自动保留）',
        };
      } catch {
        return {
          supported: false,
          sandboxed: true,
          label: '临时内存模式（建议绑定外链或导出备份包）',
        };
      }
    },

    async get(key) {
      try {
        const db = await openDB();
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(memoryFallback.get(key) ?? null);
        });
      } catch {
        return memoryFallback.get(key) ?? null;
      }
    },

    async set(key, value) {
      memoryFallback.set(key, value);
      try {
        const db = await openDB();
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(value, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch {
        return false;
      }
    },

    async getAllEntries() {
      try {
        const db = await openDB();
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const result = {};
          const cursorReq = store.openCursor();
          cursorReq.onsuccess = (e) => {
            const cursor = e.target.result;
            if (cursor) {
              result[cursor.key] = cursor.value;
              cursor.continue();
            } else {
              resolve(result);
            }
          };
          cursorReq.onerror = () => resolve(Object.fromEntries(memoryFallback.entries()));
        });
      } catch {
        return Object.fromEntries(memoryFallback.entries());
      }
    },

    async clearAll() {
      memoryFallback.clear();
      try {
        const db = await openDB();
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch {
        return false;
      }
    },
  };
})();

function hydrateAssetRecord(record) {
  if (!record || typeof record !== 'object') return null;
  if (record.blob instanceof Blob) {
    return { ...record, url: URL.createObjectURL(record.blob) };
  }
  if (typeof record.externalUrl === 'string' && record.externalUrl) {
    return { ...record, url: record.externalUrl };
  }
  if (typeof record.url === 'string' && record.url) {
    return record;
  }
  return null;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function compressImageBlob(fileOrBlob, maxDim = 1920, quality = 0.85) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const objUrl = URL.createObjectURL(fileOrBlob);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && fileOrBlob.size < 1.2 * 1024 * 1024) {
          resolve(fileOrBlob);
          return;
        }
        const ratio = Math.min(maxDim / width, maxDim / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fileOrBlob);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(blob || fileOrBlob),
          'image/webp',
          quality
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(fileOrBlob);
      };
      img.src = objUrl;
    } catch {
      resolve(fileOrBlob);
    }
  });
}

function FadeIn({ children, delay = 0, duration = 0.7, x = 0, y = 26, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '40px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-8 text-center">
          <div className="font-['Kanit'] text-xs font-bold tracking-[0.25em] text-[#FF261B] uppercase mb-3">
            RENDER RECOVERY
          </div>
          <h2 className="text-2xl font-bold mb-3">页面加载遇到临时异常</h2>
          <p className="text-sm text-gray-400 max-w-md mb-6">
            点击下方按钮重新渲染作品集，所有 GitHub 永久作品链接均不受影响。
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-6 py-2.5 rounded-full bg-[#FF261B] text-white font-bold text-xs uppercase tracking-widest hover:bg-white hover:text-[#050505] transition-colors cursor-pointer"
          >
            重新加载页面
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 4. 瑞士红黑杂志风 16:9 矢量占位艺术图（无图片时自动展示）
// ============================================================================
function SwissArtwork({ variant = 'ip-main', label = '' }) {
  const configs = {
    'fest-main': { accent: '#FF261B', bg: '#100809', tag: 'FESTIVAL // KV' },
    'fest-sub1': { accent: '#FFFFFF', bg: '#0E0E12', tag: 'STAGE // MOTION' },
    'fest-sub2': { accent: '#FF261B', bg: '#120A0A', tag: 'COLLATERAL // VI' },
    'space-main': { accent: '#FF261B', bg: '#0D0B0C', tag: 'SPATIAL // WALL' },
    'space-sub1': { accent: '#FFFFFF', bg: '#101116', tag: 'INSTALLATION' },
    'space-sub2': { accent: '#FF261B', bg: '#13090A', tag: 'WAYFINDING' },
    'expo-main': { accent: '#FF261B', bg: '#0B0B10', tag: 'CONFERENCE // KV' },
    'expo-sub1': { accent: '#FFFFFF', bg: '#101218', tag: 'KEYNOTE SCREEN' },
    'expo-sub2': { accent: '#FF261B', bg: '#140809', tag: 'PRINT SYSTEM' },
    'ip-main': { accent: '#FF261B', bg: '#0D090B', tag: 'CHARACTER // 3D IP' },
    'ip-sub1': { accent: '#FFFFFF', bg: '#111216', tag: 'TURNAROUND' },
    'ip-sub2': { accent: '#FF261B', bg: '#130A0B', tag: 'MERCH // TOY' },
  };
  const cfg = configs[variant] || configs['ip-main'];

  return (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center select-none"
      style={{ backgroundColor: cfg.bg }}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full blur-3xl opacity-35"
        style={{ backgroundColor: cfg.accent }}
      />
      <svg viewBox="0 0 640 360" className="w-full h-full relative z-10">
        <circle
          cx="320"
          cy="180"
          r="92"
          fill="none"
          stroke={cfg.accent}
          strokeWidth="1.5"
          strokeOpacity="0.45"
          strokeDasharray="6 6"
        />
        <rect
          x="255"
          y="115"
          width="130"
          height="130"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.18"
          transform="rotate(45 320 180)"
        />
        <circle cx="320" cy="180" r="10" fill={cfg.accent} />
        <text
          x="28"
          y="332"
          fill="rgba(255,255,255,0.42)"
          fontSize="12"
          fontFamily="Kanit, sans-serif"
          letterSpacing="3"
        >
          {label || cfg.tag}
        </text>
      </svg>
    </div>
  );
}

// ============================================================================
// 5. 顶部固定导航栏（全链路平滑跳转 + 悬停换色 + 抽屉菜单）
// ============================================================================
function Navbar({ activeSection, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#050505]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-8 md:px-12 h-16 sm:h-20 flex items-center justify-between">
          {/* 左侧品牌 Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <span className="w-8 h-8 rounded bg-[#FF261B] text-white font-['Kanit'] font-black text-sm flex items-center justify-center group-hover:bg-white group-hover:text-[#050505] transition-colors duration-300">
              FP
            </span>
            <span className="font-['Kanit'] font-extrabold tracking-[0.18em] text-sm text-white group-hover:text-[#FF261B] transition-colors duration-300">
              FENGPEIYAN
            </span>
          </button>

          {/* 中央导航链接 */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`font-['Kanit'] text-xs font-bold tracking-[0.14em] transition-colors duration-300 cursor-pointer flex items-center gap-1.5 ${
                    isActive ? 'text-[#FF261B]' : 'text-gray-300 hover:text-[#FF261B]'
                  }`}
                >
                  <span>[{link.code}]</span>
                  <span className="font-normal">{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 右侧 CTA + 抽屉按钮 */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleLinkClick('contact')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#FF261B] text-white text-xs font-bold tracking-wider hover:bg-white hover:text-[#050505] transition-colors duration-300 cursor-pointer"
            >
              <span>合作咨询</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="打开导航菜单"
              className="w-10 h-10 rounded border border-white/20 text-white flex items-center justify-center hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 全屏/侧滑导航抽屉 */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex justify-end"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#0A0A0D] border-l border-white/15 h-full p-8 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span className="font-['Kanit'] font-black tracking-[0.2em] text-sm text-[#FF261B]">
                  NAVIGATION
                </span>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-9 h-9 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-5 my-auto">
                {NAV_LINKS.map((link, i) => (
                  <button
                    key={link.id}
                    onClick={() => handleLinkClick(link.id)}
                    className="group text-left flex items-baseline justify-between py-2 border-b border-white/10 cursor-pointer"
                  >
                    <div>
                      <span className="font-['Kanit'] text-xs text-[#FF261B] mr-3">0{i + 1}</span>
                      <span className="text-2xl font-bold text-white group-hover:text-[#FF261B] transition-colors">
                        {link.label}
                      </span>
                    </div>
                    <span className="font-['Kanit'] text-xs tracking-widest text-gray-500 group-hover:text-white transition-colors">
                      {link.code}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 text-xs text-gray-400 space-y-1">
                <div className="font-['Kanit'] text-white font-bold">180-9622-2591</div>
                <div className="font-['Kanit']">1264932937@qq.com</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ============================================================================
// 6. SECTION 1: 瑞士红黑杂志首屏（纯净动态视频背景 + 无遮罩巨幅红字 FENGPEIYAN）
// ============================================================================
function CyberGridCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let t = 0;
    const draw = () => {
      t += 0.012;
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);

      // 柔和暗红舞台环境光（集中在画面中下部，绝不遮挡顶部主标题）
      const cx = width * 0.52;
      const cy = height * 0.66;
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, height) * 0.55);
      grad.addColorStop(0, 'rgba(255, 38, 27, 0.24)');
      grad.addColorStop(0.5, 'rgba(120, 12, 8, 0.08)');
      grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 3D 透视环与网格线
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 38, 27, 0.16)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const rx = 120 + i * 76 + Math.sin(t + i * 0.6) * 14;
        const ry = 36 + i * 22;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 40, rx, ry, -0.08, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />;
}

function HeroSection({ onNavigate, onToast, storageInfo }) {
  const defaultSources = [
    DEFAULT_MEDIA_CONFIG.heroVideo,
    buildGitHubRawUrl('gemini_generated_video.mp4', 'master'),
    '12月14日.mp4',
    'video_1.mp4',
  ].filter(Boolean);

  const [sourceIdx, setSourceIdx] = useState(0);
  const [customVideoUrl, setCustomVideoUrl] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [redNoirGrade, setRedNoirGrade] = useState(true);
  const videoRef = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    PortfolioDB.get('hero-video').then((saved) => {
      if (!active || !saved) return;
      const hydrated = hydrateAssetRecord(saved);
      if (hydrated?.url) {
        setCustomVideoUrl(hydrated.url);
        setVideoFailed(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const activeVideoSrc = customVideoUrl || defaultSources[sourceIdx] || null;

  const handleVideoError = () => {
    if (customVideoUrl) {
      setVideoFailed(true);
      return;
    }
    if (sourceIdx < defaultSources.length - 1) {
      setSourceIdx((prev) => prev + 1);
    } else {
      setVideoFailed(true);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleUploadVideo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomVideoUrl(url);
    setVideoFailed(false);
    setIsPlaying(true);
    const saved = await PortfolioDB.set('hero-video', { blob: file, name: file.name });
    if (saved && !storageInfo.sandboxed) {
      onToast(`已替换并保存首屏背景视频：${file.name}`);
    } else {
      onToast(`已加载首屏背景视频：${file.name}`);
    }
  };

  return (
    <section className="relative min-h-screen h-screen flex flex-col justify-between bg-[#050505] overflow-hidden pt-16 sm:pt-20">
      {/* 背景层：纯净无磨砂全屏动态视频（加载失败时优雅降级为 3D 红光网格 Canvas） */}
      <div className="absolute inset-0 z-0">
        {!videoFailed && activeVideoSrc ? (
          <video
            ref={videoRef}
            key={activeVideoSrc}
            src={activeVideoSrc}
            autoPlay
            loop
            muted
            playsInline
            onError={handleVideoError}
            className="w-full h-full object-cover transition-all duration-700"
            style={
              redNoirGrade
                ? { filter: 'grayscale(0.88) contrast(1.18) brightness(0.62)' }
                : { filter: 'brightness(0.76) contrast(1.06)' }
            }
          />
        ) : (
          <CyberGridCanvas />
        )}

        {/* 红黑电影级柔和融合遮罩（不产生任何文字框或横向红条） */}
        {redNoirGrade && !videoFailed && activeVideoSrc && (
          <div
            className="absolute inset-0 pointer-events-none mix-blend-color"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(255, 38, 27, 0.55) 0%, rgba(16, 4, 4, 0.82) 72%)',
            }}
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,5,5,0.52) 0%, rgba(5,5,5,0.12) 45%, rgba(5,5,5,0.84) 100%)',
          }}
        />
      </div>

      {/* 顶部巨幅烈焰红词标（紧贴导航栏下方，零红色遮罩/光晕/副标题） */}
      <div className="relative z-10 max-w-[1680px] w-full mx-auto px-4 sm:px-8 md:px-12 pt-2 sm:pt-3">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.25, 0.1, 0.25, 1] }}
          className="font-['Kanit'] font-black uppercase text-[#FF261B] leading-[0.86] tracking-[-0.03em] whitespace-nowrap w-full text-center select-none"
          style={{ fontSize: 'clamp(3.3rem, 14.2vw, 16rem)' }}
        >
          FENGPEIYAN
        </motion.h1>
      </div>

      {/* 首屏底部杂志信息栏（严格参照 INDEX 图一排版） */}
      <div className="relative z-10 max-w-[1680px] w-full mx-auto px-5 sm:px-8 md:px-12 pb-8 sm:pb-10 md:pb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        {/* 左下角：/// + 80+ 指标 + 纯白直角 CTA 按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="space-y-5"
        >
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-4 h-1.5 bg-white -skew-x-[28deg]" />
              <span className="w-4 h-1.5 bg-white -skew-x-[28deg]" />
              <span className="w-4 h-1.5 bg-[#FF261B] -skew-x-[28deg]" />
            </div>
            <div
              className="font-['Kanit'] font-black text-[#FF261B] leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 6vw, 5.2rem)' }}
            >
              80+
            </div>
            <div className="text-xs sm:text-sm text-gray-200 tracking-wide mt-1">
              商业与政企视觉系统落地
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-3.5 sm:py-4 bg-white text-[#050505] font-['Kanit'] font-extrabold text-xs sm:text-sm uppercase tracking-[0.2em] hover:bg-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
            >
              <span>START A PROJECT</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 border border-white/30 bg-black/40 backdrop-blur-sm text-white font-bold text-xs sm:text-sm tracking-widest hover:bg-white hover:text-[#050505] hover:border-white transition-colors duration-300 cursor-pointer"
            >
              <span>浏览精选案例</span>
            </button>
          </div>
        </motion.div>

        {/* 右下角：DESIGN IS NOT DECORATION 标语 + 极简视频控制条 */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="flex flex-col md:items-end gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white text-[#050505] font-['Kanit'] font-black text-xl flex items-center justify-center flex-shrink-0">
              FP
            </div>
            <div className="font-['Kanit'] font-black uppercase leading-[0.95] text-lg sm:text-2xl tracking-tight">
              <span className="text-[#FF261B]">DESIGN</span>{' '}
              <span className="text-white">IS NOT</span>
              <br />
              <span className="text-white">DECORATION</span>
            </div>
          </div>

          {/* 极简视频控制条 */}
          <div className="flex flex-wrap items-center gap-2">
            {!videoFailed && activeVideoSrc && (
              <>
                <button
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] text-gray-200 hover:bg-[#FF261B] hover:border-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isPlaying ? '暂停' : '播放'}</span>
                </button>
                <button
                  onClick={() => setRedNoirGrade((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] text-gray-200 hover:bg-[#FF261B] hover:border-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  <span>{redNoirGrade ? '红黑融合' : '原片色彩'}</span>
                </button>
              </>
            )}

            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm"
              onChange={handleUploadVideo}
              className="hidden"
            />
            <button
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] text-gray-200 hover:bg-white hover:text-[#050505] hover:border-white transition-colors duration-300 cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>替换背景视频</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================================================
// 7. SECTION 2: 双排滚动驱动视差作品墙（MarqueeSection · 实时同步五大核心板块图文）
// ============================================================================
function MarqueeSection({ onNavigate, customImages, onSelectPillar }) {
  const sectionRef = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const val = (window.scrollY - sectionTop + window.innerHeight) * 0.28;
      setOffset(val);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const resolveCardImage = (item) => {
    for (const key of item.slotKeys || []) {
      if (customImages[key]?.url) {
        return customImages[key];
      }
    }
    return null;
  };

  const handleCardClick = (item) => {
    if (onSelectPillar) {
      onSelectPillar(item.pillarId);
    } else {
      onNavigate('projects');
    }
  };

  const row1Tripled = [...MARQUEE_ROW_1, ...MARQUEE_ROW_1, ...MARQUEE_ROW_1];
  const row2Tripled = [...MARQUEE_ROW_2, ...MARQUEE_ROW_2, ...MARQUEE_ROW_2];

  const renderCard = (item, idx, rowType) => {
    const imgObj = resolveCardImage(item);
    return (
      <div
        key={`${item.id}-${idx}`}
        onClick={() => handleCardClick(item)}
        className="group relative w-[320px] sm:w-[400px] h-[220px] sm:h-[260px] rounded-2xl border border-white/12 bg-[#0D0F13] p-6 flex flex-col justify-between overflow-hidden cursor-pointer hover:border-[#FF261B] transition-colors duration-300"
      >
        {/* 实时同步五大板块对应作品底图 */}
        <div className="absolute inset-0 z-0">
          {imgObj ? (
            <img
              src={imgObj.url}
              alt={item.title}
              onError={handleMediaImgError}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full opacity-55 transition-transform duration-700 group-hover:scale-105">
              <SwissArtwork variant={item.fallbackTheme} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-[#050505]/45 to-[#050505]/70 group-hover:via-[#050505]/30 transition-colors duration-300" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <span
            className={`font-['Kanit'] text-[11px] font-bold tracking-[0.2em] truncate ${
              rowType === 1
                ? 'text-[#FF261B]'
                : 'text-gray-200 group-hover:text-[#FF261B] transition-colors'
            }`}
          >
            {item.category}
          </span>
          <span className="font-['Kanit'] text-xs text-gray-300 flex-shrink-0">{item.year}</span>
        </div>

        <div className="relative z-10">
          <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-[#FF261B] transition-colors line-clamp-1">
            {item.title}
          </h3>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 backdrop-blur-sm border border-white/15 font-['Kanit'] text-[10px] tracking-widest text-gray-200">
            <span>{item.pillarTag}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="works"
      ref={sectionRef}
      className="relative bg-[#050505] pt-20 sm:pt-28 pb-16 overflow-hidden border-t border-white/10"
    >
      <div className="max-w-[1680px] mx-auto px-5 sm:px-8 md:px-12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-['Kanit'] text-xs font-bold tracking-[0.25em] uppercase text-[#FF261B]">
            SELECTED ARCHIVE // 作品矩阵一览
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1.5">
            活动会务 · IP 设计 · 氛围打造 · 文化墙 · 海报物料
          </h2>
        </div>
        <button
          onClick={() => onNavigate('projects')}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-xs font-['Kanit'] font-bold tracking-widest uppercase text-white hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
        >
          <span>查看精选全案</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div
          className="flex gap-4 w-max"
          style={{ transform: `translate3d(${offset - 320}px, 0, 0)`, willChange: 'transform' }}
        >
          {row1Tripled.map((item, idx) => renderCard(item, idx, 1))}
        </div>

        <div
          className="flex gap-4 w-max"
          style={{ transform: `translate3d(${-(offset - 160)}px, 0, 0)`, willChange: 'transform' }}
        >
          {row2Tripled.map((item, idx) => renderCard(item, idx, 2))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 8. SECTION 3: 关于我 / 个人经历（WORK EXPERIENCE 杂志卡片 + 三列时间线）
// ============================================================================
function AboutSection({ onToast, storageInfo }) {
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_MEDIA_CONFIG.aboutAvatar || null);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    PortfolioDB.get('about-avatar').then((saved) => {
      if (!active || !saved) return;
      const hydrated = hydrateAssetRecord(saved);
      if (hydrated?.url) {
        setAvatarUrl(hydrated.url);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = (val, label) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(() => onToast(`已复制${label}：${val}`));
    } else {
      onToast(`${label}：${val}`);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageBlob(file, 1200, 0.86);
    setAvatarUrl(URL.createObjectURL(compressed));
    const saved = await PortfolioDB.set('about-avatar', { blob: compressed, name: file.name });
    if (saved && !storageInfo.sandboxed) {
      onToast('个人形象照已保存至本地');
    } else {
      onToast('已更新形象照预览（建议导出备份包或绑定外链以防刷新丢失）');
    }
  };

  return (
    <section
      id="about"
      className="relative bg-[#050505] py-24 sm:py-32 px-5 sm:px-8 md:px-12 border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <FadeIn y={24}>
          <div className="mb-12 sm:mb-16">
            <div className="flex items-center gap-3 sm:gap-4">
              <h2
                className="font-['Kanit'] font-black uppercase text-white leading-none tracking-tight"
                style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.4rem)' }}
              >
                WORK EXPERIENCE
              </h2>
              <ArrowDownRight className="w-8 h-8 sm:w-12 sm:h-12 text-[#FF261B] flex-shrink-0" />
            </div>
            <p className="text-base sm:text-xl text-gray-400 font-medium mt-2">个人经历</p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <FadeIn delay={0.08} className="lg:col-span-5 relative">
            <div
              onClick={() => avatarInputRef.current?.click()}
              className="group relative w-full aspect-[4/4.3] rounded-[28px] sm:rounded-[34px] overflow-hidden border border-white/15 bg-gradient-to-br from-[#1C1E24] via-[#111216] to-[#08080A] cursor-pointer shadow-2xl"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="冯培艳 3D 设计师形象"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(255,38,27,0.22),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(255,255,255,0.08),transparent_50%)]" />
                  <svg viewBox="0 0 420 450" className="w-full h-full">
                    <defs>
                      <radialGradient id="toyHead" cx="42%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#3B3E47" />
                        <stop offset="65%" stopColor="#1B1D22" />
                        <stop offset="100%" stopColor="#0C0D10" />
                      </radialGradient>
                      <radialGradient id="hairFluff" cx="40%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="70%" stopColor="#CBD2DC" />
                        <stop offset="100%" stopColor="#858E9C" />
                      </radialGradient>
                      <linearGradient id="teeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#F4F5F7" />
                        <stop offset="100%" stopColor="#AEB5C0" />
                      </linearGradient>
                    </defs>
                    <path d="M128 135 C95 105, 82 145, 112 172" fill="none" stroke="#252830" strokeWidth="22" strokeLinecap="round" />
                    <path d="M292 135 C325 105, 338 145, 308 172" fill="none" stroke="#252830" strokeWidth="22" strokeLinecap="round" />
                    <path d="M105 450 L125 305 Q210 278 295 305 L315 450 Z" fill="url(#teeGrad)" />
                    <path d="M142 302 L276 442" stroke="#181A1F" strokeWidth="26" strokeLinecap="round" />
                    <rect
                      x="186"
                      y="348"
                      width="78"
                      height="46"
                      rx="14"
                      transform="rotate(35 225 371)"
                      fill="#121317"
                      stroke="#FF261B"
                      strokeWidth="2"
                    />
                    <circle cx="226" cy="372" r="7" fill="#FF261B" />
                    <ellipse cx="210" cy="195" rx="84" ry="88" fill="url(#toyHead)" />
                    <circle cx="155" cy="128" r="38" fill="url(#hairFluff)" />
                    <circle cx="205" cy="112" r="46" fill="url(#hairFluff)" />
                    <circle cx="258" cy="126" r="40" fill="url(#hairFluff)" />
                    <circle cx="182" cy="138" r="32" fill="url(#hairFluff)" />
                    <circle cx="235" cy="136" r="34" fill="url(#hairFluff)" />
                    <circle cx="178" cy="202" r="24" fill="#FF261B" fillOpacity="0.88" stroke="#E5E7EB" strokeWidth="3.5" />
                    <circle cx="242" cy="202" r="24" fill="#FF261B" fillOpacity="0.88" stroke="#E5E7EB" strokeWidth="3.5" />
                    <line x1="202" y1="202" x2="218" y2="202" stroke="#E5E7EB" strokeWidth="3.5" />
                    <ellipse cx="171" cy="194" rx="7" ry="4" transform="rotate(-25 171 194)" fill="#FFFFFF" fillOpacity="0.65" />
                    <ellipse cx="235" cy="194" rx="7" ry="4" transform="rotate(-25 235 194)" fill="#FFFFFF" fillOpacity="0.65" />
                    <path d="M196 244 Q210 253 224 244" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                    <polygon points="199,245 204,253 208,246" fill="#FFFFFF" />
                  </svg>
                </div>
              )}

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-xs text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-300">
                <Upload className="w-3.5 h-3.5" />
                <span>替换 3D / 个人形象照</span>
              </div>
            </div>

            <div className="relative sm:absolute sm:-bottom-4 sm:-right-6 mt-4 sm:mt-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF261B] text-white font-['Kanit'] font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-[0_12px_30px_rgba(255,38,27,0.45)] -rotate-3 sm:-rotate-6 select-none">
              <Sparkles className="w-4 h-4" />
              <span>4 YEARS / Visual, Brand &amp; AIGC</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.16} className="lg:col-span-7 space-y-8">
            <div>
              <span className="font-['Kanit'] text-xs font-bold tracking-[0.22em] text-[#FF261B] uppercase">
                ABOUT ME
              </span>
              <h3
                className="font-['Kanit'] font-black text-white tracking-tight leading-tight mt-1"
                style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.6rem)' }}
              >
                Hi, I am FengPeiyan!
              </h3>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed mt-3 max-w-2xl">
                我把品牌视觉系统、IP 角色叙事和 AIGC 工作流揉成一套能落地的商业设计战斗力。擅长从 0 到 1 搭建高辨识度视觉方向，让活动会展、空间美陈和品牌物料更有记忆点，也更能打。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-4 border-t border-white/10">
              <div>
                <div className="text-xs text-gray-500">当前身份</div>
                <div className="text-sm sm:text-base font-bold text-white mt-1">
                  AIGC &amp; 品牌视觉设计师
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500">核心方向</div>
                <div className="font-['Kanit'] text-sm sm:text-base font-bold text-white mt-1">
                  Event / IP / Space / AIGC
                </div>
              </div>

              <button
                onClick={() => handleCopy('18096222591', '联系电话')}
                className="text-left group cursor-pointer"
              >
                <div className="text-xs text-gray-500 flex items-center gap-1.5">
                  <span>手机 / 微信</span>
                  <Copy className="w-3 h-3 text-gray-500 group-hover:text-[#FF261B] transition-colors" />
                </div>
                <div className="font-['Kanit'] text-sm sm:text-base font-bold text-white group-hover:text-[#FF261B] transition-colors mt-1">
                  180-9622-2591
                </div>
              </button>

              <button
                onClick={() => handleCopy('1264932937@qq.com', '电子邮箱')}
                className="text-left group cursor-pointer"
              >
                <div className="text-xs text-gray-500 flex items-center gap-1.5">
                  <span>电子邮箱</span>
                  <Copy className="w-3 h-3 text-gray-500 group-hover:text-[#FF261B] transition-colors" />
                </div>
                <div className="font-['Kanit'] text-sm sm:text-base font-bold text-white group-hover:text-[#FF261B] transition-colors mt-1">
                  1264932937@qq.com
                </div>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div>
                <div
                  className="font-['Kanit'] font-black text-[#FF261B] leading-none"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
                >
                  4+
                </div>
                <div className="text-xs text-gray-400 mt-2">年一线设计实战</div>
              </div>
              <div>
                <div
                  className="font-['Kanit'] font-black text-[#FF261B] leading-none"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
                >
                  80+
                </div>
                <div className="text-xs text-gray-400 mt-2">商业与政企项目落地</div>
              </div>
              <div>
                <div
                  className="font-['Kanit'] font-black text-[#FF261B] leading-none"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
                >
                  500+
                </div>
                <div className="text-xs text-gray-400 mt-2">视觉物料与 AI 资产</div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-['Kanit'] text-[11px] font-bold tracking-[0.2em] text-gray-400 uppercase">
                  NOW BUILDING
                </span>
                <span className="text-xs text-gray-400">进行中的项目</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {NOW_BUILDING_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.04] text-xs text-gray-200 hover:bg-[#FF261B] hover:border-[#FF261B] hover:text-white transition-colors duration-300 cursor-default"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.22} className="mt-20 sm:mt-24">
          <div className="flex items-center justify-between mb-6">
            <span className="font-['Kanit'] text-xs font-bold tracking-[0.22em] text-gray-400 uppercase">
              CAREER PATH
            </span>
            <span className="text-base sm:text-lg font-bold text-white">工作经历</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            {CAREER_TIMELINE.map((item, idx) => (
              <div key={idx} className="relative pt-7">
                <div className="absolute top-2.5 left-0 right-0 h-px bg-white/15" />
                <div className="absolute top-0 left-0 w-5 h-5 flex items-center justify-center bg-[#050505]">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#FF261B]">
                    <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
                  </svg>
                </div>

                <div className="font-['Kanit'] text-xs font-bold text-[#FF261B] tracking-wider">
                  {item.period}
                </div>
                <h4 className="text-lg sm:text-xl font-bold text-white mt-1.5">{item.company}</h4>
                <div className="inline-block mt-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] text-xs text-gray-300">
                  {item.role}
                </div>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mt-3">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ============================================================================
// 9. SECTION 4: 核心服务板块（深黑底色 #050505 + 指定 5 项核心服务）
// ============================================================================
function ServicesSection() {
  return (
    <section
      id="services"
      className="relative bg-[#050505] text-white py-24 sm:py-32 px-5 sm:px-8 md:px-12 border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <FadeIn y={24}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-16 sm:mb-20">
            <div>
              <span className="font-['Kanit'] text-xs font-bold tracking-[0.26em] uppercase text-[#FF261B]">
                CAPABILITIES // 核心设计服务
              </span>
              <h2
                className="font-['Kanit'] font-black uppercase leading-none tracking-tight text-white mt-2"
                style={{ fontSize: 'clamp(3rem, 9.5vw, 8.2rem)' }}
              >
                SERVICES
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-md md:text-right leading-relaxed">
              深耕活动会务会展、原创 IP 孵化、空间氛围美陈、企业文化墙及商业海报物料全案，提供从创意构思到实体制作的一站式交付。
            </p>
          </div>
        </FadeIn>

        <div className="border-t border-white/15">
          {SERVICES_LIST.map((srv, idx) => (
            <FadeIn key={srv.num} delay={idx * 0.06}>
              <div className="group py-8 sm:py-11 px-3 sm:px-6 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-[#FF261B]/[0.08] transition-colors duration-300">
                <div className="flex items-start sm:items-center gap-6 sm:gap-10">
                  <span
                    className="font-['Kanit'] font-black leading-none text-white/25 group-hover:text-[#FF261B] transition-colors duration-300 select-none"
                    style={{ fontSize: 'clamp(2.8rem, 6vw, 5.2rem)' }}
                  >
                    {srv.num}
                  </span>
                  <div>
                    <div className="font-['Kanit'] text-[11px] font-bold tracking-[0.22em] text-[#FF261B] uppercase">
                      {srv.en}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1 group-hover:translate-x-1.5 transition-transform duration-300">
                      {srv.name}
                    </h3>
                  </div>
                </div>

                <div className="lg:max-w-xl space-y-3">
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{srv.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {srv.tools.map((t) => (
                      <span
                        key={t}
                        className="px-3 py-1 rounded-full border border-white/15 bg-white/[0.03] text-[11px] text-gray-300 group-hover:border-[#FF261B]/60 group-hover:text-white transition-colors duration-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 10. SECTION 5: 精选项目粘性堆叠卡片（五大板块切换 + 16:9 + 永久保存管理中心）
// ============================================================================
function ProjectStackCard({
  project,
  index,
  total,
  pillarId,
  customImages,
  onUploadSlot,
  onOpenModal,
  onPreviewLightbox,
}) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start start'],
  });

  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const slotCount = project.slotCount || 3;
  const isSixGrid = slotCount === 6;

  return (
    <div
      ref={containerRef}
      className={`${
        isSixGrid ? 'min-h-[86vh] pb-12' : 'h-[88vh] min-h-[600px]'
      } flex items-start justify-center sticky top-24 md:top-28`}
    >
      <motion.div
        style={{ scale, top: `${index * 24}px` }}
        className="relative w-full max-w-[1440px] rounded-[32px] sm:rounded-[44px] border-2 border-white/20 bg-[#0A0A0D] p-5 sm:p-8 md:p-10 shadow-[0_-20px_60px_rgba(0,0,0,0.85)]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="font-['Kanit'] font-black text-4xl sm:text-6xl text-[#FF261B] leading-none">
              {project.num}
            </span>
            <div>
              <div className="font-['Kanit'] text-[11px] font-bold tracking-[0.2em] text-gray-400 uppercase">
                {project.category}
              </div>
              <h3 className="text-xl sm:text-3xl font-bold text-white mt-1">{project.title}</h3>
            </div>
          </div>

          <button
            onClick={() => onOpenModal(project)}
            className="group/btn self-start md:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-white text-white font-bold text-xs sm:text-sm uppercase tracking-widest hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#FF261B] group-hover/btn:text-white transition-colors" />
            <span>查看案例详情</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {isSixGrid ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-6">
            {Array.from({ length: 6 }, (_, slotIdx) => {
              const slotKey = `${pillarId}-${project.num}-${slotIdx}`;
              const imgObj = customImages[slotKey];
              const displayNum = String(slotIdx + 1).padStart(2, '0');
              const themeVariant = project.themes[slotIdx % project.themes.length] || 'ip-main';

              return (
                <div
                  key={slotKey}
                  onClick={() => imgObj && onPreviewLightbox(imgObj)}
                  className={`group relative w-full aspect-video rounded-[20px] sm:rounded-[26px] overflow-hidden border border-white/10 bg-[#111115] ${
                    imgObj ? 'cursor-zoom-in' : ''
                  }`}
                >
                  {imgObj ? (
                    <>
                      <img
                        src={imgObj.url}
                        alt={imgObj.name || `${project.title} ${displayNum}`}
                        onError={handleMediaImgError}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] text-gray-200 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="w-3 h-3 text-[#FF261B]" />
                        <span>查看大图</span>
                      </div>
                    </>
                  ) : (
                    <SwissArtwork
                      variant={themeVariant}
                      label={`${project.num} // 16:9 IP WORK ${displayNum}`}
                    />
                  )}
                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/80 border border-white/20 text-[11px] text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-300 cursor-pointer"
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>替换图片</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onUploadSlot(slotKey, e)}
                      className="hidden"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 mt-6 items-center">
            <div className="md:col-span-4 flex flex-col gap-4 sm:gap-5">
              {[0, 1].map((slotIdx) => {
                const slotKey = `${pillarId}-${project.num}-${slotIdx}`;
                const imgObj = customImages[slotKey];
                return (
                  <div
                    key={slotKey}
                    onClick={() => imgObj && onPreviewLightbox(imgObj)}
                    className={`group relative w-full aspect-video rounded-[20px] sm:rounded-[26px] overflow-hidden border border-white/10 bg-[#111115] ${
                      imgObj ? 'cursor-zoom-in' : ''
                    }`}
                  >
                    {imgObj ? (
                      <>
                        <img
                          src={imgObj.url}
                          alt={imgObj.name || project.title}
                          onError={handleMediaImgError}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] text-gray-200 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3 h-3 text-[#FF261B]" />
                          <span>查看大图</span>
                        </div>
                      </>
                    ) : (
                      <SwissArtwork
                        variant={project.themes[slotIdx]}
                        label={`${project.num} // 16:9 DETAIL 0${slotIdx + 1}`}
                      />
                    )}
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/80 border border-white/20 text-[11px] text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-300 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>替换图片</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onUploadSlot(slotKey, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="md:col-span-8">
              {(() => {
                const slotKey = `${pillarId}-${project.num}-2`;
                const imgObj = customImages[slotKey];
                return (
                  <div
                    onClick={() => imgObj && onPreviewLightbox(imgObj)}
                    className={`group relative w-full aspect-video rounded-[22px] sm:rounded-[30px] overflow-hidden border border-white/10 bg-[#111115] ${
                      imgObj ? 'cursor-zoom-in' : ''
                    }`}
                  >
                    {imgObj ? (
                      <>
                        <img
                          src={imgObj.url}
                          alt={imgObj.name || project.title}
                          onError={handleMediaImgError}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-xs text-gray-200 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5 text-[#FF261B]" />
                          <span>点击全屏预览高清原图</span>
                        </div>
                      </>
                    ) : (
                      <SwissArtwork
                        variant={project.themes[2]}
                        label={`${project.num} // 16:9 HERO KEY VISUAL`}
                      />
                    )}
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-black/80 border border-white/20 text-xs text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-300 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>替换主视觉图</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onUploadSlot(slotKey, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function PosterGalleryCard({
  project,
  pillarId,
  slotCount = 9,
  customImages,
  onUploadSlot,
  onOpenModal,
  onPreviewLightbox,
}) {
  const slotIndices = Array.from({ length: slotCount }, (_, i) => i);

  return (
    <div className="relative w-full max-w-[1440px] mx-auto rounded-[32px] sm:rounded-[44px] border-2 border-white/20 bg-[#0A0A0D] p-5 sm:p-8 md:p-10 shadow-[0_-20px_60px_rgba(0,0,0,0.85)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="font-['Kanit'] font-black text-4xl sm:text-6xl text-[#FF261B] leading-none">
            {project.num}
          </span>
          <div>
            <div className="font-['Kanit'] text-[11px] font-bold tracking-[0.2em] text-gray-400 uppercase">
              {project.category}
            </div>
            <h3 className="text-xl sm:text-3xl font-bold text-white mt-1">{project.title}</h3>
          </div>
        </div>

        <button
          onClick={() => onOpenModal(project)}
          className="group/btn self-start md:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-white text-white font-bold text-xs sm:text-sm uppercase tracking-widest hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-[#FF261B] group-hover/btn:text-white transition-colors" />
          <span>查看案例详情</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-6">
        {slotIndices.map((slotIdx) => {
          const slotKey = `${pillarId}-01-${slotIdx}`;
          const imgObj = customImages[slotKey];
          const displayNum = String(slotIdx + 1).padStart(2, '0');
          const themeVariant = project.themes[slotIdx % project.themes.length] || 'fest-main';

          return (
            <div
              key={slotKey}
              onClick={() => imgObj && onPreviewLightbox(imgObj)}
              className={`group relative w-full aspect-video rounded-[20px] sm:rounded-[26px] overflow-hidden border border-white/10 bg-[#111115] ${
                imgObj ? 'cursor-zoom-in' : ''
              }`}
            >
              {imgObj ? (
                <>
                  <img
                    src={imgObj.url}
                    alt={imgObj.name || `${project.title} ${displayNum}`}
                    onError={handleMediaImgError}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] text-gray-200 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3 h-3 text-[#FF261B]" />
                    <span>查看大图</span>
                  </div>
                </>
              ) : (
                <SwissArtwork variant={themeVariant} label={`POSTER // 16:9 WORK ${displayNum}`} />
              )}
              <label
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/80 border border-white/20 text-[11px] text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-300 cursor-pointer"
              >
                <ImageIcon className="w-3 h-3" />
                <span>替换图片</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onUploadSlot(slotKey, e)}
                  className="hidden"
                />
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProjectsSection({
  onToast,
  storageInfo,
  activePillarId,
  setActivePillarId,
  customImages,
  setCustomImages,
  customPdfs,
  setCustomPdfs,
  pillarGalleries,
  setPillarGalleries,
  dynamicPosterCount,
  githubSync,
  onSyncGitHub,
}) {
  const [activeProject, setActiveProject] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [storageModalOpen, setStorageModalOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [urlForm, setUrlForm] = useState({ slotKey: 'event-01-2', url: '', title: '' });
  const [pdfManageForm, setPdfManageForm] = useState({
    pdfKey: 'event-01',
    url: DEFAULT_MEDIA_CONFIG.projectPdfs?.['event-01'] || '',
  });
  const [pdfInputUrl, setPdfInputUrl] = useState('');
  const batchInputRef = useRef(null);
  const backupImportRef = useRef(null);

  const currentPillar =
    PROJECTS_BY_PILLAR.find((p) => p.pillarId === activePillarId) || PROJECTS_BY_PILLAR[0];

  const handleOpenProjectDetails = (project) => {
    const pdfKey = `${currentPillar.pillarId}-${project.num}`;
    const pdfUrl =
      customPdfs?.[pdfKey] ||
      DEFAULT_MEDIA_CONFIG.projectPdfs?.[pdfKey] ||
      project.pdfUrl ||
      '';

    if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setPdfInputUrl('');
    onToast('该案例云文档链接待绑定，已打开详情与在线链接绑定入口');
    setActiveProject({ ...project, _pdfKey: pdfKey });
  };

  const handleBindProjectPdf = async (e) => {
    e.preventDefault();
    if (!activeProject?._pdfKey) return;
    const trimmed = pdfInputUrl.trim();
    if (!trimmed) {
      onToast('请输入有效的云文档或 PDF 在线链接（https://...）');
      return;
    }
    setCustomPdfs((prev) => ({ ...prev, [activeProject._pdfKey]: trimmed }));
    await PortfolioDB.set(`pdf:${activeProject._pdfKey}`, { externalUrl: trimmed });
    onToast('已绑定云文档链接！现在点击「查看案例详情」将直接跳转打开');
    window.open(trimmed, '_blank', 'noopener,noreferrer');
  };

  const handleUploadSlot = async (slotKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressedBlob = await compressImageBlob(file, 1920, 0.85);
    const url = URL.createObjectURL(compressedBlob);
    const record = {
      blob: compressedBlob,
      url,
      name: file.name,
      folder: currentPillar.pillarName,
    };
    setCustomImages((prev) => ({
      ...prev,
      [slotKey]: record,
    }));
    const { url: _ignoredUrl, ...persistable } = record;
    const saved = await PortfolioDB.set(`slot:${slotKey}`, persistable);
    if (saved && !storageInfo.sandboxed) {
      onToast(`已替换并保存作品图：${file.name}`);
    } else {
      onToast(`已替换作品图预览：${file.name}（建议在「永久保存 / 备份」中导出备份包）`);
    }
    e.target.value = '';
  };

  const handleSaveManagedPdf = async (e) => {
    e.preventDefault();
    const trimmed = pdfManageForm.url.trim();
    setCustomPdfs((prev) => ({ ...prev, [pdfManageForm.pdfKey]: trimmed }));
    await PortfolioDB.set(`pdf:${pdfManageForm.pdfKey}`, { externalUrl: trimmed });
    onToast(
      trimmed
        ? `已更新 [${pdfManageForm.pdfKey}] 的 PDF 跳转链接`
        : `已清空 [${pdfManageForm.pdfKey}] 的 PDF 链接`
    );
  };

  const handleCopyPdfConfig = () => {
    const mergedPdfs = {
      ...(DEFAULT_MEDIA_CONFIG.projectPdfs || {}),
      ...customPdfs,
    };
    const activeEntries = Object.fromEntries(
      Object.entries(mergedPdfs).filter(([, v]) => typeof v === 'string' && v.trim())
    );
    const count = Object.keys(activeEntries).length;
    if (count === 0) {
      onToast('当前尚未填入任何 PDF 链接，请先在上方绑定链接');
      return;
    }
    const snippet = `请把以下 PDF 链接写入 DEFAULT_MEDIA_CONFIG.projectPdfs：\n${JSON.stringify(
      activeEntries,
      null,
      2
    )}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(snippet).then(() => {
        onToast(`已复制 ${count} 条 PDF 配置，直接发给我即可永久写死进源码！`);
      });
    } else {
      onToast('已生成 PDF 配置，请手动复制');
    }
  };

  const handleBatchImport = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setIsExtracting(true);
    const extractedImages = [];

    try {
      for (const file of files) {
        if (file.name.toLowerCase().endsWith('.zip')) {
          if (!window.JSZip) {
            onToast('正在加载解压组件，请稍后再试或直接多选图片上传');
            continue;
          }
          const zip = await window.JSZip.loadAsync(file, {
            decodeFileName: (bytes) => {
              try {
                return new TextDecoder('gbk').decode(bytes);
              } catch {
                return new TextDecoder('utf-8').decode(bytes);
              }
            },
          });

          const entries = Object.values(zip.files).filter(
            (entry) =>
              !entry.dir &&
              !entry.name.includes('__MACOSX') &&
              /\.(jpe?g|png|webp)$/i.test(entry.name)
          );

          for (const entry of entries) {
            const rawBlob = await entry.async('blob');
            const compressedBlob = await compressImageBlob(rawBlob, 1920, 0.84);
            const url = URL.createObjectURL(compressedBlob);
            const parts = entry.name.split('/').filter(Boolean);
            const fileName = parts[parts.length - 1] || entry.name;
            const folderName =
              parts.length >= 2 ? parts[parts.length - 2] : currentPillar.pillarName;
            extractedImages.push({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              blob: compressedBlob,
              url,
              name: fileName,
              folder: folderName,
            });
          }
        } else if (file.type.startsWith('image/')) {
          const compressedBlob = await compressImageBlob(file, 1920, 0.84);
          const url = URL.createObjectURL(compressedBlob);
          extractedImages.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            blob: compressedBlob,
            url,
            name: file.name,
            folder: currentPillar.pillarName,
          });
        }
      }

      if (extractedImages.length > 0) {
        const updatedGallery = [...(pillarGalleries[activePillarId] || []), ...extractedImages];
        setPillarGalleries((prev) => ({
          ...prev,
          [activePillarId]: updatedGallery,
        }));
        await PortfolioDB.set(
          `gallery:${activePillarId}`,
          updatedGallery.map(({ url, ...persistable }) => persistable)
        );

        if (currentPillar.isGalleryMode) {
          const nextSlots = { ...customImages };
          const slotsToPersist = [];
          const totalSlots = Math.max(currentPillar.gallerySlotCount || 9, dynamicPosterCount);
          let cursor = 0;

          for (let slotIdx = 0; slotIdx < totalSlots && cursor < extractedImages.length; slotIdx++) {
            const slotKey = `${activePillarId}-01-${slotIdx}`;
            if (!nextSlots[slotKey]) {
              nextSlots[slotKey] = extractedImages[cursor];
              const { url, ...persistable } = extractedImages[cursor];
              slotsToPersist.push([`slot:${slotKey}`, persistable]);
              cursor++;
            }
          }

          setCustomImages(nextSlots);
          await Promise.all(slotsToPersist.map(([k, v]) => PortfolioDB.set(k, v)));
        } else if (currentPillar.projects.length > 0) {
          const nextSlots = { ...customImages };
          const usedUrls = new Set();
          const slotsToPersist = [];

          currentPillar.projects.forEach((proj) => {
            const matched = extractedImages.filter(
              (img) =>
                !usedUrls.has(img.url) &&
                proj.folderHint &&
                img.folder.includes(proj.folderHint)
            );
            const pool =
              matched.length > 0
                ? matched
                : extractedImages.filter((img) => !usedUrls.has(img.url));
            const maxSlots = proj.slotCount || 3;

            for (let slotIdx = 0; slotIdx < maxSlots; slotIdx++) {
              const slotKey = `${activePillarId}-${proj.num}-${slotIdx}`;
              if (!nextSlots[slotKey] && pool[slotIdx]) {
                nextSlots[slotKey] = pool[slotIdx];
                usedUrls.add(pool[slotIdx].url);
                const { url, ...persistable } = pool[slotIdx];
                slotsToPersist.push([`slot:${slotKey}`, persistable]);
              }
            }
          });

          setCustomImages(nextSlots);
          await Promise.all(slotsToPersist.map(([k, v]) => PortfolioDB.set(k, v)));
        }

        if (storageInfo.sandboxed) {
          onToast(`已导入 ${extractedImages.length} 张作品（已自动压缩，请点「永久保存 / 备份」导出备份包）`);
        } else {
          onToast(`已导入并保存 ${extractedImages.length} 张作品图`);
        }
      } else {
        onToast('未检测到 JPG / PNG / WebP 图片文件');
      }
    } catch {
      onToast('压缩包解析遇到异常，建议直接多选图片上传');
    } finally {
      setIsExtracting(false);
      e.target.value = '';
    }
  };

  const handleRemoveGalleryItem = async (idxToRemove, e) => {
    e.stopPropagation();
    const updated = (pillarGalleries[activePillarId] || []).filter((_, i) => i !== idxToRemove);
    setPillarGalleries((prev) => ({
      ...prev,
      [activePillarId]: updated,
    }));
    await PortfolioDB.set(
      `gallery:${activePillarId}`,
      updated.map(({ url, ...persistable }) => persistable)
    );
    onToast('已从本板块移除该作品图');
  };

  const handleApplyExternalUrl = async (e) => {
    e.preventDefault();
    const trimmedUrl = urlForm.url.trim();
    if (!trimmedUrl) {
      onToast('请输入有效的图片网址（https://...）');
      return;
    }
    const record = {
      externalUrl: trimmedUrl,
      name: urlForm.title.trim() || '在线作品图',
      folder: currentPillar.pillarName,
    };
    setCustomImages((prev) => ({
      ...prev,
      [urlForm.slotKey]: { ...record, url: trimmedUrl },
    }));
    await PortfolioDB.set(`slot:${urlForm.slotKey}`, record);
    setUrlForm((prev) => ({ ...prev, url: '', title: '' }));
    onToast('已绑定在线图床链接！点击下方「复制外链配置代码」发给我即可永久写入源码');
  };

  const handleCopyPermanentConfig = () => {
    const externalSlots = {};
    Object.entries(customImages).forEach(([slotKey, item]) => {
      if (item?.externalUrl && /^https?:\/\/|^\//.test(item.externalUrl)) {
        externalSlots[slotKey] = item.externalUrl;
      }
    });

    const count = Object.keys(externalSlots).length;
    if (count === 0) {
      onToast('当前尚未绑定 https:// 在线图床链接，请先在上方填入外链');
      return;
    }

    const snippet = `请把以下永久图片链接写入 DEFAULT_MEDIA_CONFIG.slots：\n${JSON.stringify(
      externalSlots,
      null,
      2
    )}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(snippet).then(() => {
        onToast(`已复制 ${count} 条永久图床配置，直接粘贴到聊天框发给我即可固化！`);
      });
    } else {
      onToast('已生成配置，请手动复制');
    }
  };

  const handleExportBackup = async () => {
    onToast('正在打包作品备份包，请稍候...');
    try {
      const payload = {
        version: '1.1',
        exportedAt: new Date().toISOString(),
        slots: {},
        galleries: {},
      };

      for (const [slotKey, item] of Object.entries(customImages)) {
        if (!item) continue;
        const dataUrl =
          item.blob instanceof Blob ? await blobToDataUrl(item.blob) : item.externalUrl || item.url;
        payload.slots[slotKey] = { externalUrl: dataUrl, name: item.name, folder: item.folder };
      }

      for (const [pid, list] of Object.entries(pillarGalleries)) {
        payload.galleries[pid] = [];
        for (const item of list || []) {
          const dataUrl =
            item.blob instanceof Blob
              ? await blobToDataUrl(item.blob)
              : item.externalUrl || item.url;
          payload.galleries[pid].push({
            id: item.id,
            externalUrl: dataUrl,
            name: item.name,
            folder: item.folder,
          });
        }
      }

      const jsonBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(jsonBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `冯培艳作品集备份_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      onToast('作品集备份包 (.json) 已下载，下次打开一键导入即可秒恢复全部图片');
    } catch {
      onToast('导出失败：请减少单次导入的超大图片数量后重试');
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.slots) {
        const nextSlots = {};
        for (const [slotKey, rec] of Object.entries(parsed.slots)) {
          nextSlots[slotKey] = { ...rec, url: rec.externalUrl };
          await PortfolioDB.set(`slot:${slotKey}`, rec);
        }
        setCustomImages((prev) => ({ ...prev, ...nextSlots }));
      }
      if (parsed.galleries) {
        const nextGalleries = { ...pillarGalleries };
        for (const [pid, list] of Object.entries(parsed.galleries)) {
          if (Array.isArray(list)) {
            nextGalleries[pid] = list.map((rec) => ({ ...rec, url: rec.externalUrl }));
            await PortfolioDB.set(`gallery:${pid}`, list);
          }
        }
        setPillarGalleries(nextGalleries);
      }
      onToast('作品集备份包已 100% 恢复！');
      setStorageModalOpen(false);
    } catch {
      onToast('备份文件格式无效，请选择本页面导出的 .json 文件');
    } finally {
      e.target.value = '';
    }
  };

  const handleClearStorage = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    await PortfolioDB.clearAll();
    setCustomImages(getInitialDefaultSlots());
    setPillarGalleries({ event: [], ip: [], atmosphere: [], wall: [], poster: [] });
    setConfirmClear(false);
    setStorageModalOpen(false);
    onToast('已清空本地临时缓存并恢复 GitHub 永久作品库');
  };

  const currentGallery = pillarGalleries[activePillarId] || [];
  const totalSavedSlots = Object.keys(customImages).length;
  const totalSavedGallery = Object.values(pillarGalleries).reduce(
    (sum, arr) => sum + (arr?.length || 0),
    0
  );

  return (
    <section
      id="projects"
      className="relative bg-[#050505] rounded-t-[36px] sm:rounded-t-[48px] md:rounded-t-[60px] border-t border-white/15 px-5 sm:px-8 md:px-12 pt-24 sm:pt-32 pb-16 z-10"
    >
      <div className="max-w-[1440px] mx-auto">
        <FadeIn y={30}>
          <div className="text-center mb-10 sm:mb-14">
            <span className="font-['Kanit'] text-xs font-bold tracking-[0.26em] uppercase text-[#FF261B]">
              CASE STUDIES // 五大核心设计板块精选
            </span>
            <h2
              className="font-['Kanit'] font-black uppercase leading-none tracking-tight text-white mt-2"
              style={{ fontSize: 'clamp(3rem, 11vw, 9.5rem)' }}
            >
              PROJECT
            </h2>
          </div>
        </FadeIn>

        {/* 五大服务板块切换导航栏 */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-8">
          {PROJECTS_BY_PILLAR.map((pillar) => {
            const isActive = pillar.pillarId === activePillarId;
            const uploadedCount = (pillarGalleries[pillar.pillarId] || []).length;
            const slotFilledCount = Object.keys(customImages).filter((k) =>
              k.startsWith(`${pillar.pillarId}-`)
            ).length;
            const syncedCount = Math.max(
              githubSync.pillarCounts[pillar.pillarId] || 0,
              slotFilledCount
            );
            const badgeText =
              uploadedCount > 0
                ? `${uploadedCount}张已导入`
                : syncedCount > 0
                ? `${syncedCount}张已同步`
                : '精选上线';
            return (
              <button
                key={pillar.pillarId}
                onClick={() => setActivePillarId(pillar.pillarId)}
                className={`group flex items-center gap-2.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-colors duration-300 cursor-pointer border ${
                  isActive
                    ? 'bg-[#FF261B] text-white border-[#FF261B] shadow-[0_8px_24px_rgba(255,38,27,0.35)]'
                    : 'bg-[#0D0F13] text-gray-300 border-white/15 hover:bg-white hover:text-[#050505] hover:border-white'
                }`}
              >
                <span
                  className={`font-['Kanit'] font-black ${
                    isActive ? 'text-white' : 'text-[#FF261B] group-hover:text-[#050505]'
                  }`}
                >
                  {pillar.pillarNum}
                </span>
                <span>{pillar.pillarName}</span>
                {pillar.ready && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-black/30 text-white'
                        : 'bg-[#FF261B]/15 text-[#FF261B] group-hover:bg-[#050505]/10 group-hover:text-[#050505]'
                    }`}
                  >
                    {badgeText}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 当前板块状态提示与永久保存/批量导入工具栏 */}
        <div className="mb-12 rounded-2xl border border-white/12 bg-[#0B0B0F] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase">
                {currentPillar.pillarNum} // {currentPillar.pillarEn}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] text-[11px] text-gray-300">
                {currentPillar.status}
              </span>
              {githubSync.status === 'synced' && githubSync.matchedCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] text-emerald-300">
                  <Check className="w-3 h-3" />
                  <span>GitHub 已永久同步 {githubSync.matchedCount} 张作品</span>
                </span>
              )}
              {githubSync.status === 'syncing' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-[11px] text-gray-300">
                  <RefreshCw className="w-3 h-3 animate-spin text-[#FF261B]" />
                  <span>正在同步 GitHub 仓库图片...</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-400 mt-1.5">
              已直连你的 GitHub 仓库（fengpeiyan439-glitch/-），自动拉取五大板块全部 16:9 作品图（含 IP 设计 05 其他 6 张精选矩阵），刷新或分享均永久展示。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto flex-shrink-0">
            <input
              ref={batchInputRef}
              type="file"
              multiple
              accept="image/*,.zip"
              onChange={handleBatchImport}
              className="hidden"
            />
            <button
              onClick={() => onSyncGitHub(true)}
              disabled={githubSync.status === 'syncing'}
              className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/20 bg-white/[0.04] text-gray-200 font-bold text-xs tracking-wider hover:bg-[#FF261B] hover:border-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#FF261B] group-hover:text-white transition-colors ${
                  githubSync.status === 'syncing' ? 'animate-spin' : ''
                }`}
              />
              <span>同步 GitHub 作品</span>
            </button>
            <button
              onClick={() => {
                setConfirmClear(false);
                setStorageModalOpen(true);
              }}
              className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/20 bg-white/[0.04] text-gray-200 font-bold text-xs tracking-wider hover:bg-[#FF261B] hover:border-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#FF261B] group-hover:text-white transition-colors" />
              <span>
                永久保存 / 备份 {totalSavedSlots + totalSavedGallery > 0 ? `(${totalSavedSlots + totalSavedGallery})` : ''}
              </span>
            </button>
            <button
              onClick={() => batchInputRef.current?.click()}
              disabled={isExtracting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#050505] font-bold text-xs uppercase tracking-wider hover:bg-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
            >
              <FolderArchive className="w-4 h-4" />
              <span>{isExtracting ? '正在解析压缩...' : '导入 ZIP / 批量上传作品'}</span>
            </button>
          </div>
        </div>

        {/* 若当前板块已导入批量原图，展示 16:9 原图预览网格 */}
        {currentGallery.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center justify-between mb-5">
              <span className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase">
                UPLOADED ARCHIVE // 本板块已载入作品原图（{currentGallery.length} 件）
              </span>
              <span className="text-xs text-gray-400">点击查看大图 · 记得点上方导出备份包</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {currentGallery.map((item, idx) => (
                <div
                  key={`${item.id || item.url}-${idx}`}
                  onClick={() => setLightboxItem(item)}
                  className="group relative aspect-video rounded-2xl overflow-hidden border border-white/12 bg-[#111115] cursor-zoom-in hover:border-[#FF261B] transition-colors duration-300"
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <button
                    onClick={(e) => handleRemoveGalleryItem(idx, e)}
                    title="移除该作品图"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-[#FF261B] hover:border-[#FF261B] transition-all duration-200 cursor-pointer z-10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-[10px] text-white truncate">{item.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 粘性堆叠卡片列表 / 海报物料统一大类图片集 */}
        {currentPillar.isGalleryMode && currentPillar.projects[0] ? (
          <PosterGalleryCard
            project={currentPillar.projects[0]}
            pillarId={currentPillar.pillarId}
            slotCount={Math.max(currentPillar.gallerySlotCount || 9, dynamicPosterCount)}
            customImages={customImages}
            onUploadSlot={handleUploadSlot}
            onOpenModal={handleOpenProjectDetails}
            onPreviewLightbox={setLightboxItem}
          />
        ) : currentPillar.projects.length > 0 ? (
          <div className="relative">
            {currentPillar.projects.map((proj, idx) => (
              <ProjectStackCard
                key={`${currentPillar.pillarId}-${proj.num}`}
                project={proj}
                index={idx}
                total={currentPillar.projects.length}
                pillarId={currentPillar.pillarId}
                customImages={customImages}
                onUploadSlot={handleUploadSlot}
                onOpenModal={handleOpenProjectDetails}
                onPreviewLightbox={setLightboxItem}
              />
            ))}
          </div>
        ) : (
          <div
            onClick={() => batchInputRef.current?.click()}
            className="group rounded-[32px] border-2 border-dashed border-white/20 hover:border-[#FF261B] bg-[#0A0A0D] p-12 sm:p-20 text-center transition-colors duration-300 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-white/[0.04] border border-white/15 group-hover:bg-[#FF261B] group-hover:border-[#FF261B] text-white flex items-center justify-center mx-auto mb-6 transition-colors duration-300">
              <Plus className="w-7 h-7" />
            </div>
            <div className="font-['Kanit'] text-xs font-bold tracking-[0.24em] text-[#FF261B] uppercase">
              {currentPillar.pillarNum} // {currentPillar.pillarEn}
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              {currentPillar.pillarName} · 作品展区已就绪
            </h3>
            <div className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#050505] font-bold text-xs uppercase tracking-widest group-hover:bg-[#FF261B] group-hover:text-white transition-colors duration-300">
              <Upload className="w-4 h-4" />
              <span>上传「{currentPillar.pillarName}」作品</span>
            </div>
          </div>
        )}
      </div>

      {/* 高清原图全屏灯箱预览 */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-lg flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute top-6 right-6 w-11 h-11 rounded-full border border-white/25 text-white flex items-center justify-center hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxItem.url}
              alt={lightboxItem.name}
              onError={handleMediaImgError}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[82vh] rounded-2xl object-contain shadow-2xl border border-white/15"
            />
            <div className="mt-4 text-center">
              <span className="text-xs font-bold text-[#FF261B] uppercase tracking-wider mr-2">
                [{lightboxItem.folder}]
              </span>
              <span className="text-sm text-gray-200">{lightboxItem.name}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 永久保存、跨设备备份与在线外链固化管理弹窗 */}
      <AnimatePresence>
        {storageModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStorageModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-[28px] border border-white/20 bg-[#0B0B0E] p-6 sm:p-8 shadow-2xl my-auto space-y-5"
            >
              <button
                onClick={() => setStorageModalOpen(false)}
                className="absolute top-6 right-6 w-9 h-9 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <span className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase">
                  PERMANENT SAVE CENTER // 作品永久保存中心
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5">
                  当前状态：{storageInfo.label}
                </h3>
                <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed">
                  在线预览窗口运行在隔离沙盒中，直接上传的图片不会改写源码，重新打开后会重置。要<span className="text-white font-semibold">真正永久保存</span>，请使用下方任一方案（当前已载入卡片 <span className="text-[#FF261B] font-bold">{totalSavedSlots}</span> 张、图库 <span className="text-[#FF261B] font-bold">{totalSavedGallery}</span> 张）。
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] space-y-3">
                <div className="text-xs font-bold text-white">
                  方案 1：本地备份包（最快捷 · 下次打开 1 秒还原全部图片）
                </div>
                <p className="text-[11px] text-gray-400">
                  上传完图片后点「导出备份包」保存到电脑；下次重新打开网页，点「导入备份包」即可瞬间恢复全部图片。
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#050505] font-bold text-xs hover:bg-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出作品备份包 (.json)</span>
                  </button>

                  <input
                    ref={backupImportRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                  <button
                    onClick={() => backupImportRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/25 text-white font-bold text-xs hover:bg-white hover:text-[#050505] transition-colors duration-300 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>导入备份包一键恢复</span>
                  </button>
                </div>
              </div>

              {/* 方案 2：绑定在线图床链接 */}
              <form
                onSubmit={handleApplyExternalUrl}
                className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Link2 className="w-3.5 h-3.5 text-[#FF261B]" />
                  <span>方案 2：绑定在线图床链接（GitHub / 图床直链 · 永久展示）</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={urlForm.slotKey}
                    onChange={(e) => setUrlForm({ ...urlForm, slotKey: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-[#050505] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FF261B]"
                  >
                    {PROJECTS_BY_PILLAR.map((pillar) => (
                      <optgroup
                        key={pillar.pillarId}
                        label={`${pillar.pillarNum} · ${pillar.pillarName}`}
                      >
                        {pillar.isGalleryMode
                          ? Array.from(
                              { length: Math.max(pillar.gallerySlotCount || 9, dynamicPosterCount) },
                              (_, i) => (
                                <option
                                  key={`${pillar.pillarId}-01-${i}`}
                                  value={`${pillar.pillarId}-01-${i}`}
                                >
                                  海报物料图片集 · 第 {String(i + 1).padStart(2, '0')} 张（16:9）
                                </option>
                              )
                            )
                          : pillar.projects.map((proj) => (
                              <React.Fragment key={`${pillar.pillarId}-${proj.num}`}>
                                {proj.slotCount === 6 ? (
                                  Array.from({ length: 6 }, (_, i) => (
                                    <option
                                      key={`${pillar.pillarId}-${proj.num}-${i}`}
                                      value={`${pillar.pillarId}-${proj.num}-${i}`}
                                    >
                                      {proj.num} {proj.title}（第 {String(i + 1).padStart(2, '0')} 张 16:9）
                                    </option>
                                  ))
                                ) : (
                                  <>
                                    <option value={`${pillar.pillarId}-${proj.num}-2`}>
                                      {proj.num} {proj.title}（右侧 16:9 主图）
                                    </option>
                                    <option value={`${pillar.pillarId}-${proj.num}-0`}>
                                      {proj.num} {proj.title}（左上 16:9 细节）
                                    </option>
                                    <option value={`${pillar.pillarId}-${proj.num}-1`}>
                                      {proj.num} {proj.title}（左下 16:9 细节）
                                    </option>
                                  </>
                                )}
                              </React.Fragment>
                            ))}
                      </optgroup>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={urlForm.title}
                    onChange={(e) => setUrlForm({ ...urlForm, title: e.target.value })}
                    placeholder="图片备注名称（可选）"
                    className="px-3 py-2.5 rounded-xl bg-[#050505] border border-white/15 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B]"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlForm.url}
                    onChange={(e) => setUrlForm({ ...urlForm, url: e.target.value })}
                    placeholder="粘贴图床图片直链，例如 https://..."
                    className="flex-1 px-3 py-2.5 rounded-xl bg-[#050505] border border-white/15 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#FF261B] text-white font-bold text-xs hover:bg-white hover:text-[#050505] transition-colors duration-300 cursor-pointer"
                  >
                    绑定
                  </button>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-gray-400">
                    绑定好图床外链后，点右侧复制配置发给我，即可永久写死进页面代码：
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPermanentConfig}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#FF261B]/60 text-[#FF261B] text-[11px] font-bold hover:bg-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>复制外链配置代码</span>
                  </button>
                </div>
              </form>

              {/* 方案 3：全部 17 个案例的云文档 / PDF 链接随时切换与管理 */}
              <form
                onSubmit={handleSaveManagedPdf}
                className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <FileText className="w-3.5 h-3.5 text-[#FF261B]" />
                  <span>方案 3：案例 PDF 详情链接切换与管理（随时替换 / 清空 / 复制固化）</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={pdfManageForm.pdfKey}
                    onChange={(e) => {
                      const nextKey = e.target.value;
                      const existingUrl =
                        customPdfs?.[nextKey] ||
                        DEFAULT_MEDIA_CONFIG.projectPdfs?.[nextKey] ||
                        '';
                      setPdfManageForm({ pdfKey: nextKey, url: existingUrl });
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#050505] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FF261B]"
                  >
                    {PROJECTS_BY_PILLAR.map((pillar) => (
                      <optgroup
                        key={pillar.pillarId}
                        label={`${pillar.pillarNum} · ${pillar.pillarName}`}
                      >
                        {pillar.projects.map((proj) => {
                          const pKey = `${pillar.pillarId}-${proj.num}`;
                          const hasPdf = Boolean(
                            customPdfs?.[pKey] || DEFAULT_MEDIA_CONFIG.projectPdfs?.[pKey]
                          );
                          return (
                            <option key={pKey} value={pKey}>
                              {proj.num} {proj.title} {hasPdf ? '〔已绑定 PDF〕' : '〔未绑定〕'}
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={pdfManageForm.url}
                      onChange={(e) =>
                        setPdfManageForm((prev) => ({ ...prev, url: e.target.value }))
                      }
                      placeholder="粘贴云文档分享链接或 PDF 在线直链（留空保存即清空）"
                      className="flex-1 px-3 py-2.5 rounded-xl bg-[#050505] border border-white/15 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#FF261B] text-white font-bold text-xs hover:bg-white hover:text-[#050505] transition-colors duration-300 cursor-pointer flex-shrink-0"
                    >
                      保存
                    </button>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-gray-400">
                    切换完新链接后，点右侧复制发给我即可永久写入源码：
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPdfConfig}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#FF261B]/60 text-[#FF261B] text-[11px] font-bold hover:bg-[#FF261B] hover:text-white transition-colors duration-300 cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>复制 PDF 配置代码</span>
                  </button>
                </div>
              </form>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">
                  正式求职部署时，把图片放入项目 public/images/ 并托管到 Vercel / EdgeOne 即可永久访问
                </span>
                <button
                  onClick={handleClearStorage}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors duration-300 cursor-pointer flex-shrink-0 ${
                    confirmClear
                      ? 'bg-[#FF261B] text-white'
                      : 'border border-white/15 text-gray-400 hover:border-[#FF261B] hover:text-[#FF261B]'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmClear ? '再次点击确认清空' : '清空当前缓存'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 案例详情弹窗 */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-[28px] border border-white/20 bg-[#0B0B0E] p-6 sm:p-10 shadow-2xl my-auto"
            >
              <button
                onClick={() => setActiveProject(null)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-[#FF261B] hover:border-[#FF261B] transition-colors duration-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase">
                PROJECT {activeProject.num} // {activeProject.year}
              </span>
              <h3 className="text-2xl sm:text-4xl font-bold text-white mt-2">{activeProject.title}</h3>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">{activeProject.category}</p>

              {/* 云文档 / PDF 详情直跳配置 */}
              <div className="mt-5 p-4 rounded-2xl border border-[#FF261B]/35 bg-[#FF261B]/[0.06] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <FileText className="w-4 h-4 text-[#FF261B]" />
                  <span>
                    云文档 / PDF 在线直跳配置（编号：
                    <span className="font-['Kanit'] text-[#FF261B] ml-1">
                      {activeProject._pdfKey}
                    </span>
                    ）
                  </span>
                </div>
                <form onSubmit={handleBindProjectPdf} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={pdfInputUrl}
                    onChange={(e) => setPdfInputUrl(e.target.value)}
                    placeholder="粘贴云文档分享链接（如飞书、腾讯文档、语雀、网盘 https://...），绑定后点击按钮直接跳转"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#050505] border border-white/15 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#FF261B] text-white font-bold text-xs hover:bg-white hover:text-[#050505] transition-colors duration-300 cursor-pointer flex-shrink-0"
                  >
                    绑定并打开链接
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 my-6 border-y border-white/10 text-sm">
                <div>
                  <span className="block text-xs text-gray-500">项目客户</span>
                  <span className="text-white font-medium mt-0.5 block">{activeProject.client}</span>
                </div>
                <div>
                  <span className="block text-xs text-gray-500">担任职责</span>
                  <span className="text-white font-medium mt-0.5 block">{activeProject.role}</span>
                </div>
                <div>
                  <span className="block text-xs text-gray-500">核心工具</span>
                  <span className="text-[#FF261B] font-medium mt-0.5 block">
                    {activeProject.tools.join(' · ')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase mb-2">
                    PROJECT OVERVIEW
                  </h4>
                  <p className="text-sm text-gray-300 leading-relaxed">{activeProject.summary}</p>
                </div>
                <div>
                  <h4 className="font-['Kanit'] text-xs font-bold tracking-[0.2em] text-[#FF261B] uppercase mb-2">
                    DELIVERABLES
                  </h4>
                  <ul className="space-y-2">
                    {activeProject.deliverables.map((d, i) => (
                      <li key={i} className="text-sm text-gray-200 flex items-center gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF261B]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// ============================================================================
// 11. SECTION 6: 联系合作表单 + 烈焰红渐变巨幅页脚
// ============================================================================
function ContactFooterSection({ onToast }) {
  const [selectedScope, setSelectedScope] = useState(INQUIRY_SCOPES[0]);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || (!form.phone.trim() && !form.email.trim())) {
      onToast('请填写您的称呼及电话或邮箱');
      return;
    }
    onToast(`合作意向已提交（${selectedScope}），冯培艳将尽快回复您！`);
    setForm({ name: '', phone: '', email: '' });
  };

  return (
    <footer
      id="contact"
      className="relative text-white pt-24 sm:pt-32 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #050505 0%, #050505 42%, #4A0704 68%, #C4120A 86%, #FF261B 100%)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pb-20 sm:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <FadeIn className="lg:col-span-5">
            <span className="font-['Kanit'] text-xs font-bold tracking-[0.22em] text-gray-400 uppercase">
              LET&apos;S CRAFT SOMETHING ICONIC TOGETHER
            </span>
            <h2 className="font-['Kanit'] font-black text-4xl sm:text-6xl uppercase leading-[0.95] tracking-tight text-[#FF261B] mt-3">
              READY TO
              <br />
              CHANGE
              <br />
              YOUR
              <br />
              <span className="inline-flex items-center gap-3">
                BRAND?
                <svg
                  viewBox="0 0 80 36"
                  className="w-14 sm:w-20 h-8 stroke-white fill-none"
                  strokeWidth="3"
                >
                  <path
                    d="M74 18 H8 M22 6 L6 18 L22 30"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mt-6 max-w-sm">
              无论是品牌视觉全案、3D/潮玩 IP 孵化、AIGC 视觉赋能，还是资深设计岗位合作，欢迎随时联络沟通。
            </p>
          </FadeIn>

          <FadeIn delay={0.12} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="您的称呼 / 公司名称 (Your Name)"
                  className="w-full bg-transparent border-b border-white/25 py-3.5 text-sm sm:text-base text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="联系电话 / 微信 (Phone / WeChat)"
                  className="w-full bg-transparent border-b border-white/25 py-3.5 text-sm sm:text-base text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B] transition-colors"
                />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="电子邮箱 (E-mail)"
                  className="w-full bg-transparent border-b border-white/25 py-3.5 text-sm sm:text-base text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FF261B] transition-colors"
                />
              </div>

              <div className="pt-2">
                <div className="text-xs text-gray-400 mb-3">当前合作或沟通方向：</div>
                <div className="flex flex-wrap gap-2.5">
                  {INQUIRY_SCOPES.map((scope) => {
                    const active = selectedScope === scope;
                    return (
                      <button
                        type="button"
                        key={scope}
                        onClick={() => setSelectedScope(scope)}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-colors duration-300 cursor-pointer ${
                          active
                            ? 'bg-[#FF261B] text-white border border-[#FF261B]'
                            : 'bg-white text-[#050505] border border-white hover:bg-[#FF261B] hover:text-white hover:border-[#FF261B]'
                        }`}
                      >
                        {scope}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs text-gray-300">
                  直联通道：180-9622-2591 · 1264932937@qq.com
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-white text-[#050505] font-bold text-xs sm:text-sm uppercase tracking-widest hover:bg-[#050505] hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>发送合作意向</span>
                </button>
              </div>
            </form>
          </FadeIn>
        </div>
      </div>

      <div className="max-w-[1680px] mx-auto px-5 sm:px-8 md:px-12 pt-10 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-8 border-b border-white/25 text-xs">
          <div>
            <div className="font-['Kanit'] font-bold tracking-[0.2em] uppercase text-white/75">
              DISCUSS THE PROJECT
            </div>
            <div className="font-['Kanit'] text-base sm:text-lg font-bold text-white mt-1">
              180-9622-2591
            </div>
          </div>

          <div>
            <div className="font-['Kanit'] font-bold tracking-[0.2em] uppercase text-white/75">
              LET US HEAR FROM YOU
            </div>
            <div className="font-['Kanit'] text-base sm:text-lg font-bold text-white mt-1">
              1264932937@qq.com
            </div>
          </div>

          <div className="sm:text-right">
            <div className="font-['Kanit'] font-bold tracking-[0.2em] uppercase text-white/75">
              LOCATION &amp; EDUCATION
            </div>
            <div className="text-sm sm:text-base font-bold text-white mt-1">
              四川宜宾 · 西华大学视觉传达设计
            </div>
          </div>
        </div>

        <div className="pt-6 overflow-hidden">
          <div
            className="font-['Kanit'] font-black uppercase text-white leading-[0.84] tracking-[-0.03em] whitespace-nowrap text-center select-none"
            style={{ fontSize: 'clamp(3.2rem, 13.8vw, 15.5rem)' }}
          >
            FENGPEIYAN
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-['Kanit'] tracking-widest uppercase text-white/85">
          <span>© 2026 FENGPEIYAN · ALL RIGHTS RESERVED</span>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/25 hover:bg-black hover:text-white transition-colors duration-300 cursor-pointer"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// 12. 主应用入口
// ============================================================================
export default function App() {
  const [activeSection, setActiveSection] = useState('works');
  const [activePillarId, setActivePillarId] = useState('event');
  const [customImages, setCustomImages] = useState(() => getInitialDefaultSlots());
  const [customPdfs, setCustomPdfs] = useState(() => ({
    ...(DEFAULT_MEDIA_CONFIG.projectPdfs || {}),
  }));
  const [pillarGalleries, setPillarGalleries] = useState({
    event: [],
    ip: [],
    atmosphere: [],
    wall: [],
    poster: [],
  });
  const [dynamicPosterCount, setDynamicPosterCount] = useState(9);
  const [githubSync, setGithubSync] = useState({
    status: 'syncing',
    matchedCount: 0,
    pillarCounts: {},
  });
  const [toastMsg, setToastMsg] = useState(null);
  const [storageInfo, setStorageInfo] = useState({
    supported: false,
    sandboxed: true,
    label: '正在检测存储环境...',
  });

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const syncFromGitHub = useCallback(
    async (manual = false) => {
      setGithubSync((prev) => ({ ...prev, status: 'syncing' }));
      try {
        const baseDefaults = getInitialDefaultSlots();
        let mergedSlots = { ...baseDefaults };
        let mappedPdfs = {};
        let totalScanned = Object.keys(baseDefaults).length;

        const repoTree = await fetchGitHubRepoTree();
        if (repoTree && repoTree.paths.length > 0) {
          const mapped = mapGitHubFilesToPortfolio(repoTree.paths, repoTree.branch);
          mergedSlots = { ...mergedSlots, ...mapped.slots };
          mappedPdfs = mapped.pdfs || {};
          totalScanned = Math.max(totalScanned, mapped.totalImages);
        }

        // 若目录 API 限流导致不足 60 张，启动 raw.githubusercontent.com 并发探测补全剩余 26 张
        if (Object.keys(mergedSlots).length < 60) {
          const probedSlots = await probeRemainingSlotsFromRaw(mergedSlots);
          mergedSlots = { ...mergedSlots, ...probedSlots };
        }

        const matchedCount = Object.keys(mergedSlots).length;
        const pillarCounts = {
          event: Object.keys(mergedSlots).filter((k) => k.startsWith('event-')).length,
          ip: Object.keys(mergedSlots).filter((k) => k.startsWith('ip-')).length,
          atmosphere: Object.keys(mergedSlots).filter((k) => k.startsWith('atmosphere-')).length,
          wall: Object.keys(mergedSlots).filter((k) => k.startsWith('wall-')).length,
          poster: Object.keys(mergedSlots).filter((k) => k.startsWith('poster-')).length,
        };
        const posterCount = Math.max(9, pillarCounts.poster);

        if (matchedCount > 0) {
          setCustomImages((prev) => ({
            ...mergedSlots,
            ...Object.fromEntries(
              Object.entries(prev).filter(([, v]) => v && v.blob instanceof Blob)
            ),
          }));
          setDynamicPosterCount(posterCount);
        }
        if (Object.keys(mappedPdfs).length > 0) {
          setCustomPdfs((prev) => ({
            ...(DEFAULT_MEDIA_CONFIG.projectPdfs || {}),
            ...mappedPdfs,
            ...Object.fromEntries(
              Object.entries(prev).filter(([, v]) => typeof v === 'string' && /^https?:\/\//.test(v))
            ),
          }));
        }
        setGithubSync({
          status: 'synced',
          matchedCount,
          pillarCounts,
        });
        if (manual) {
          showToast(
            `已从 GitHub 同步 ${matchedCount} 张作品图（共识别 ${Math.max(
              totalScanned,
              matchedCount
            )} 张）`
          );
        }
      } catch {
        setGithubSync((prev) => ({ ...prev, status: 'error' }));
        if (manual) showToast('GitHub 同步遇到网络波动，请稍后重试');
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    syncFromGitHub(false);
    PortfolioDB.getAllEntries().then((entries) => {
      if (!active || !entries) return;
      const restoredSlots = {};
      const restoredPdfs = {};
      const restoredGalleries = {
        event: [],
        ip: [],
        atmosphere: [],
        wall: [],
        poster: [],
      };

      Object.entries(entries).forEach(([key, value]) => {
        if (key.startsWith('slot:')) {
          const slotKey = key.slice(5);
          const hydrated = hydrateAssetRecord(value);
          if (hydrated) restoredSlots[slotKey] = hydrated;
        } else if (key.startsWith('pdf:')) {
          const pdfKey = key.slice(4);
          if (value?.externalUrl) restoredPdfs[pdfKey] = value.externalUrl;
        } else if (key.startsWith('gallery:')) {
          const pid = key.slice(8);
          if (Array.isArray(value)) {
            restoredGalleries[pid] = value
              .map((item) => hydrateAssetRecord(item))
              .filter(Boolean);
          }
        }
      });

      if (Object.keys(restoredSlots).length > 0) {
        setCustomImages((prev) => ({ ...prev, ...restoredSlots }));
      }
      if (Object.keys(restoredPdfs).length > 0) {
        setCustomPdfs((prev) => ({ ...prev, ...restoredPdfs }));
      }
      setPillarGalleries(restoredGalleries);
    });
    return () => {
      active = false;
    };
  }, [syncFromGitHub]);

  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = GLOBAL_STYLES;
    document.head.appendChild(styleTag);
    document.title = 'FengPeiyan · 冯培艳 — 品牌视觉 / IP / AIGC 设计师';

    PortfolioDB.checkPersistence().then((info) => {
      setStorageInfo(info);
    });

    let zipScript = null;
    if (!window.JSZip) {
      zipScript = document.createElement('script');
      zipScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      zipScript.async = true;
      document.body.appendChild(zipScript);
    }

    return () => {
      if (styleTag.parentNode) styleTag.parentNode.removeChild(styleTag);
      if (zipScript && zipScript.parentNode) zipScript.parentNode.removeChild(zipScript);
    };
  }, []);

  useEffect(() => {
    const sectionIds = ['works', 'about', 'services', 'projects', 'contact'];
    const handleScroll = () => {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42 && rect.bottom >= 120) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPillarAndScroll = (pillarId) => {
    setActivePillarId(pillarId);
    scrollToSection('projects');
  };

  return (
    <AppErrorBoundary>
      <div className="min-h-screen bg-[#050505] text-white" style={{ overflowX: 'clip' }}>
        <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

        <main>
          <HeroSection onNavigate={scrollToSection} onToast={showToast} storageInfo={storageInfo} />
          <MarqueeSection
            onNavigate={scrollToSection}
            customImages={customImages}
            onSelectPillar={handleSelectPillarAndScroll}
          />
          <AboutSection onToast={showToast} storageInfo={storageInfo} />
          <ServicesSection />
          <ProjectsSection
            onToast={showToast}
            storageInfo={storageInfo}
            activePillarId={activePillarId}
            setActivePillarId={setActivePillarId}
            customImages={customImages}
            setCustomImages={setCustomImages}
            customPdfs={customPdfs}
            setCustomPdfs={setCustomPdfs}
            pillarGalleries={pillarGalleries}
            setPillarGalleries={setPillarGalleries}
            dynamicPosterCount={dynamicPosterCount}
            githubSync={githubSync}
            onSyncGitHub={syncFromGitHub}
          />
        </main>

        <ContactFooterSection onToast={showToast} />

        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#121215] border border-[#FF261B] text-xs sm:text-sm text-white shadow-2xl flex items-center gap-2 max-w-[90vw]"
            >
              <Check className="w-4 h-4 text-[#FF261B] flex-shrink-0" />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppErrorBoundary>
  );
}
