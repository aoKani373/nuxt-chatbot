export function useModels() {
  const models = [
    'gpt-5-nano',
    'gpt-5-mini',
    'gpt-5',
    'gpt-5-pro'
  ]

  const model = useCookie<string>('model', { default: () => 'gpt-5-nano' })

  return {
    models,
    model
  }
}
