import { markRaw } from 'vue'
import { toast } from 'vue-sonner'
import AppToast, { type AppToastType } from '~/components/AppToast.vue'

const AppToastComponent = markRaw(AppToast)

function show(type: AppToastType, message: string, title?: string) {
  return toast.custom(AppToastComponent, { componentProps: { type, message, title } })
}

export const notify = {
  success: (message: string, title?: string) => show('success', message, title),
  error: (message: string, title?: string) => show('error', message, title),
}
