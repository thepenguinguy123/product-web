import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { checkAuth } from '../auth'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth().then(ok => {
      if (!ok) navigate('/admin/login', { replace: true })
      else setChecked(true)
    })
  }, [navigate])

  if (!checked) return null
  return <>{children}</>
}
