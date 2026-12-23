import { ref } from 'vue'

// 极简 history 路由：仅服务于本项目「主页 / 友情链接」两个页面。
// 通过 history.pushState 更新地址栏，监听 popstate 支持浏览器前进/后退，
// 中文路径统一做 decodeURIComponent 归一化，避免 /%E5%8F%8B... 与 /友情链接 不匹配。

export const HOME_PATH = '/'
export const FRIENDS_PATH = '/友情链接'
export const ADMIN_PATH = '/admin'

export function normalizePath(path) {
  try {
    let p = decodeURIComponent(path || '/')
    if (!p.startsWith('/')) p = '/' + p
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
    return p
  } catch (e) {
    return '/'
  }
}

export const route = ref({ path: normalizePath(window.location.pathname) })

export function navigate(path) {
  const target = path || HOME_PATH
  if (normalizePath(window.location.pathname) !== normalizePath(target)) {
    history.pushState({ path: target }, '', target)
  }
  route.value = { path: normalizePath(target) }
  window.scrollTo({ top: 0, behavior: 'auto' })
}

window.addEventListener('popstate', () => {
  route.value = { path: normalizePath(window.location.pathname) }
})
