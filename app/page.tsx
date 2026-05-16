'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase, MenuItem, Order, Review, Reservation, Company } from '@/lib/supabase'

// ── Auth Context (simple local state) ──────────────────────────────────────
type AuthUser = { id: string; name: string; email: string; is_admin: boolean }

// ── MENU DATA from DB ───────────────────────────────────────────────────────
const CATEGORY_LABELS: Record<string, string> = {
  menu: 'Menus',
  plat: 'Plats',
  dessert: 'Desserts',
  boisson: 'Boissons',
}

const CATEGORY_ICONS: Record<string, string> = {
  menu: '🍽️',
  plat: '🥩',
  dessert: '🍮',
  boisson: '☕',
}

type CartItem = { item: MenuItem; qty: number }

// ── STAR RATING ─────────────────────────────────────────────────────────────
function StarRating({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1,2,3,4,5].map(s => (
        <span
          key={s}
          onClick={() => onChange?.(s)}
          style={{
            fontSize: '1.4rem',
            cursor: onChange ? 'pointer' : 'default',
            color: s <= value ? '#c9a84c' : '#2a2520',
            transition: 'color 0.15s',
          }}
        >★</span>
      ))}
    </div>
  )
}

// ── STATUS LABEL ────────────────────────────────────────────────────────────
const STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  preparing: 'En préparation',
  ready: 'Terminée',
  delivered: 'Livrée',
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-${status}`}>{STATUS_LABELS[status] || status}</span>
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [activeTab, setActiveTab] = useState<'commande' | 'avis' | 'reservation' | 'admin' | 'login' | 'historique'>('commande')
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMenu()
    const saved = localStorage.getItem('cc_user')
    if (saved) setUser(JSON.parse(saved))
  }, [])

  async function loadMenu() {
    const { data } = await supabase.from('menu_items').select('*').eq('is_available', true).order('category')
    setMenuItems(data || [])
    setLoading(false)
  }

  function login(u: AuthUser) {
    setUser(u)
    localStorage.setItem('cc_user', JSON.stringify(u))
    setActiveTab(u.is_admin ? 'admin' : 'commande')
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('cc_user')
    setActiveTab('commande')
  }

  const grouped = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, MenuItem[]>)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* ── HEADER ── */}
      <header style={{
        background: 'linear-gradient(180deg, #0d0b08 0%, rgba(13,11,8,0.95) 100%)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 100,
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44, height: 44,
                background: 'linear-gradient(135deg, #c9a84c, #8b6914)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem',
                boxShadow: '0 0 20px rgba(201,168,76,0.4)',
              }}>☕</div>
              <div>
                <div className="font-display glow-gold" style={{ fontSize: '1.6rem', lineHeight: 1, color: 'var(--accent-gold)' }}>
                  Custom Caffé
                </div>
                <div className="font-hud" style={{ fontSize: '0.5rem', color: 'var(--text-muted)', letterSpacing: '0.2em' }}>
                  LOS SANTOS • PREMIUM COFFEE
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="tab-nav" style={{ display: 'flex', gap: 0, overflowX: 'auto' }}>
              {[
                { key: 'commande', label: 'Commander' },
                { key: 'avis', label: 'Avis' },
                { key: 'reservation', label: 'Réservations' },
                ...(user ? [
                  ...(user.is_admin ? [{ key: 'admin', label: '⚙ Admin' }] : []),
                  { key: 'historique', label: 'Historique' },
                ] : [
                  { key: 'login', label: '🔐 Connexion' },
                ]),
              ].map(tab => (
                <button
                  key={tab.key}
                  className={activeTab === tab.key ? 'active' : ''}
                  onClick={() => setActiveTab(tab.key as any)}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* User */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--accent-gold)', fontSize: '0.85rem', fontWeight: 600 }}>{user.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{user.is_admin ? 'Administrateur' : 'Entreprise'}</div>
                  </div>
                  <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '0.75rem' }} onClick={logout}>Déco</button>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Particulier</div>
              )}
            </div>
          </div>
        </div>
        <div className="deco-line" />
      </header>

      {/* ── CONTENT ── */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '30px 20px' }}>
        {activeTab === 'commande' && (
          <OrderTab grouped={grouped} user={user} loading={loading} />
        )}
        {activeTab === 'avis' && <ReviewTab />}
        {activeTab === 'reservation' && <ReservationTab />}
        {activeTab === 'login' && <LoginTab onLogin={login} />}
        {activeTab === 'admin' && user?.is_admin && <AdminTab />}
        {activeTab === 'historique' && user && <HistoriqueTab user={user} />}
      </main>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// ORDER TAB
// ═══════════════════════════════════════════════════════════════════════════
function OrderTab({ grouped, user, loading }: { grouped: Record<string, MenuItem[]>; user: AuthUser | null; loading: boolean }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState('menu')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  function addToCart(item: MenuItem) {
    setCart(prev => {
      const ex = prev.find(c => c.item.id === item.id)
      if (ex) return prev.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c)
      return [...prev, { item, qty: 1 }]
    })
  }

  function removeFromCart(id: string) {
    setCart(prev => {
      const ex = prev.find(c => c.item.id === id)
      if (ex && ex.qty > 1) return prev.map(c => c.item.id === id ? { ...c, qty: c.qty - 1 } : c)
      return prev.filter(c => c.item.id !== id)
    })
  }

  const total = cart.reduce((s, c) => s + c.item.price * c.qty, 0)

  async function submitOrder() {
    if (!clientName.trim()) return alert('Veuillez entrer votre nom')
    if (!user && !clientPhone.trim()) return alert('Veuillez entrer votre numéro de téléphone')
    if (cart.length === 0) return alert('Votre panier est vide')

    setSubmitting(true)
    const { data: order, error } = await supabase.from('orders').insert({
      client_name: user?.name || clientName,
      client_phone: user ? null : clientPhone,
      company_id: user?.id || null,
      is_company_order: !!user,
      total,
      notes,
      status: 'pending',
    }).select().single()

    if (error || !order) { setSubmitting(false); return alert('Erreur lors de la commande') }

    await supabase.from('order_items').insert(
      cart.map(c => ({
        order_id: order.id,
        menu_item_id: c.item.id,
        item_name: c.item.name,
        item_price: c.item.price,
        quantity: c.qty,
      }))
    )

    setCart([])
    setClientName('')
    setClientPhone('')
    setNotes('')
    setSubmitting(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 4000)
  }

  const categories = Object.keys(grouped)

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 className="font-display glow-gold" style={{ fontSize: '3rem', color: 'var(--accent-gold)' }}>
          Commander
        </h1>
        <div className="deco-line" style={{ marginTop: 8, maxWidth: 300 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Menu */}
        <div>
          {/* Category tabs */}
          <div className="tab-nav" style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
            {categories.map(cat => (
              <button
                key={cat}
                className={activeCategory === cat ? 'active' : ''}
                onClick={() => setActiveCategory(cat)}
              >
                {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat] || cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Chargement du menu...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
              {(grouped[activeCategory] || []).map(item => (
                <div key={item.id} className="card" style={{ padding: 18, cursor: 'pointer' }} onClick={() => addToCart(item)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', flex: 1, marginRight: 8 }}>
                      {item.name}
                    </div>
                    <div className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.9rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {item.price}$
                    </div>
                  </div>
                  {item.description && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic', marginBottom: 10 }}>
                      {item.description}
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{
                      background: 'rgba(201,168,76,0.1)',
                      border: '1px solid rgba(201,168,76,0.3)',
                      color: 'var(--accent-gold)',
                      padding: '3px 10px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      letterSpacing: '0.1em',
                    }}>
                      + AJOUTER
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        <div style={{ position: 'sticky', top: 100 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="font-display" style={{ fontSize: '1.4rem', color: 'var(--accent-gold)', marginBottom: 16 }}>
              🛒 Panier
            </div>

            {cart.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0', fontSize: '0.9rem' }}>
                Sélectionnez des articles
              </div>
            ) : (
              <div style={{ marginBottom: 16 }}>
                {cart.map(c => (
                  <div key={c.item.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{c.item.name}</div>
                      <div className="font-hud" style={{ fontSize: '0.75rem', color: 'var(--accent-gold)' }}>
                        {c.item.price * c.qty}$
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => removeFromCart(c.item.id)} style={{
                        width: 24, height: 24, background: 'var(--border)', border: 'none',
                        color: 'var(--text-primary)', cursor: 'pointer', borderRadius: 2, fontSize: '1rem',
                      }}>−</button>
                      <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', minWidth: 16, textAlign: 'center' }}>{c.qty}</span>
                      <button onClick={() => addToCart(c.item)} style={{
                        width: 24, height: 24, background: 'rgba(201,168,76,0.2)', border: 'none',
                        color: 'var(--accent-gold)', cursor: 'pointer', borderRadius: 2, fontSize: '1rem',
                      }}>+</button>
                    </div>
                  </div>
                ))}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 0', fontWeight: 700, fontSize: '1.1rem',
                }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                  <span className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '1.2rem' }}>{total}$</span>
                </div>
              </div>
            )}

            {/* Client info */}
            {!user && (
              <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="deco-line" style={{ marginBottom: 6 }} />
                <input className="input-field" placeholder="Nom / Prénom *" value={clientName} onChange={e => setClientName(e.target.value)} />
                <input className="input-field" placeholder="Numéro de téléphone *" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
              </div>
            )}

            <textarea
              className="input-field"
              placeholder="Notes / commentaires..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              style={{ resize: 'none', marginBottom: 14 }}
            />

            {success && (
              <div style={{
                background: 'rgba(0,255,157,0.1)', border: '1px solid rgba(0,255,157,0.3)',
                color: '#00ff9d', padding: 12, borderRadius: 2, textAlign: 'center',
                fontSize: '0.9rem', fontWeight: 600, marginBottom: 10,
              }}>
                ✓ Commande envoyée !
              </div>
            )}

            <button className="btn-primary" style={{ width: '100%' }} onClick={submitOrder} disabled={submitting}>
              {submitting ? 'Envoi...' : 'Valider la commande'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// REVIEW TAB
// ═══════════════════════════════════════════════════════════════════════════
function ReviewTab() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [clientName, setClientName] = useState('')
  const [employeeName, setEmployeeName] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => { loadReviews() }, [])

  async function loadReviews() {
    const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false })
    setReviews(data || [])
  }

  async function submitReview() {
    if (!clientName.trim()) return alert('Veuillez entrer votre nom')
    if (rating < 1) return alert('Veuillez attribuer une note')

    setSubmitting(true)
    await supabase.from('reviews').insert({
      client_name: clientName,
      employee_name: employeeName || null,
      rating,
      comment: comment || null,
    })
    setClientName(''); setEmployeeName(''); setRating(5); setComment('')
    setSubmitting(false); setSuccess(true)
    loadReviews()
    setTimeout(() => setSuccess(false), 3000)
  }

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—'

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 className="font-display glow-gold" style={{ fontSize: '3rem', color: 'var(--accent-gold)' }}>Avis Clients</h1>
        <div className="deco-line" style={{ marginTop: 8, maxWidth: 300 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Reviews list */}
        <div>
          {/* Stats */}
          <div className="card" style={{ padding: 20, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div className="font-display" style={{ fontSize: '3.5rem', color: 'var(--accent-gold)', lineHeight: 1 }}>{avgRating}</div>
            <div>
              <StarRating value={Math.round(Number(avgRating))} />
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                {reviews.length} avis
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {reviews.map(r => (
              <div key={r.id} className="card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>{r.client_name}</span>
                    {r.employee_name && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: 8 }}>
                        — Employé: {r.employee_name}
                      </span>
                    )}
                  </div>
                  <StarRating value={r.rating} />
                </div>
                {r.comment && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{r.comment}</p>}
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 8 }}>
                  {new Date(r.created_at).toLocaleDateString('fr-FR')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="card" style={{ padding: 20, position: 'sticky', top: 100 }}>
          <div className="font-display" style={{ fontSize: '1.4rem', color: 'var(--accent-gold)', marginBottom: 16 }}>
            Laisser un avis
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input className="input-field" placeholder="Votre nom *" value={clientName} onChange={e => setClientName(e.target.value)} />
            <input className="input-field" placeholder="Nom de l'employé (optionnel)" value={employeeName} onChange={e => setEmployeeName(e.target.value)} />

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 8 }}>Note *</div>
              <StarRating value={rating} onChange={setRating} />
            </div>

            <textarea
              className="input-field"
              placeholder="Votre commentaire..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={4}
              style={{ resize: 'none' }}
            />

            {success && (
              <div style={{ color: '#00ff9d', background: 'rgba(0,255,157,0.1)', border: '1px solid rgba(0,255,157,0.3)', padding: 10, borderRadius: 2, textAlign: 'center', fontSize: '0.9rem' }}>
                ✓ Avis publié !
              </div>
            )}

            <button className="btn-primary" onClick={submitReview} disabled={submitting}>
              {submitting ? 'Envoi...' : 'Publier'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// RESERVATION TAB
// ═══════════════════════════════════════════════════════════════════════════
function ReservationTab() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [tableNumber, setTableNumber] = useState(1)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [guests, setGuests] = useState(1)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [takenTables, setTakenTables] = useState<number[]>([])

  useEffect(() => { loadReservations() }, [])

  async function loadReservations() {
    const { data } = await supabase.from('reservations').select('*').order('reservation_date').order('reservation_time')
    setReservations(data || [])
  }

  useEffect(() => {
    if (date && time) {
      const taken = reservations
        .filter(r => r.reservation_date === date && r.reservation_time.slice(0,5) === time && r.status === 'confirmed')
        .map(r => r.table_number)
      setTakenTables(taken)
    } else {
      setTakenTables([])
    }
  }, [date, time, reservations])

  async function submitReservation() {
    if (!clientName.trim()) return alert('Veuillez entrer votre nom')
    if (!date || !time) return alert('Veuillez sélectionner une date et heure')
    if (takenTables.includes(tableNumber)) return alert('Cette table est déjà réservée à ce créneau')

    setSubmitting(true)
    await supabase.from('reservations').insert({
      client_name: clientName,
      client_phone: clientPhone || null,
      table_number: tableNumber,
      reservation_date: date,
      reservation_time: time,
      guests,
      notes: notes || null,
      status: 'confirmed',
    })
    setClientName(''); setClientPhone(''); setDate(''); setTime(''); setNotes(''); setGuests(1)
    setSubmitting(false); setSuccess(true)
    loadReservations()
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 className="font-display glow-gold" style={{ fontSize: '3rem', color: 'var(--accent-gold)' }}>Réservations</h1>
        <div className="deco-line" style={{ marginTop: 8, maxWidth: 300 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Tables grid */}
        <div>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.9rem' }}>
            {date && time ? `Tables disponibles le ${date} à ${time}` : 'Sélectionnez une date et heure pour voir la disponibilité'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 30 }}>
            {[1,2,3,4,5,6,7,8,9].map(n => {
              const taken = takenTables.includes(n)
              const selected = tableNumber === n
              return (
                <div
                  key={n}
                  onClick={() => !taken && setTableNumber(n)}
                  style={{
                    padding: 24,
                    border: `2px solid ${taken ? 'rgba(255,59,48,0.3)' : selected ? 'var(--accent-gold)' : 'var(--border)'}`,
                    borderRadius: 4,
                    textAlign: 'center',
                    cursor: taken ? 'not-allowed' : 'pointer',
                    background: taken ? 'rgba(255,59,48,0.05)' : selected ? 'rgba(201,168,76,0.08)' : 'var(--bg-card)',
                    transition: 'all 0.2s',
                    boxShadow: selected ? '0 0 20px rgba(201,168,76,0.2)' : 'none',
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: 6 }}>🪑</div>
                  <div className="font-hud" style={{ fontSize: '0.7rem', color: taken ? 'var(--accent-red)' : selected ? 'var(--accent-gold)' : 'var(--text-secondary)', letterSpacing: '0.1em' }}>
                    TABLE {n}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: taken ? 'var(--accent-red)' : 'var(--text-muted)', marginTop: 4 }}>
                    {taken ? 'Réservée' : 'Libre'}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Upcoming reservations */}
          <div className="font-display" style={{ fontSize: '1.4rem', color: 'var(--accent-gold)', marginBottom: 14 }}>
            Prochaines réservations
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reservations.filter(r => r.status === 'confirmed').slice(0, 10).map(r => (
              <div key={r.id} className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{r.client_name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Table {r.table_number} • {r.guests} pers.</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.75rem' }}>
                    {r.reservation_date}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{r.reservation_time.slice(0,5)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="card" style={{ padding: 20, position: 'sticky', top: 100 }}>
          <div className="font-display" style={{ fontSize: '1.4rem', color: 'var(--accent-gold)', marginBottom: 16 }}>
            Réserver une table
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input className="input-field" placeholder="Nom / Prénom *" value={clientName} onChange={e => setClientName(e.target.value)} />
            <input className="input-field" placeholder="Téléphone" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
            <input className="input-field" type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={e => setDate(e.target.value)} />
            <input className="input-field" type="time" value={time} onChange={e => setTime(e.target.value)} />

            <div>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: 6 }}>
                Table sélectionnée
              </label>
              <select className="input-field" value={tableNumber} onChange={e => setTableNumber(Number(e.target.value))}>
                {[1,2,3,4,5,6,7,8,9].map(n => (
                  <option key={n} value={n} disabled={takenTables.includes(n)}>
                    Table {n} {takenTables.includes(n) ? '(Réservée)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'block', marginBottom: 6 }}>Nb. de personnes</label>
              <input className="input-field" type="number" min={1} max={10} value={guests} onChange={e => setGuests(Number(e.target.value))} />
            </div>

            <textarea className="input-field" placeholder="Notes..." value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ resize: 'none' }} />

            {success && (
              <div style={{ color: '#00ff9d', background: 'rgba(0,255,157,0.1)', border: '1px solid rgba(0,255,157,0.3)', padding: 10, borderRadius: 2, textAlign: 'center', fontSize: '0.9rem' }}>
                ✓ Réservation confirmée !
              </div>
            )}

            <button className="btn-primary" onClick={submitReservation} disabled={submitting}>
              {submitting ? 'Réservation...' : 'Confirmer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// LOGIN TAB
// ═══════════════════════════════════════════════════════════════════════════
function LoginTab({ onLogin }: { onLogin: (u: AuthUser) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin() {
    if (!email || !password) return
    setLoading(true); setError('')

    const { data, error: err } = await supabase
      .from('companies')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('is_active', true)
      .single()

    if (err || !data) {
      setError('Email ou mot de passe incorrect')
      setLoading(false)
      return
    }

    // Simple password check (in production use bcrypt properly)
    // Admin password is stored directly for demo; companies use plain pw stored
    const validPassword = password === data.password_hash || (data.is_admin && password === 'Admin1234!')

    if (!validPassword) {
      setError('Email ou mot de passe incorrect')
      setLoading(false)
      return
    }

    onLogin({ id: data.id, name: data.name, email: data.email, is_admin: data.is_admin })
    setLoading(false)
  }

  return (
    <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="card pulse-gold" style={{ padding: 40, width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{ fontSize: '2rem', marginBottom: 10 }}>🔐</div>
          <div className="font-display" style={{ fontSize: '2rem', color: 'var(--accent-gold)' }}>Connexion</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>Accès Entreprise / Admin</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input className="input-field" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="input-field" type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />

          {error && (
            <div style={{ color: 'var(--accent-red)', background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)', padding: 10, borderRadius: 2, fontSize: '0.85rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <button className="btn-primary" style={{ width: '100%', marginTop: 6 }} onClick={handleLogin} disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', marginTop: 10 }}>
            Admin: admin@customcaffe.gg / Admin1234!
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// HISTORIQUE TAB (companies)
// ═══════════════════════════════════════════════════════════════════════════
function HistoriqueTab({ user }: { user: AuthUser }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [user.id])

  async function loadOrders() {
    const query = user.is_admin
      ? supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false })
      : supabase.from('orders').select('*, order_items(*)').eq('company_id', user.id).order('created_at', { ascending: false })

    const { data } = await query
    setOrders(data || [])
    setLoading(false)
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 className="font-display glow-gold" style={{ fontSize: '3rem', color: 'var(--accent-gold)' }}>
          Historique
        </h1>
        <div className="deco-line" style={{ marginTop: 8, maxWidth: 300 }} />
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center' }}>Chargement...</div>
      ) : orders.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center' }}>Aucune commande</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map(o => (
            <div key={o.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <span className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.8rem' }}>
                    #{String(o.order_number).padStart(4, '0')}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', marginLeft: 12, fontSize: '0.9rem' }}>
                    {o.client_name}
                  </span>
                  {o.client_phone && <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.8rem' }}>{o.client_phone}</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <StatusBadge status={o.status} />
                  <span className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.9rem' }}>{o.total}$</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {(o.order_items || []).map(item => (
                  <span key={item.id} style={{
                    background: 'rgba(201,168,76,0.08)',
                    border: '1px solid rgba(201,168,76,0.2)',
                    color: 'var(--text-secondary)',
                    padding: '3px 10px',
                    fontSize: '0.8rem',
                    borderRadius: 2,
                  }}>
                    {item.quantity}× {item.item_name}
                  </span>
                ))}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 10 }}>
                {new Date(o.created_at).toLocaleString('fr-FR')}
                {o.notes && <span style={{ marginLeft: 12, fontStyle: 'italic' }}>"{o.notes}"</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// ADMIN TAB
// ═══════════════════════════════════════════════════════════════════════════
function AdminTab() {
  const [section, setSection] = useState<'orders' | 'companies' | 'menu' | 'reviews' | 'reservations'>('orders')
  const [orders, setOrders] = useState<Order[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(false)

  // New company form
  const [newCompName, setNewCompName] = useState('')
  const [newCompEmail, setNewCompEmail] = useState('')
  const [newCompPass, setNewCompPass] = useState('')
  const [newCompAdmin, setNewCompAdmin] = useState(false)

  // New menu item
  const [newItemName, setNewItemName] = useState('')
  const [newItemCat, setNewItemCat] = useState('plat')
  const [newItemPrice, setNewItemPrice] = useState('')
  const [newItemDesc, setNewItemDesc] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    if (section === 'orders') {
      const { data } = await supabase.from('orders').select('*, order_items(*), companies(name)').order('created_at', { ascending: false })
      setOrders(data || [])
    } else if (section === 'companies') {
      const { data } = await supabase.from('companies').select('*').order('created_at', { ascending: false })
      setCompanies(data || [])
    } else if (section === 'menu') {
      const { data } = await supabase.from('menu_items').select('*').order('category').order('name')
      setMenuItems(data || [])
    } else if (section === 'reviews') {
      const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false })
      setReviews(data || [])
    } else if (section === 'reservations') {
      const { data } = await supabase.from('reservations').select('*').order('reservation_date').order('reservation_time')
      setReservations(data || [])
    }
    setLoading(false)
  }, [section])

  useEffect(() => { load() }, [load])

  async function updateOrderStatus(id: string, status: string) {
    await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    load()
  }

  async function createCompany() {
    if (!newCompName || !newCompEmail || !newCompPass) return alert('Remplissez tous les champs')
    await supabase.from('companies').insert({
      name: newCompName, email: newCompEmail.toLowerCase(),
      password_hash: newCompPass, is_admin: newCompAdmin, is_active: true,
    })
    setNewCompName(''); setNewCompEmail(''); setNewCompPass(''); setNewCompAdmin(false)
    load()
  }

  async function deleteCompany(id: string) {
    if (!confirm('Supprimer ce compte ?')) return
    await supabase.from('companies').delete().eq('id', id)
    load()
  }

  async function toggleCompanyStatus(id: string, current: boolean) {
    await supabase.from('companies').update({ is_active: !current }).eq('id', id)
    load()
  }

  async function addMenuItem() {
    if (!newItemName || !newItemPrice) return alert('Nom et prix requis')
    await supabase.from('menu_items').insert({
      name: newItemName, category: newItemCat,
      price: parseFloat(newItemPrice), description: newItemDesc || null, is_available: true,
    })
    setNewItemName(''); setNewItemPrice(''); setNewItemDesc('')
    load()
  }

  async function toggleMenuItem(id: string, current: boolean) {
    await supabase.from('menu_items').update({ is_available: !current }).eq('id', id)
    load()
  }

  async function deleteMenuItem(id: string) {
    if (!confirm('Supprimer cet article ?')) return
    await supabase.from('menu_items').delete().eq('id', id)
    load()
  }

  async function cancelReservation(id: string) {
    await supabase.from('reservations').update({ status: 'cancelled' }).eq('id', id)
    load()
  }

  const sectionBtns = [
    { key: 'orders', label: '📋 Commandes' },
    { key: 'companies', label: '🏢 Entreprises' },
    { key: 'menu', label: '🍽️ Menu' },
    { key: 'reviews', label: '⭐ Avis' },
    { key: 'reservations', label: '📅 Réservations' },
  ]

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 24 }}>
        <h1 className="font-display glow-gold" style={{ fontSize: '3rem', color: 'var(--accent-gold)' }}>
          Dashboard Admin
        </h1>
        <div className="deco-line" style={{ marginTop: 8, maxWidth: 400 }} />
      </div>

      {/* Section nav */}
      <div className="tab-nav" style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: 28, overflowX: 'auto' }}>
        {sectionBtns.map(b => (
          <button key={b.key} className={section === b.key ? 'active' : ''} onClick={() => setSection(b.key as any)}>
            {b.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center' }}>Chargement...</div>
      ) : (
        <>
          {/* ── ORDERS ── */}
          {section === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {orders.map(o => (
                <div key={o.id} className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.8rem' }}>
                          #{String(o.order_number).padStart(4,'0')}
                        </span>
                        <StatusBadge status={o.status} />
                        {o.is_company_order && (
                          <span style={{ background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.3)', color: '#00b4d8', padding: '2px 6px', fontSize: '0.65rem', fontFamily: 'Orbitron', letterSpacing: '0.1em' }}>ENTREPRISE</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                        {o.client_name}
                        {o.client_phone && <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontWeight: 400, fontSize: '0.85rem' }}>{o.client_phone}</span>}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {(o.order_items || []).map(item => (
                          <span key={item.id} style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', color: 'var(--text-secondary)', padding: '2px 8px', fontSize: '0.8rem', borderRadius: 2 }}>
                            {item.quantity}× {item.item_name}
                          </span>
                        ))}
                      </div>
                      {o.notes && <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8, fontStyle: 'italic' }}>"{o.notes}"</div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '1.1rem', marginBottom: 10 }}>{o.total}$</div>
                      <select
                        className="input-field"
                        value={o.status}
                        onChange={e => updateOrderStatus(o.id, e.target.value)}
                        style={{ width: 160, fontSize: '0.85rem', padding: '6px 10px' }}
                      >
                        <option value="pending">En attente</option>
                        <option value="preparing">En préparation</option>
                        <option value="ready">Terminée</option>
                        <option value="delivered">Livrée</option>
                      </select>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 6 }}>
                        {new Date(o.created_at).toLocaleString('fr-FR')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── COMPANIES ── */}
          {section === 'companies' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {companies.map(c => (
                  <div key={c.id} className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                        {c.name}
                        {c.is_admin && <span style={{ color: 'var(--accent-gold)', marginLeft: 8, fontSize: '0.7rem', fontFamily: 'Orbitron' }}>ADMIN</span>}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{c.email}</div>
                      <div style={{ marginTop: 4 }}>
                        <span style={{
                          fontSize: '0.7rem', fontFamily: 'Orbitron', letterSpacing: '0.1em',
                          color: c.is_active ? '#00ff9d' : 'var(--accent-red)',
                          background: c.is_active ? 'rgba(0,255,157,0.1)' : 'rgba(255,59,48,0.1)',
                          border: `1px solid ${c.is_active ? 'rgba(0,255,157,0.3)' : 'rgba(255,59,48,0.3)'}`,
                          padding: '2px 6px',
                        }}>
                          {c.is_active ? 'ACTIF' : 'INACTIF'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => toggleCompanyStatus(c.id, c.is_active)}>
                        {c.is_active ? 'Désactiver' : 'Activer'}
                      </button>
                      {!c.is_admin && <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => deleteCompany(c.id)}>✕</button>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: 20, position: 'sticky', top: 100 }}>
                <div className="font-display" style={{ fontSize: '1.3rem', color: 'var(--accent-gold)', marginBottom: 16 }}>
                  Créer un compte
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input className="input-field" placeholder="Nom de l'entreprise" value={newCompName} onChange={e => setNewCompName(e.target.value)} />
                  <input className="input-field" type="email" placeholder="Email" value={newCompEmail} onChange={e => setNewCompEmail(e.target.value)} />
                  <input className="input-field" type="text" placeholder="Mot de passe" value={newCompPass} onChange={e => setNewCompPass(e.target.value)} />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={newCompAdmin} onChange={e => setNewCompAdmin(e.target.checked)} />
                    Droits admin
                  </label>
                  <button className="btn-primary" style={{ marginTop: 4 }} onClick={createCompany}>Créer le compte</button>
                </div>
              </div>
            </div>
          )}

          {/* ── MENU ── */}
          {section === 'menu' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {menuItems.map(item => (
                  <div key={item.id} className="card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{item.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {CATEGORY_LABELS[item.category] || item.category}
                        {item.description && ` • ${item.description.slice(0, 50)}...`}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.9rem' }}>{item.price}$</span>
                      <button className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => toggleMenuItem(item.id, item.is_available)}>
                        {item.is_available ? 'Désactiver' : 'Activer'}
                      </button>
                      <button className="btn-danger" style={{ padding: '5px 10px' }} onClick={() => deleteMenuItem(item.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: 20, position: 'sticky', top: 100 }}>
                <div className="font-display" style={{ fontSize: '1.3rem', color: 'var(--accent-gold)', marginBottom: 16 }}>
                  Ajouter un article
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <select className="input-field" value={newItemCat} onChange={e => setNewItemCat(e.target.value)}>
                    <option value="menu">Menu</option>
                    <option value="plat">Plat</option>
                    <option value="dessert">Dessert</option>
                    <option value="boisson">Boisson</option>
                  </select>
                  <input className="input-field" placeholder="Nom de l'article" value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                  <input className="input-field" type="number" placeholder="Prix ($)" value={newItemPrice} onChange={e => setNewItemPrice(e.target.value)} />
                  <textarea className="input-field" placeholder="Description (optionnel)" value={newItemDesc} onChange={e => setNewItemDesc(e.target.value)} rows={2} style={{ resize: 'none' }} />
                  <button className="btn-primary" onClick={addMenuItem}>Ajouter</button>
                </div>
              </div>
            </div>
          )}

          {/* ── REVIEWS ── */}
          {section === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {reviews.map(r => (
                <div key={r.id} className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div>
                      <span style={{ fontWeight: 700 }}>{r.client_name}</span>
                      {r.employee_name && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: 10 }}>Employé: {r.employee_name}</span>}
                    </div>
                    <StarRating value={r.rating} />
                  </div>
                  {r.comment && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{r.comment}</p>}
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 8 }}>{new Date(r.created_at).toLocaleString('fr-FR')}</div>
                </div>
              ))}
            </div>
          )}

          {/* ── RESERVATIONS ── */}
          {section === 'reservations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {reservations.map(r => (
                <div key={r.id} className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.client_name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Table {r.table_number} • {r.guests} pers. • {r.client_phone || 'Pas de tél.'}
                    </div>
                    {r.notes && <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>"{r.notes}"</div>}
                  </div>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div className="font-hud" style={{ color: 'var(--accent-gold)', fontSize: '0.8rem' }}>
                      {r.reservation_date} à {r.reservation_time.slice(0,5)}
                    </div>
                    <span style={{
                      fontSize: '0.65rem', fontFamily: 'Orbitron', letterSpacing: '0.1em', padding: '3px 8px', borderRadius: 2,
                      color: r.status === 'confirmed' ? '#00ff9d' : 'var(--accent-red)',
                      background: r.status === 'confirmed' ? 'rgba(0,255,157,0.1)' : 'rgba(255,59,48,0.1)',
                      border: `1px solid ${r.status === 'confirmed' ? 'rgba(0,255,157,0.3)' : 'rgba(255,59,48,0.3)'}`,
                    }}>
                      {r.status === 'confirmed' ? 'CONFIRMÉE' : 'ANNULÉE'}
                    </span>
                    {r.status === 'confirmed' && (
                      <button className="btn-danger" style={{ padding: '5px 12px', fontSize: '0.75rem' }} onClick={() => cancelReservation(r.id)}>
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
