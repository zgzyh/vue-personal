<template>
  <v-dialog
    :model-value="modelValue"
    max-width="560"
    scrollable
    @update:model-value="(v) => $emit('update:modelValue', v)"
  >
    <v-card class="fl-dialog" rounded="xl">
      <v-card-title class="fl-dialog-title">
        <span>提交友链</span>
        <v-btn icon variant="text" size="small" @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="fl-dialog-body">
        <p class="fl-tip">输入网站域名，自动识别 Logo、标题、介绍与存活状态。</p>

        <div class="fl-domain-row">
          <v-text-field
            v-model="domain"
            label="网站域名"
            placeholder="例如：blog.example.com"
            variant="outlined"
            density="comfortable"
            hide-details="auto"
            :error-messages="domainError"
            @keyup.enter="detect"
          />
          <v-btn color="primary" class="fl-detect-btn" :loading="detecting" @click="detect">
            检测
          </v-btn>
        </div>

        <div v-if="status" class="fl-statusline">
          <span class="fl-chip" :class="'is-' + statusTone">
            <i class="fl-dot"></i>{{ statusLabel }}
          </span>
          <span v-if="error" class="fl-error">{{ error }}</span>
        </div>

        <div v-if="detected" class="fl-preview">
          <img
            v-if="form.logo"
            :src="form.logo"
            class="fl-preview-logo"
            alt=""
            @error="form.logo = ''"
          />
          <span v-else class="fl-preview-logo fl-preview-logo-text">{{ (form.name || '?').charAt(0) }}</span>
          <div class="fl-preview-main">
            <div class="fl-preview-name">{{ form.name || '未识别标题' }}</div>
            <div class="fl-preview-url">{{ form.url || domain }}</div>
          </div>
        </div>

        <v-text-field v-model="form.name" label="网站标题" variant="outlined" density="comfortable"
          hide-details class="mt-3" />
        <v-text-field v-model="form.description" label="网站介绍" variant="outlined" density="comfortable"
          hide-details class="mt-3" maxlength="120" counter />
        <v-text-field v-model="form.logo" label="Logo 地址（可留空自动获取）" variant="outlined"
          density="comfortable" hide-details class="mt-3" />

        <div class="fl-form-row">
          <v-select v-model="form.category" :items="categories" label="分类" variant="outlined"
            density="comfortable" hide-details class="fl-select" />
          <v-switch v-model="form.linkedBack" label="已回链" color="primary" inset hide-details
            class="fl-switch" />
        </div>

        <p class="fl-consent">提交即表示你已在小站添加本站友链；当前为纯前端演示，信息保存在本地浏览器。</p>
      </v-card-text>

      <v-card-actions class="fl-dialog-actions">
        <v-spacer />
        <v-btn variant="text" @click="close">取消</v-btn>
        <v-btn color="primary" :disabled="!canSubmit" @click="submit">确认提交</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { detectFriendLink, normalizeDomain } from '../../utils/friendLink.js'

export default {
  name: 'SubmitFriendDialog',
  props: {
    modelValue: { type: Boolean, default: false },
    categories: { type: Array, default: () => [] },
    detectApi: { type: String, default: '' },
  },
  emits: ['update:modelValue', 'submitted'],
  data() {
    return {
      domain: '',
      detecting: false,
      detected: false,
      status: '',
      error: '',
      domainError: '',
      form: this.emptyForm(),
    }
  },
  computed: {
    statusTone() {
      if (this.status === 'online') return 'online'
      if (this.status === 'offline') return 'offline'
      return 'unknown'
    },
    statusLabel() {
      if (this.status === 'online') return '在线'
      if (this.status === 'offline') return '离线'
      return '未知'
    },
    canSubmit() {
      return !!normalizeDomain(this.domain) && !!this.form.name.trim()
    },
  },
  watch: {
    modelValue(val) {
      if (val) this.reset()
    },
  },
  methods: {
    emptyForm() {
      return {
        url: '',
        name: '',
        description: '',
        logo: '',
        category: this.categories[0] || '个人主页',
        linkedBack: false,
      }
    },
    reset() {
      this.domain = ''
      this.detecting = false
      this.detected = false
      this.status = ''
      this.error = ''
      this.domainError = ''
      this.form = this.emptyForm()
    },
    close() {
      this.$emit('update:modelValue', false)
    },
    async detect() {
      this.domainError = ''
      this.error = ''
      const info = normalizeDomain(this.domain)
      if (!info) {
        this.domainError = '请输入有效的域名，例如 blog.example.com'
        return
      }
      this.detecting = true
      this.status = ''
      try {
        const res = await detectFriendLink(this.domain, { detectApi: this.detectApi })
        this.status = res.status
        this.error = res.ok ? '' : res.error || '检测失败，请手动填写'
        this.form.url = res.url || info.url
        this.form.name = res.name || ''
        this.form.description = res.description || ''
        this.form.logo = res.logo || ''
        if (!this.form.category) this.form.category = this.categories[0] || '个人主页'
        this.detected = true
      } finally {
        this.detecting = false
      }
    },
    submit() {
      const info = normalizeDomain(this.domain)
      if (!info || !this.form.name.trim()) return
      const payload = {
        name: this.form.name.trim() || info.host,
        url: this.form.url || info.url,
        logo: this.form.logo || '',
        description: this.form.description.trim(),
        category: this.form.category || '个人主页',
        linkedBack: !!this.form.linkedBack,
        alive: this.status || 'unknown',
      }
      this.$emit('submitted', payload)
      this.close()
    },
  },
}
</script>

<style scoped>
.fl-dialog {
  background: #ffffff;
  color: #4b4b57;
}
.fl-dialog-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 20px;
  font-weight: 600;
  color: #3f3f4a;
  padding: 18px 22px 6px;
}
.fl-dialog-body {
  padding: 8px 22px 4px !important;
}
.fl-tip {
  margin: 0 0 14px;
  font-size: 13px;
  color: #9095a1;
}
.fl-domain-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.fl-domain-row :deep(.v-text-field) {
  flex: 1 1 auto;
}
.fl-detect-btn {
  flex: 0 0 auto;
  height: 48px;
  margin-top: 2px;
}
.fl-statusline {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.fl-error {
  font-size: 12px;
  color: #d08a1b;
}
.fl-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 13px;
  line-height: 1;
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
.fl-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding: 12px;
  border-radius: 14px;
  background: #f7f8fb;
  border: 1px dashed #e3e6ee;
}
.fl-preview-logo {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  object-fit: contain;
  background: #fff;
  border: 1px solid #eef0f4;
  flex: 0 0 auto;
}
.fl-preview-logo-text {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: #8a8f9c;
}
.fl-preview-main {
  min-width: 0;
}
.fl-preview-name {
  font-size: 15px;
  font-weight: 600;
  color: #4a4a55;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fl-preview-url {
  font-size: 12px;
  color: #9aa0ad;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fl-form-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 12px;
}
.fl-select {
  flex: 1 1 60%;
}
.fl-switch {
  flex: 0 0 auto;
  white-space: nowrap;
}
.fl-consent {
  margin: 14px 0 0;
  font-size: 12px;
  color: #a6abb7;
  line-height: 1.5;
}
.fl-dialog-actions {
  padding: 10px 22px 18px;
}
</style>
