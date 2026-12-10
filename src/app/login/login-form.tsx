'use client';

import { Button, Card, Chip } from '@heroui/react';
import { LogIn } from 'lucide-react';
import { signInWithGoogle } from '@/app/auth-actions';

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <Card.Header className="items-center text-center">
          <Chip size="sm" variant="soft" color="accent">
            관리자
          </Chip>
          <Card.Title className="text-2xl">MAP-DYOA</Card.Title>
          <Card.Description>
            지도동 일정 및 스트리머 관리를 위해 구글 계정으로 로그인이 필요합니다.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <form action={signInWithGoogle.bind(null, callbackUrl)}>
            <Button fullWidth type="submit">
              <LogIn className="size-4" />
              구글 계정으로 시작하기
            </Button>
          </form>
        </Card.Content>
      </Card>
    </div>
  );
}
