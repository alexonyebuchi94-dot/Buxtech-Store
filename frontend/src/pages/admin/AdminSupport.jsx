import { useEffect, useRef, useState } from 'react'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Loading, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

function Messages() {
  const { toast } = useAdmin()
  const { data, setData, loading, error } = useLoad('/api/admin/messages')
  const [filter, setFilter] = useState('open')
  const list = (data || []).filter((m) => filter === 'all' || m.status === filter)
  async function mark(m, status) { try { const u = await api(`/api/admin/messages/${m.id}`, { method: 'PUT', body: { status } }); setData((d) => d.map((x) => (x.id === m.id ? u : x))); toast(status === 'resolved' ? 'Marked as resolved' : 'Reopened') } catch (e) { toast(e.message, 'err') } }
  return (
    <>
      <div className="mb-4"><select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter messages" className={`${inputCls} !w-44`}><option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All</option></select></div>
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>No {filter === 'all' ? '' : filter} messages.</Empty> : (
          <div className="space-y-3">{list.map((m) => (
            <Card key={m.id}>
              <div className="flex flex-wrap justify-between gap-2"><div><span className="text-ink font-medium">{m.name}</span> <span className="text-muted text-xs">· {m.email}</span><div className="text-xs text-cyan mt-0.5">{m.topic}{m.orderId && ` · Order ${m.orderId}`}</div></div><div className="text-right"><Badge tone={m.status === 'resolved' ? 'green' : 'amber'}>{m.status}</Badge><div className="text-xs text-muted mt-1">{new Date(m.createdAt).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div></div>
              <p className="text-sm text-muted mt-3 whitespace-pre-wrap">{m.message}</p>
              <div className="flex gap-2 mt-4 flex-wrap">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your BuxTech message')}`}><Btn variant="soft">Reply by email</Btn></a>
                {m.status === 'open' ? <Btn onClick={() => mark(m, 'resolved')}>Mark resolved</Btn> : <Btn onClick={() => mark(m, 'open')}>Reopen</Btn>}
              </div>
            </Card>))}</div>
        )}
      </Loading>
    </>
  )
}

function Chats() {
  const { toast } = useAdmin()
  const { data, setData, loading, error, reload } = useLoad('/api/admin/chats')
  const [openId, setOpenId] = useState(null)
  const [chat, setChat] = useState(null)
  const [text, setText] = useState('')
  const end = useRef(null)

  async function load(id) { try { setChat(await api(`/api/admin/chats/${id}`)) } catch (e) { toast(e.message, 'err') } }
  useEffect(() => { if (openId) load(openId) }, [openId]) // eslint-disable-line react-hooks/exhaustive-deps
  // live: refresh the open chat and the list every 5s
  useEffect(() => { const t = setInterval(() => { reload(); if (openId) load(openId) }, 5000); return () => clearInterval(t) }, [openId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [chat?.messages?.length])

  async function act(path, body, msg) { try { setChat(await api(`/api/admin/chats/${openId}/${path}`, { method: 'POST', body })); setText(''); if (msg) toast(msg); reload() } catch (e) { toast(e.message, 'err') } }
  const tone = (s) => (s === 'human' ? 'amber' : s === 'resolved' ? 'green' : 'cyan')

  return (
    <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
      <Loading loading={loading && !data} error={error}>
        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {(data || []).length === 0 && <Empty>No chats yet.</Empty>}
          {(data || []).map((c) => (
            <button key={c.id} onClick={() => setOpenId(c.id)} className={`w-full text-left bg-surface border rounded-lg p-3 transition-colors ${openId === c.id ? 'border-cyan' : 'border-border hover:border-muted'}`}>
              <div className="flex justify-between gap-2"><span className="text-ink text-sm">{c.name}{c.unread && <span className="ml-2 w-2 h-2 rounded-full bg-cyan inline-block" />}</span><Badge tone={tone(c.status)}>{c.status === 'ai' ? 'AI' : c.status}</Badge></div>
              <div className="text-xs text-muted truncate mt-1">{c.last?.text}</div>
              <div className="text-[11px] text-muted mt-1">{c.count} messages · {new Date(c.updatedAt || c.createdAt).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
            </button>))}
        </div>
      </Loading>
      <Card className="flex flex-col min-h-[24rem] !p-0">
        {!chat ? <div className="m-auto text-muted text-sm p-8">Select a conversation</div> : (
          <>
            <div className="px-4 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2">
              <div><span className="text-ink font-medium">{chat.name}</span> <Badge tone={tone(chat.status)}>{chat.status === 'ai' ? 'AI is handling' : chat.status}</Badge>{chat.takenBy && <span className="text-xs text-muted ml-2">taken by {chat.takenBy}</span>}</div>
              <div className="flex gap-2">{chat.status === 'ai' && <Btn variant="primary" onClick={() => act('takeover', {}, 'You took over from the AI')}>Take over from AI</Btn>}{chat.status !== 'resolved' && <Btn onClick={() => act('resolve', {}, 'Chat resolved')}>Mark resolved</Btn>}</div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[50vh]">
              {chat.messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.from === 'user' ? 'bg-base border border-border text-ink' : m.from === 'agent' ? 'bg-cyan text-base' : 'bg-violet/20 border border-violet/30 text-ink'}`}>
                    <div className="text-[10px] opacity-70 mb-0.5 uppercase">{m.from === 'user' ? 'Customer' : m.from === 'bot' ? 'BuxBot (AI)' : 'Agent'}</div>{m.text}
                  </div>
                </div>))}
              <div ref={end} />
            </div>
            {chat.status !== 'resolved' && (
              <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) act('reply', { text }) }} className="p-3 border-t border-border flex gap-2">
                <input className={inputCls} value={text} onChange={(e) => setText(e.target.value)} placeholder={chat.status === 'ai' ? 'Replying will take over from the AI…' : 'Type a reply to the customer…'} aria-label="Reply" />
                <Btn variant="primary" type="submit">Send</Btn>
              </form>
            )}
          </>
        )}
      </Card>
    </div>
  )
}

export default function AdminSupport() {
  const [tab, setTab] = useState('chats')
  return (
    <>
      <PageHeader title="CUSTOMER SERVICE" sub="Follow-up form messages and live chats" />
      <div className="flex gap-1 border-b border-border mb-5">{[['chats', 'AI & live chats'], ['messages', 'Follow-up messages']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`px-4 py-2.5 text-sm ${tab === k ? 'text-cyan border-b-2 border-cyan' : 'text-muted hover:text-ink'}`}>{l}</button>)}</div>
      {tab === 'chats' ? <Chats /> : <Messages />}
    </>
  )
}
