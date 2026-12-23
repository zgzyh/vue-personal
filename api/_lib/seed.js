// 初始友链（首次无数据时使用，均为已通过状态）
export function seedLinks() {
  const now = Date.now()
  return [
    { id: 'fl_whois', name: 'WHOIS 查询', url: 'https://whois.wyyzxzyg.cn', logo: '', description: '自己搭建的网站 WHOIS 查询工具。', category: '工具站点', status: 'approved', alive: 'online', linkedBack: true, clicks: 1, createdAt: now, updatedAt: now },
    { id: 'fl_blog', name: '我願一直向著陽光の博客', url: 'https://wyyzxzyg.cn', logo: '', description: '基于 WordPress 搭建的个人博客。', category: '技术博客', status: 'approved', alive: 'online', linkedBack: true, clicks: 0, createdAt: now, updatedAt: now },
    { id: 'fl_vuepress', name: '技术博客（VuePress 版）', url: 'https://blogs.wyyzxzyg.cn', logo: '', description: '基于 VuePress 搭建的技术博客。', category: '技术博客', status: 'approved', alive: 'online', linkedBack: true, clicks: 0, createdAt: now, updatedAt: now },
    { id: 'fl_download', name: '橘络下载站', url: 'https://download.juluo.org', logo: '', description: '提供计算机及其他网络资源下载。', category: '资源站点', status: 'approved', alive: 'online', linkedBack: false, clicks: 0, createdAt: now, updatedAt: now },
  ]
}
