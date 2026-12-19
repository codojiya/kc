'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-16 text-center">
      <BrandWordmark tone="dark" size="md" />
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        404 · Page not found
      </p>
      <h1 className="mt-3 font-display text-5xl sm:text-6xl text-ink leading-tight">
        Let&apos;s get you back on track.
      </h1>
      <p className="mt-3 max-w-md text-base text-muted">
        That GoldenHour route doesn&apos;t exist in this prototype. Return to the landing page or
        jump straight into the guest dispatch workspace.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" variant="secondary">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </Button>
        <Button asChild size="lg">
          <Link href="/demo/dispatch">
            Open live demo
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
