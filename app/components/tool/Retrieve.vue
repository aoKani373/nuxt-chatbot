<script setup lang="ts">
const props = defineProps<{
  invocation: RetrieveUIToolInvocation
}>()

const color = computed(() => {
  return ({
    'output-error': 'bg-muted text-error'
  })[props.invocation.state as string] || 'bg-muted text-white'
})

const icon = computed(() =>{
  return ({
    'input-available': 'i-lucide-search',
    'output-error': 'i-lucide-triangle-alert'
  })
})

const message = computed(() => {
  return ({
    'input-available': 'Searching relevant contents...',
    'output-error': 'Can\'t get relevant contents, please try again later'
  })[props.invocation.state as string] || 'Searching relevant contents...'
})

const accordionItems = (invocation: RetrieveUIToolInvocation) => {
  const chunks = invocation.output?.chunks || []
  return chunks.map((item, index) => ({
    label: `Context Chunk #${item.chunk_seq} (Episode ID: ${item.id})`,
    content: item.chunk,
    icon: 'i-lucide-file-text'
  }))
}
</script>

<template>
  <div v-if="invocation.state === 'output-available'" class="my-5">
    <UAccordion :items="accordionItems(invocation)"/>
  </div>
</template>