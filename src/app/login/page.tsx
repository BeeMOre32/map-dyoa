import LoginForm from './login-form';

function safeCallbackUrl(value: string | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/calendar';
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  return <LoginForm callbackUrl={safeCallbackUrl(params.callbackUrl)} />;
}
