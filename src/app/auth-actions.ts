'use server';

import { signIn, signOut } from '@/auth';

function safeCallbackUrl(value: string | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/calendar';
  return value;
}

export async function signInWithGoogle(callbackUrl: string) {
  await signIn('google', { redirectTo: safeCallbackUrl(callbackUrl) });
}

export async function signOutToHome() {
  await signOut({ redirectTo: '/' });
}
