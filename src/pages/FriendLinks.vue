<template>
  <v-app class="friend-app">
    <!-- 背景：与主页一致的壁纸 / 动态壁纸 -->
    <video v-if="bgType === 'video'" class="friend-bg-video" autoplay loop muted playsinline>
      <source :src="bgSrc" type="video/mp4" />
    </video>
    <div v-else class="friend-bg-img" :style="{ backgroundImage: bgImage }"></div>
    <div class="friend-bg-mask"></div>

    <div class="friend-wrap">
      <header class="friend-header">
        <div class="friend-header-main">
          <v-btn variant="text" class="friend-back" prepend-icon="mdi-arrow-left" @click="goHome">
            返回主页
          </v-btn>
          <h1 class="friend-title">友情链接</h1>
          <p class="friend-subtitle">欢迎交换友链 · 想和我做邻居，就提交一下吧</p>
        </div>
        <v-btn
          class="friend-submit-btn"
          color="primary"
          size="large"
          prepend-icon="mdi-link-variant"
          @click="dialog = true"
        >
          提交友链
        </v-btn>
      </header>

      <div class="friend-stats">
        <div class="friend-stat">
          <span class="friend-stat-num">{{ links.length }}</span><span>个友链</span>
        </div>
        <div class="friend-stat">
          <span class="friend-stat-num online">{{ onlineCount }}</span><span>在线</span>
        </div>
        <div class="friend-stat">
          <span class="friend-stat-num">{{ categoryCount }}</span><span>个分类</span>
        </div>
        <v-spacer />
        <label class="friend-search">
          <v-icon size="18">mdi-magnify</v-icon>
          <input v-model="keyword" type="text" placeholder="搜索名称 / 介绍 / 域名" />
          <v-icon
            v-if="keyword"
            size="16"
            class="friend-search-clear"
            @click="keyword = ''"
          >mdi-close-circle</v-icon>
        </label>
      </div>

      <div class="friend-filters">
        <button class="friend-filter" :class="{ active: cat === '' }" @click="cat = ''">全部</button>
        <button
          v-for="c in categories"
          :key="c"
          class="friend-filter"
          :class="{ active: cat === c }"
          @click="cat = c"
        >{{ c }}</button>
      </div>

      <div v-if="filteredLinks.length" class="friend-grid">
        <FriendLinkCard
          v-for="link in filteredLinks"
          :key="link.url"
          :link="link"
          @open="openLink"
        />
      </div>
      <div v-else class="friend-empty">
        <v-icon size="42">mdi-link-variant-off</v-icon>
        <p>没有符合条件的友链</p>
      </div>

      <footer class="friend-footer">{{ footer }}</footer>
    </div>

    <SubmitFriendDialog
      v-model="dialog"
      :categories="categories"
      :detect-api="detectApi"
      @submitted="onSubmitted"
    />

    <v-snackbar v-model="snackbar" :timeout="2200" rounded="pill" variant="tonal" color="primary">
      {{ snackbarText }}
    </v-snackbar>
  </v-app>
</template>

<script>
import config from '../config.js'
import FriendLinkCard from '../components/friends/FriendLinkCard.vue'
import SubmitFriendDialog from '../components/friends/SubmitFriendDialog.vue'
import { getCookie } from '../utils/cookieUtils.js'
import { navigate } from '../router.js'
import { hostOf } from '../utils/friendLink.js'

