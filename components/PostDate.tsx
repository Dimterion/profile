"use client";

import { useLocale } from "next-intl";

type PostDateProps = {
  publishedAt: string;
};

export function PostDate({ publishedAt }: PostDateProps) {
  const date = new Date(publishedAt);
  const locale = useLocale();

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return (
    <time dateTime={date.toISOString()}>
      {new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date)}
    </time>
  );
}
