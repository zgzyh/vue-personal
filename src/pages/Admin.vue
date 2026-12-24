<template>
  <v-app class="admin-app">
    <div class="admin-bg"></div>
    <div class="admin-wrap">
      <header class="admin-head">
        <v-btn variant="text" class="admin-back" prepend-icon="mdi-arrow-left" @click="goFriends">
          返回友链页
        </v-btn>
        <h1 class="admin-title">友链管理</h1>
      </header>

      <v-card v-if="checking" class="admin-card admin-center">
        <v-progress-circular indeterminate color="primary" />
        <p class="admin-muted mt-3">正在检查登录状态…</p>
      </v-card>

      <v-card v-else-if="!authed" class="admin-card login-card">
        <h2 class="login-title">管理员登录</h2>
        <p class="admin-muted">仅站长可管理友链，游客只能浏览与提交申请。</p>
        <v-text-field
          v-model="loginForm.username"
          label="账号"
          variant="outlined"
          density="comfortable"
          hide-details
          class="mt-4"
          autocomplete="username"
        />
        <v-text-field
          v-model="loginForm.password"
          label="密码"
          type="password"
          variant="outlined"
          density="comfortable"
          hide-details
          class="mt-3"
          autocomplete="current-password"
          @keyup.enter="login"
        />
        <v-alert v-if="loginError" type="error" density="compact" variant="tonal" class="mt-3">
          {{ loginError }}
        </v-alert>
        <v-btn block color="primary" class="mt-4" :loading="logging" @click="login">登录</v-btn>
      </v-card>

      <template v-else>
        <div class="admin-toolbar">
          <div class="admin-filters">
            <button
              v-for="f in filters"
              :key="f.value"
              class="admin-filter"
              :class="{ active: statusFilter === f.value }"
              @click="statusFilter = f.value"
            >
              {{ f.label }}（{{ countOf(f.value) }}）
            </button>
          </div>
          <div class="admin-actions">
            <v-btn variant="tonal" size="small" :loading="refreshing" prepend-icon="mdi-access-point-check" @click="refreshAllAlive">
              刷新状态
            </v-btn>
            <v-btn variant="tonal" size="small" :loading="loading" prepend-icon="mdi-refresh" @click="loadLinks">
              刷新
            </v-btn>
            <v-btn variant="tonal" size="small" prepend-icon="mdi-logout" @click="logout">退出</v-btn>
          </div>
        </div>

        <v-alert v-if="error" type="error" density="compact" variant="tonal" class="mb-3">{{ error }}</v-alert>

        <v-card class="admin-card">
          <div v-if="!filteredLinks.length" class="admin-center admin-muted">暂无数据</div>
          <div v-else class="admin-table">
            <div class="admin-row admin-row-head">
              <span>站点</span>
              <span>分类</span>
              <span>状态</span>
              <span>点击</span>
              <span>更新时间</span>
              <span>操作</span>
            </div>
            <div v-for="item in filteredLinks" :key="item.id" class="admin-row">
              <div class="admin-site">
                <img
                  v-if="item.logo"
                  :src="item.logo"
                  class="admin-logo"
                  alt=""
                  @error="item.logo = ''"
                />
                <span v-else class="admin-logo admin-logo-text">{{ (item.name || '?').charAt(0) }}</span>
                <div class="admin-site-main">
                  <div class="admin-site-name">{{ item.name }}</div>
                  <a :href="item.url" target="_blank" rel="noopener" class="admin-site-url">{{ item.url }}</a>
                </div>
              </div>
              <span class="admin-cell">{{ item.category }}</span>
              <span class="admin-cell">
                <span class="st" :class="'st-' + item.status">{{ statusText(item.status) }}</span>
                <span class="st" :class="aliveClass(item.alive)" style="margin-left: 6px;">{{ aliveText(item.alive) }}</span>
              </span>
              <span class="admin-cell">{{ item.clicks || 0 }}</span>
              <span class="admin-cell">{{ fmtDate(item.updatedAt) }}</span>
              <div class="admin-ops">
                <v-btn size="x-small" variant="tonal" @click="refreshAlive(item)">检测</v-btn>
                <v-btn
                  v-if="item.status !== 'approved'"
                  size="x-small"
                  color="success"
                  variant="tonal"
                  @click="setStatus(item, 'approved')"
                >通过</v-btn>
                <v-btn
                  v-if="item.status !== 'rejected'"
                  size="x-small"
                  color="warning"
                  variant="tonal"
                  @click="setStatus(item, 'rejected')"
                >拒绝</v-btn>
                <v-btn size="x-small" variant="tonal" @click="openEdit(item)">编辑</v-btn>
                <v-btn size="x-small" color="error" variant="tonal" @click="remove(item)">删除</v-btn>
              </div>
            </div>
          </div>
        </v-card>
      </template>
    </div>

    <v-dialog v-model="editDialog" max-width="520">
      <v-card v-if="editItem" class="admin-card" rounded="xl">
        <v-card-title class="edit-title">编辑友链</v-card-title>
        <v-card-text>
          <v-text-field v-model="editItem.name" label="标题" variant="outlined" density="comfortable" hide-details class="mb-3" />
          <v-text-field v-model="editItem.url" label="网址" variant="outlined" density="comfortable" hide-details class="mb-3" />
          <v-text-field v-model="editItem.description" label="介绍" variant="outlined" density="comfortable" hide-details class="mb-3" />
          <v-text-field v-model="editItem.category" label="分类" variant="outlined" density="comfortable" hide-details class="mb-3" />
          <v-text-field v-model="editItem.logo" label="Logo 地址" variant="outlined" density="comfortable" hide-details />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="editDialog = false">取消</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveEdit">保存</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :timeout="2000" rounded="pill" variant="tonal" color="primary">
      {{ snackbarText }}
    </v-snackbar>
  </v-app>
