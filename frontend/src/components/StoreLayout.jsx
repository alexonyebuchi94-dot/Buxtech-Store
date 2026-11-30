import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadCatalog } from '../lib/catalog.js'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import LiveActivityToast from './LiveActivityToast.jsx'
import AnnouncementBar from './AnnouncementBar.jsx'
import CompareBar from './CompareBar.jsx'
import AbandonedCartReminder from './AbandonedCartReminder.jsx'
import Loader from './Loader.jsx'
import ChatLauncher from './ChatLauncher.jsx'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function StoreLayout() {
  const [ver, setVer] = useState(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // Show the page after the catalog loads — or after 3.5s with the built-in one if the server is waking up
    const t = setTimeout(() => setReady(true), 3500)
    loadCatalog().then((ok) => { if (ok) setVer((v) => v + 1) }).finally(() => { clearTimeout(t); setReady(true) })
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="min-h-screen flex flex-col bg-base">
      <Loader />
      <ScrollManager />
      {!ready ? <div className="flex-1 min-h-screen" /> : <Inner key={ver} />}
    </div>
  )
}

function Inner() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
      <LiveActivityToast />
      <CompareBar />
      <AbandonedCartReminder />
      <ChatLauncher />
    </>
  )
}
