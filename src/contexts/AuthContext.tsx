import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth'
import { collectionGroup, onSnapshot, query, where } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import { tenantDoc } from '../firebase/paths'
import { createTenant, syncTenantLockState } from '../services/tenant'
import type { Tenant, TenantUser } from '../types'

interface AuthContextValue {
  currentUser: FirebaseUser | null
  tenantId: string | null
  tenant: Tenant | null
  profile: TenantUser | null
  loading: boolean
  needsOnboarding: boolean
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  completeOnboarding: (businessName: string, currency: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [profile, setProfile] = useState<TenantUser | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [lookupDone, setLookupDone] = useState(false)

  // Track auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      setAuthLoading(false)
      if (!user) {
        setTenantId(null)
        setTenant(null)
        setProfile(null)
        setLookupDone(true)
      } else {
        setLookupDone(false)
      }
    })
    return () => unsub()
  }, [])

  // Resolve which tenant this user belongs to (collection-group lookup across tenants/*/users)
  useEffect(() => {
    if (!currentUser) return
    const q = query(collectionGroup(db, 'users'), where('uid', '==', currentUser.uid))
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setTenantId(null)
          setProfile(null)
        } else {
          const docSnap = snap.docs[0]
          const parentTenantId = docSnap.ref.parent.parent?.id ?? null
          setTenantId(parentTenantId)
          setProfile({ id: docSnap.id, ...(docSnap.data() as Omit<TenantUser, 'id'>) })
        }
        setLookupDone(true)
      },
      () => setLookupDone(true),
    )
    return () => unsub()
  }, [currentUser])

  // Subscribe to the resolved tenant document, auto-evaluating trial/lock state
  useEffect(() => {
    if (!tenantId) {
      setTenant(null)
      return
    }
    const unsub = onSnapshot(tenantDoc(tenantId), (snap) => {
      if (!snap.exists()) {
        setTenant(null)
        return
      }
      const data = { id: snap.id, ...(snap.data() as Omit<Tenant, 'id'>) }
      setTenant(data)
      syncTenantLockState(data).catch(() => {})
    })
    return () => unsub()
  }, [tenantId])

  async function signUp(email: string, password: string, displayName: string) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (displayName) await updateProfile(cred.user, { displayName })
  }

  async function signIn(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password)
  }

  async function signInWithGoogle() {
    await signInWithPopup(auth, new GoogleAuthProvider())
  }

  async function logout() {
    await signOut(auth)
  }

  async function completeOnboarding(businessName: string, currency: string) {
    if (!currentUser) throw new Error('No hay sesión activa.')
    const newTenantId = await createTenant(
      currentUser.uid,
      businessName,
      currency,
      currentUser.email ?? '',
      currentUser.displayName ?? businessName,
    )
    setTenantId(newTenantId)
  }

  const loading = authLoading || (!!currentUser && !lookupDone)
  const needsOnboarding = !loading && !!currentUser && lookupDone && !tenantId

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        tenantId,
        tenant,
        profile,
        loading,
        needsOnboarding,
        signUp,
        signIn,
        signInWithGoogle,
        logout,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