export default {
  name: 'FriendLinks',
  components: { FriendLinkCard, SubmitFriendDialog },
  data() {
    return {
      configdata: config,
      dialog: false,
      keyword: '',
      cat: '',
      remoteLinks: null,
      snackbar: false,
      snackbarText: '',
      bgType: 'pic',
      bgSrc: '',
      bgImage: '',
    }
  },
  created() {
    if (import.meta.env.VITE_CONFIG) {
      try {
        this.configdata = JSON.parse(import.meta.env.VITE_CONFIG)
      } catch (e) {
        /* 使用默认配置 */
      }
    }
    this.loadRemoteLinks()
  },
  computed: {
    flConfig() {
      return this.configdata.friendLinks || {}
    },
    seedLinks() {
      return this.flConfig.links || []
    },
    detectApi() {
      return this.flConfig.detectApi || ''
    },
    categories() {
      const base = this.flConfig.categories || []
      if (base.length) return base
      const set = new Set()
      this.seedLinks.forEach((l) => l.category && set.add(l.category))
      return Array.from(set)
    },
    links() {
      const base = this.remoteLinks === null ? this.seedLinks : this.remoteLinks
      const seen = new Set()
      const out = []
      for (const l of base) {
        const key = l.url
        if (!key || seen.has(key)) continue
        seen.add(key)
        out.push({
          ...l,
          host: l.host || hostOf(l.url),
          status: l.alive || 'online',
          clicks: l.clicks || 0,
          updatedAt: typeof l.updatedAt === 'number' ? this.fmtDate(l.updatedAt) : l.updatedAt,
        })
      }
      return out
    },
    onlineCount() {
      return this.links.filter((l) => l.status === 'online').length
    },
    categoryCount() {
      return new Set(this.links.map((l) => l.category).filter(Boolean)).size
    },
    filteredLinks() {
      const kw = this.keyword.trim().toLowerCase()
      return this.links.filter((l) => {
        if (this.cat && l.category !== this.cat) return false
        if (!kw) return true
        return [l.name, l.description, l.url].some((v) =>
          (v || '').toLowerCase().includes(kw)
        )
      })
    },
    footer() {
      const s = this.configdata.statement
      return Array.isArray(s) && s.length ? s[0] : ''
    },
  },
  mounted() {
    this.applyTheme()
    const meta = this.configdata.metaData || {}
    document.title = `友情链接 | ${meta.title || ''}`
    try {
      if (new URLSearchParams(window.location.search).get('submit') === '1') {
        this.dialog = true
      }
    } catch (e) {
      /* ignore */
    }
  },
  methods: {
    goHome() {
      navigate('/')
    },
    openLink(link) {
      if (!link.url) return
      window.open(link.url, '_blank', 'noopener')
      if (link.id && this.remoteLinks) {
        const hit = this.remoteLinks.find((l) => l.id === link.id)
        if (hit) hit.clicks = (hit.clicks || 0) + 1
        fetch('/api/click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: link.id }),
        }).catch(() => {})
      }
    },
    async onSubmitted(payload) {
      try {
        const res = await fetch('/api/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json().catch(() => null)
        if (res.ok && data && data.ok) {
          this.snackbarText = '已提交，等待站长审核通过后展示'
        } else {
          this.snackbarText = (data && data.error) || '提交失败，请稍后再试'
        }
      } catch (e) {
        this.snackbarText = '网络错误，提交失败'
      }
      this.snackbar = true
    },
    async loadRemoteLinks() {
      try {
        const res = await fetch('/api/links')
        if (!res.ok) throw new Error('bad')
        const data = await res.json()
        this.remoteLinks = Array.isArray(data.links) ? data.links : []
      } catch (e) {
        this.remoteLinks = null
      }
    },
    fmtDate(ts) {
      const d = new Date(ts)
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    },
    applyTheme() {
      const root = document.documentElement
      const cfg = this.configdata
      const saved = getCookie('leleodata')
      const color = (saved && saved.color) || cfg.color || {}
      if (color.themecolor) root.style.setProperty('--leleo-vcard-color', color.themecolor)

      const brightness = saved && saved.brightness !== undefined ? saved.brightness : cfg.brightness
      const blur = saved && saved.blur !== undefined ? saved.blur : cfg.blur
      if (brightness !== undefined) root.style.setProperty('--leleo-brightness', `${brightness}%`)
      if (blur !== undefined) root.style.setProperty('--leleo-blur', `${blur}px`)

      const savedBg = getCookie('leleodatabackground')
      const isMobile = window.innerWidth < 960
      let bg
      if (savedBg) bg = isMobile ? savedBg.mobile : savedBg.pc
      else if (cfg.background) bg = isMobile ? cfg.background.mobile : cfg.background.pc

      if (bg && bg.type === 'video' && bg.datainfo && bg.datainfo.url) {
        this.bgType = 'video'
        this.bgSrc = bg.datainfo.url
      } else if (bg && bg.datainfo && bg.datainfo.url) {
        this.bgType = 'pic'
        this.bgImage = `url('${bg.datainfo.url}')`
        root.style.setProperty('--leleo-background-image-url', `url('${bg.datainfo.url}')`)
      }
    },
  },
}
</script>

<style scoped>
.friend-app {
  background: transparent !important;
  min-height: 100vh;
  overflow-x: hidden;
}

.friend-bg-img,
.friend-bg-video {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background-size: cover;
  background-position: center;
  z-index: 0;
  filter: brightness(var(--leleo-brightness, 85%));
}
.friend-bg-mask {
  position: fixed;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(8, 12, 24, 0.34), rgba(8, 12, 24, 0.48));
  pointer-events: none;
}

.friend-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 38px 24px 70px;
  box-sizing: border-box;
}

.friend-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
}
.friend-header-main {
  min-width: 0;
}
.friend-back {
  color: #fff !important;
  margin-left: -10px;
  margin-bottom: 4px;
  opacity: 0.9;
}
.friend-title {
  margin: 4px 0;
  font-family: "myfont", "PingFang SC", sans-serif;
  font-size: 42px;
  font-weight: 800;
  letter-spacing: 3px;
  color: #ffffff;
  text-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
}
.friend-subtitle {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}
.friend-submit-btn {
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
}

.friend-stats {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
  margin-top: 26px;
  padding: 14px 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: #fff;
}
.friend-stat {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
}
.friend-stat-num {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
}
.friend-stat-num.online {
  color: #7cffb2;
}
.friend-search {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 230px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #fff;
}
.friend-search input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #fff;
  font-size: 13px;
}
.friend-search input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}
.friend-search-clear {
  cursor: pointer;
  opacity: 0.8;
}

.friend-filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 22px 0 20px;
}
.friend-filter {
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.friend-filter:hover {
  background: rgba(255, 255, 255, 0.2);
}
.friend-filter.active {
  background: #ffffff;
  border-color: #ffffff;
  color: #2b3550;
  font-weight: 600;
}

.friend-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 18px;
}

.friend-empty {
  padding: 64px 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.82);
}
.friend-empty p {
  margin: 10px 0 0;
  font-size: 14px;
}

.friend-footer {
  margin-top: 46px;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

@media (max-width: 720px) {
  .friend-header {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }
  .friend-submit-btn {
    align-self: flex-start;
  }
  .friend-search {
    flex: 1 1 100%;
  }
}

@media (max-width: 600px) {
  .friend-wrap {
    padding: 24px 14px 50px;
  }
  .friend-title {
    font-size: 32px;
  }
  .friend-stats {
    gap: 14px;
  }
  .friend-search {
    min-width: 0;
    width: 100%;
  }
  .friend-grid {
    grid-template-columns: 1fr;
  }
}
</style>