</template>

<script>
import { navigate } from '../router.js'

export default {
  name: 'AdminPage',
  data() {
    return {
      checking: true,
      authed: false,
      logging: false,
      loginForm: { username: 'zgzyh', password: '' },
      loginError: '',
      links: [],
      loading: false,
      error: '',
      refreshing: false,
      statusFilter: 'all',
      filters: [
        { label: '全部', value: 'all' },
        { label: '待审核', value: 'pending' },
        { label: '已通过', value: 'approved' },
        { label: '已拒绝', value: 'rejected' },
      ],
      editDialog: false,
      editItem: null,
      saving: false,
      snackbar: false,
      snackbarText: '',
    }
  },
  computed: {
    filteredLinks() {
      if (this.statusFilter === 'all') return this.links
      return this.links.filter((l) => l.status === this.statusFilter)
    },
  },
  created() {
    this.checkAuth()
  },
  methods: {
    async api(path, options = {}) {
      const res = await fetch(path, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        ...options,
      })
      let data = null
      try {
        data = await res.json()
      } catch (e) {
        data = null
      }
      return { ok: res.ok, status: res.status, data }
    },
    async checkAuth() {
      this.checking = true
      try {
        const r = await this.api('/api/auth/me', { method: 'GET' })
        this.authed = !!(r.ok && r.data && r.data.ok)
      } catch (e) {
        this.authed = false
      }
      if (this.authed) await this.loadLinks()
      this.checking = false
    },
    async login() {
      this.loginError = ''
      if (!this.loginForm.username || !this.loginForm.password) {
        this.loginError = '请输入账号和密码'
        return
      }
      this.logging = true
      try {
        const r = await this.api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(this.loginForm),
        })
        if (r.ok && r.data && r.data.ok) {
          this.authed = true
          this.loginForm.password = ''
          await this.loadLinks()
        } else {
          this.loginError = (r.data && r.data.error) || '登录失败'
        }
      } catch (e) {
        this.loginError = '网络错误，请稍后再试'
      } finally {
        this.logging = false
      }
    },
    async logout() {
      try {
        await this.api('/api/auth/logout', { method: 'POST' })
      } catch (e) {
        /* ignore */
      }
      this.authed = false
      this.links = []
    },
    async loadLinks() {
      this.loading = true
      this.error = ''
      try {
        const r = await this.api('/api/admin/links', { method: 'GET' })
        if (r.ok && r.data) this.links = r.data.links || []
        else if (r.status === 401) this.authed = false
        else this.error = (r.data && r.data.error) || '读取失败'
      } catch (e) {
        this.error = '网络错误，读取失败'
      } finally {
        this.loading = false
      }
    },
    countOf(value) {
      if (value === 'all') return this.links.length
      return this.links.filter((l) => l.status === value).length
    },
    async setStatus(item, status) {
      try {
        const r = await this.api('/api/admin/' + encodeURIComponent(item.id), {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
        if (r.ok && r.data && r.data.item) {
          this.toast(status === 'approved' ? '已通过' : '已拒绝')
          await this.loadLinks()
        } else {
          this.toast((r.data && r.data.error) || '操作失败')
        }
      } catch (e) {
        this.toast('网络错误')
      }
    },
    async detectAlive(url) {
      try {
        const r = await this.api('/api/detect', {
          method: 'POST',
          body: JSON.stringify({ domain: url }),
        })
        if (r.ok && r.data) return r.data.alive || (r.data.online === false ? 'offline' : 'online')
        return null
      } catch (e) {
        return null
      }
    },
    async refreshAlive(item) {
      const alive = await this.detectAlive(item.url)
      if (!alive) {
        this.toast('检测失败')
        return
      }
      try {
        const r = await this.api('/api/admin/' + encodeURIComponent(item.id), {
          method: 'PATCH',
          body: JSON.stringify({ alive }),
        })
        if (r.ok) {
          item.alive = alive
          this.toast('状态已更新：' + this.aliveText(alive))
        } else {
          this.toast('更新失败')
        }
      } catch (e) {
        this.toast('网络错误')
      }
    },
    async refreshAllAlive() {
      this.refreshing = true
      for (const item of this.links) {
        const alive = await this.detectAlive(item.url)
        if (alive) {
          try {
            await this.api('/api/admin/' + encodeURIComponent(item.id), {
              method: 'PATCH',
              body: JSON.stringify({ alive }),
            })
            item.alive = alive
          } catch (e) {
            /* ignore */
          }
        }
      }
      this.refreshing = false
      await this.loadLinks()
      this.toast('状态刷新完成')
    },
    async remove(item) {
      if (!window.confirm(`确定删除「${item.name}」？`)) return
      try {
        const r = await this.api('/api/admin/' + encodeURIComponent(item.id), { method: 'DELETE' })
        if (r.ok) {
          this.toast('已删除')
          await this.loadLinks()
        } else {
          this.toast((r.data && r.data.error) || '删除失败')
        }
      } catch (e) {
        this.toast('网络错误')
      }
    },
    openEdit(item) {
      this.editItem = { ...item }
      this.editDialog = true
    },
    async saveEdit() {
      this.saving = true
      try {
        const r = await this.api('/api/admin/' + encodeURIComponent(this.editItem.id), {
          method: 'PATCH',
          body: JSON.stringify({
            name: this.editItem.name,
            url: this.editItem.url,
            description: this.editItem.description,
            category: this.editItem.category,
            logo: this.editItem.logo,
          }),
        })
        if (r.ok) {
          this.editDialog = false
          this.toast('已保存')
          await this.loadLinks()
        } else {
          this.toast((r.data && r.data.error) || '保存失败')
        }
      } catch (e) {
        this.toast('网络错误')
      } finally {
        this.saving = false
      }
    },
    statusText(s) {
      if (s === 'approved') return '已通过'
      if (s === 'rejected') return '已拒绝'
      return '待审核'
    },
    aliveText(a) {
      if (a === 'online') return '在线'
      if (a === 'offline') return '离线'
      return '未知'
    },
    aliveClass(a) {
      if (a === 'online') return 'st-approved'
      if (a === 'offline') return 'st-rejected'
      return 'st-pending'
    },
    fmtDate(ts) {
      if (!ts) return '-'
      const d = new Date(ts)
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    },
    toast(text) {
      this.snackbarText = text
      this.snackbar = true
    },
    goFriends() {
      navigate('/友情链接')
    },
  },
}
</script>

