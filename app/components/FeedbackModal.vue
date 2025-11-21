<script setup lang="ts">
const props = defineProps<{
  messageId: string,
  rating: 'good' | 'bad'
}>()

const open = defineModel<boolean>('open', { required: true })
const comment = ref('')

async function saveFeedback(e: MouseEvent) {
  const feedback = await $fetch('/api/feedbacks', {
    method: 'POST',
    body: {
      messageId: props.messageId,
      rating: props.rating,
      comment: comment.value
    }
  })

  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Provide Feedback"
    description="Your feedback helps improve the assistant's responses."
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <UTextarea v-model="comment" :rows="12" class="w-full"/>
    </template>

    <template #footer="{ close }">
      <UButton label="Cancel" color="neutral" variant="ghost" @click="close" />
      <UButton label="Save Feedback" color="primary" @click="saveFeedback" />
    </template>
  </UModal>
</template>