import SettingsPage from '@/components/settings/settingPageConponent'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

const SettingPage = async() => {
    const session=await auth.api.getSession({headers:await headers()})
    if(!session){
      redirect("/auth/login")
      return
    }
  return (
    <Suspense>
      <SettingsPage user={session?.user} />
    </Suspense>
    
  )
}

export default SettingPage