<template>
  <NPopover v-model:show="open" trigger="click" placement="bottom-end">
    <template #trigger>
      <NButton class="ml-auto" size="tiny" secondary type="primary">
        {{ t('ongoingGame.tierChat.preview') }}
      </NButton>
    </template>
    <div class="flex w-64 flex-col gap-2">
      <div class="text-sm font-bold">{{ t('ongoingGame.tierChat.title') }}</div>
      <div class="cursor-text text-sm select-text">
        {{ preview || t('ongoingGame.tierChat.empty') }}
      </div>
      <div class="text-la-fg/65 text-xs">
        {{ t('ongoingGame.tierChat.hint', { minimum: performanceTierRules.minimum }) }}
      </div>
      <div v-if="!chat || unavailable" class="text-xs">
        {{ t('ongoingGame.tierChat.unavailable') }}
      </div>
      <div class="flex gap-2">
        <NButton class="flex-1" size="small" :disabled="!preview" @click="copy">
          {{ t('ongoingGame.tierChat.copy') }}
        </NButton>
        <NButton
          class="flex-1"
          size="small"
          type="primary"
          :disabled="!chat || !preview"
          :loading="sending"
          @click="send"
        >
          {{ t('ongoingGame.tierChat.send') }}
        </NButton>
      </div>
    </div>
  </NPopover>
</template>

<script setup lang="ts">
import { performanceTierRules } from '@renderer-shared/components/akari-score'
import { writeClipboardText } from '@renderer-shared/utils/clipboard'
import { useTranslation } from 'i18next-vue'
import { NButton, NPopover, useMessage } from 'naive-ui'
import { computed, ref, watch } from 'vue'

import { useOngoingGamePanel } from '../../context'
import { buildTierMessage } from './message'

const { teamIdentifier } = defineProps<{ teamIdentifier: string }>()
const { ongoingGame } = useOngoingGamePanel()
const { t } = useTranslation()
const message = useMessage()
const open = ref(false)
const sending = ref(false)
const unavailable = ref(false)
const chat = computed(() => ongoingGame.value.champSelectChat)
const preview = computed(() => buildTierMessage(ongoingGame.value, teamIdentifier, t))

watch(
  () => chat.value?.id,
  () => {
    unavailable.value = false
    open.value = false
  }
)

const copy = async () => {
  try {
    await writeClipboardText(preview.value)
    message.success(t('ongoingGame.tierChat.copied'))
  } catch {
    message.error(t('ongoingGame.tierChat.copyError'))
  }
}

const send = async () => {
  if (!open.value || sending.value || !chat.value || !preview.value) {
    return
  }

  sending.value = true

  try {
    unavailable.value = !(await chat.value.send(preview.value))

    if (unavailable.value) {
      return
    }

    open.value = false
    message.success(t('ongoingGame.tierChat.success'))
  } catch {
    message.error(t('ongoingGame.tierChat.error'))
  } finally {
    sending.value = false
  }
}
</script>
