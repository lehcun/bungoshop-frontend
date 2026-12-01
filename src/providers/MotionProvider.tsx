'use client';

import { MotionConfig } from 'motion/react';
import * as React from 'react';

export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
