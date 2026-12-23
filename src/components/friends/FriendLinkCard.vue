<template>
  <article class="fl-card" role="link" tabindex="0"
    @click="$emit('open', link)" @keyup.enter="$emit('open', link)">
    <div class="fl-card-head">
      <div class="fl-logo-wrap">
        <img v-if="!logoFailed" :src="logoSrc" class="fl-logo" alt="" @error="onLogoError" />
        <span v-else class="fl-logo fl-logo-text">{{ initial }}</span>
      </div>
      <span class="fl-ghost" aria-hidden="true">{{ link.name }}</span>
    </div>

    <h3 class="fl-name">{{ link.name }}</h3>

    <div class="fl-chips">
      <span class="fl-chip" :class="'is-' + statusType">
        <i class="fl-dot"></i>{{ statusText }}
      </span>
      <span class="fl-chip" :class="link.linkedBack ? 'is-backlink' : 'is-plain'">
        {{ link.linkedBack ? '已回链' : '未回链' }}
      </span>
      <span class="fl-chip is-plain">{{ link.category || '友链' }}</span>
    </div>

    <p v-if="link.description" class="fl-desc">{{ link.description }}</p>

    <div class="fl-meta">
      <span class="fl-chip is-meta">{{ link.clicks || 0 }} 次点击</span>
      <span class="fl-chip is-meta">更新 {{ link.updatedAt }}</span>
    </div>
  </article>
</template>

<script>
import { faviconFor, fallbackFavicon, hostOf } from '../../utils/friendLink.js'

export default {
  name: 'FriendLinkCard',
  props: {
    link: { type: Object, required: true },
  },
  emits: ['open'],
  data() {
    return { stage: 0 }
  },
  computed: {
    host() {
      return this.link.host || hostOf(this.link.url)
    },
    logoSrc() {
      if (this.stage === 0) return this.link.logo || faviconFor(this.host)
      if (this.stage === 1) return fallbackFavicon(this.host)
      return ''
    },
    logoFailed() {
      return this.stage >= 2
    },
    initial() {
      return (this.link.name || '?').trim().charAt(0)
    },
    statusType() {
      const s = this.link.status
      if (s === 'online') return 'online'
      if (s === 'offline') return 'offline'
      if (s === 'pending') return 'pending'
      return 'unknown'
    },
    statusText() {
      const s = this.link.status
      if (s === 'online') return '在线'
      if (s === 'offline') return '离线'
      if (s === 'pending') return '待审核'
      return '未知'
    },
  },
  methods: {
    onLogoError() {
      this.stage += 1
    },
  },
}
</script>

<style scoped>
.fl-card {
  position: relative;
  padding: 22px 24px 18px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 18px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
  color: #4b4b57;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  overflow: hidden;
  backdrop-filter: blur(6px);
  outline: none;
}
.fl-card:hover,
.fl-card:focus-visible {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.24);
}

.fl-card-head {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 46px;
}
.fl-logo-wrap {
  flex: 0 0 auto;
}
.fl-logo {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  object-fit: contain;
  background: #fff;
  border: 1px solid #eef0f4;
  display: block;
}
.fl-logo-text {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
  color: #8a8f9c;
  background: linear-gradient(135deg, #eef1f6, #e4e8f0);
}
.fl-ghost {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 1px;
  color: rgba(35, 40, 60, 0.06);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  user-select: none;
}

.fl-name {
  margin: 14px 0 0;
  font-size: 21px;
  font-weight: 600;
  color: #4a4a55;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.fl-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.fl-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
}
.fl-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.is-online {
  background: #e3f7ec;
  color: #2f9e6b;
}
.is-offline {
  background: #f1f2f5;
  color: #9aa0ad;
}
.is-unknown {
  background: #fff4e0;
  color: #c98a1b;
}
.is-pending {
  background: #fff4e0;
  color: #c98a1b;
}
.is-backlink {
  background: #f0ebff;
  color: #7c5cff;
}
.is-plain {
  background: #f2f3f6;
  color: #8a8f9c;
}
.is-meta {
  background: #f3f4f7;
  color: #9ba1ad;
  font-size: 12px;
}

.fl-desc {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.55;
  color: #8b8f9b;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
