import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { profileApi } from '../api/profiles';
import type { Language, Profile, Theme } from '../types/domain';

export interface DemoAccount { id: string; name: string; email: string }
export interface RegistrationInput { name: string; email: string; university: string; major: string; year: string; password: string; language: Language; theme: Theme }
interface CredentialRecord { id: string; profileId: string; salt: string; passwordHash: string }
interface DemoAuthValue { account: DemoAccount | null; login: (email: string, password: string) => Promise<void>; signup: (input: RegistrationInput) => Promise<void>; changePassword: (current: string, next: string) => Promise<void>; loginDemo: () => void; logout: () => void }

const sessionKey = 'campus-flow-demo-session';
export const demoAccount = { id: 'profile-student', name: 'Kazem Mohamed', email: 'kazem@gmail.com', password: 'kazem@2026' };

function initialAccount(): DemoAccount | null {
  try {
    const saved = JSON.parse(localStorage.getItem(sessionKey) || 'null');
    if (saved && typeof saved.id === 'string' && typeof saved.email === 'string' && typeof saved.name === 'string') return saved;
  } catch { /* Ignore old or invalid sessions. */ }
  return null;
}

function encode(bytes: Uint8Array): string { return btoa(String.fromCharCode(...bytes)); }
async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 120_000, hash: 'SHA-256' }, key, 256);
  return encode(new Uint8Array(bits));
}

const DemoAuthContext = createContext<DemoAuthValue | null>(null);
export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<DemoAccount | null>(initialAccount);
  function establish(profile: Pick<Profile, 'id' | 'name' | 'email'>) {
    const next = { id: profile.id, name: profile.name, email: profile.email };
    localStorage.setItem(sessionKey, JSON.stringify(next));
    setAccount(next);
  }
  function loginDemo() { establish(demoAccount); }
  function logout() { localStorage.removeItem(sessionKey); setAccount(null); }

  async function login(emailInput: string, password: string) {
    const email = emailInput.trim().toLowerCase();
    const found = (await profileApi.list()).find(item => item.email.toLowerCase() === email);
    if (!found) throw new Error('credentials');
    const records = (await api.get<CredentialRecord[]>('/authRecords', { params: { profileId: found.id } })).data;
    const record = records[0];
    if (!record && found.id === demoAccount.id && password === demoAccount.password) { establish(found); return; }
    if (!record) throw new Error('credentials');
    const salt = Uint8Array.from(atob(record.salt), character => character.charCodeAt(0));
    if (await hashPassword(password, salt) !== record.passwordHash) throw new Error('credentials');
    establish(found);
  }

  async function signup(input: RegistrationInput) {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if ((await profileApi.list()).some(item => item.email.toLowerCase() === email)) throw new Error('exists');
    const id = `profile-${crypto.randomUUID()}`;
    const profile: Profile = { id, name, email, university: input.university.trim(), major: input.major.trim(), year: input.year, bio: '', avatarDataUrl: null, coverDataUrl: null, language: input.language, theme: input.theme, updatedAt: new Date().toISOString() };
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await hashPassword(input.password, salt);
    await profileApi.create(profile);
    try { await api.post('/authRecords', { id: `credential-${id}`, profileId: id, salt: encode(salt), passwordHash }); }
    catch (cause) { await profileApi.remove(id).catch(() => {}); throw cause; }
    establish(profile);
  }

  async function changePassword(current: string, next: string) {
    if (!account) throw new Error('credentials');
    const records = (await api.get<CredentialRecord[]>('/authRecords', { params: { profileId: account.id } })).data;
    const record = records[0];
    if (record) {
      const salt = Uint8Array.from(atob(record.salt), character => character.charCodeAt(0));
      if (await hashPassword(current, salt) !== record.passwordHash) throw new Error('credentials');
    } else if (account.id !== demoAccount.id || current !== demoAccount.password) throw new Error('credentials');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const data = { profileId: account.id, salt: encode(salt), passwordHash: await hashPassword(next, salt) };
    if (record) await api.patch(`/authRecords/${record.id}`, data);
    else await api.post('/authRecords', { id: `credential-${account.id}`, ...data });
  }

  const value = useMemo(() => ({ account, login, signup, changePassword, loginDemo, logout }), [account]);
  return <DemoAuthContext.Provider value={value}>{children}</DemoAuthContext.Provider>;
}
export function useDemoAuth() {
  const value = useContext(DemoAuthContext);
  if (!value) throw new Error('DemoAuthProvider is missing');
  return value;
}
