"use client";

import Link from "next/link";

export default function LangSwitch() {
  return (
    <ul className="flex gap-2">
      <Link href="/en-CA">EN</Link>
      <Link href="/zh-CN">中文</Link>
    </ul>
  );
}