<style scoped>
.admin-app {
  background: #0d1220 !important;
  min-height: 100vh;
  overflow-x: hidden;
}
.admin-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: radial-gradient(1200px 600px at 20% -10%, #1f3a63 0%, transparent 60%),
    radial-gradient(900px 500px at 100% 0%, #3a2350 0%, transparent 55%), #0d1220;
}
.admin-wrap {
  position: relative;
  z-index: 1;
  max-width: 1080px;
  margin: 0 auto;
  padding: 34px 22px 70px;
  color: #e6eaf2;
}
.admin-head {
  margin-bottom: 18px;
}
.admin-back {
  color: #cfd6e4 !important;
  margin-left: -10px;
}
.admin-title {
  margin: 6px 0 0;
  font-size: 30px;
  font-weight: 800;
  color: #ffffff;
}
.admin-card {
  background: rgba(255, 255, 255, 0.06) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  color: #e6eaf2 !important;
  border-radius: 16px !important;
  padding: 6px;
  backdrop-filter: blur(10px);
}
.admin-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0 !important;
}
.admin-muted {
  color: #9aa4b8;
  font-size: 13px;
}
.login-card {
  max-width: 420px;
  margin: 40px auto;
  padding: 26px 26px 30px !important;
}
.login-title {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 700;
  color: #fff;
}
.admin-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.admin-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.admin-filter {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: #cfd6e4;
  font-size: 13px;
  cursor: pointer;
}
.admin-filter.active {
  background: #fff;
  color: #1b2436;
  font-weight: 600;
  border-color: #fff;
}
.admin-actions {
  display: flex;
  gap: 8px;
}
.admin-table {
  padding: 4px;
}
.admin-row {
  display: grid;
  grid-template-columns: 2.4fr 0.8fr 0.8fr 0.5fr 0.9fr 1.9fr;
  align-items: center;
  gap: 10px;
  padding: 12px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.admin-row-head {
  color: #8b95a9;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}
.admin-site {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.admin-logo {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  object-fit: contain;
  background: #fff;
  flex: 0 0 auto;
}
.admin-logo-text {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2b3550;
  font-weight: 700;
}
.admin-site-main {
  min-width: 0;
}
.admin-site-name {
  font-size: 14px;
  font-weight: 600;
  color: #f0f3f9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.admin-site-url {
  font-size: 12px;
  color: #7f8aa0;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}
.admin-cell {
  font-size: 13px;
  color: #c3cad8;
}
.st {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
}
.st-approved {
  background: rgba(46, 158, 107, 0.18);
  color: #7ce0ac;
}
.st-pending {
  background: rgba(201, 138, 27, 0.18);
  color: #f0c067;
}
.st-rejected {
  background: rgba(255, 255, 255, 0.1);
  color: #9aa4b8;
}
.admin-ops {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.edit-title {
  font-size: 18px;
  font-weight: 700;
}

@media (max-width: 760px) {
  .admin-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .admin-row-head {
    display: none;
  }
}
</style>
