"use client";

import { useEffect, useState } from "react";
import { waitLabel } from "@/lib/text.ts";

export type Failure = { error: string; retryAfterSeconds: number | null };
export type Loaded<T> = { state: "loading"; slow: boolean } | { state: "ready"; value: T } | ({ state: "failed" } & Failure);

const SLOW_MS = 3000;

async function request<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal }).catch((cause) => {
    if (signal.aborted) throw cause;
    throw { error: "offline", retryAfterSeconds: null } satisfies Failure;
  });
  const body = await response.json().catch(() => null);
  if (response.ok && body) return body as T;
  throw { error: body?.error ?? "down", retryAfterSeconds: body?.retryAfterSeconds ?? null } satisfies Failure;
}

/** url이 null이면 부르지 않고 initial을 그대로 쓴다. */
export function useLoaded<T>(url: string | null, initial: T | null, attempt: number): Loaded<T> {
  const [result, setResult] = useState<{ url: string | null; attempt: number; loaded: Loaded<T> } | null>(null);
  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    const put = (loaded: Loaded<T>) => {
      if (!abort.signal.aborted) setResult({ url, attempt, loaded });
    };
    const slow = setTimeout(() => put({ state: "loading", slow: true }), SLOW_MS);
    request<T>(url, abort.signal)
      .then((value) => put({ state: "ready", value }))
      .catch((failure: Failure) => put({ state: "failed", ...failure }))
      .finally(() => clearTimeout(slow));
    return () => {
      clearTimeout(slow);
      abort.abort();
    };
  }, [url, attempt]);
  if (initial) return { state: "ready", value: initial };
  return result && result.url === url && result.attempt === attempt ? result.loaded : { state: "loading", slow: false };
}

export function failureText({ error, retryAfterSeconds }: Failure): string {
  const when = retryAfterSeconds ? `${waitLabel(retryAfterSeconds)} 뒤에` : "잠시 뒤에";
  if (error === "quota") return `새 이름을 찾아볼 수 있는 횟수를 다 썼어요. ${when} 다시 열려요. 아래의 다른 골목은 지금도 걸을 수 있어요.`;
  if (error === "busy") return `지금 골목을 찾는 사람이 많아요. ${when} 다시 눌러 주세요.`;
  if (error === "too_fast") return `너무 빠르게 찾고 있어요. ${when} 다시 눌러 주세요.`;
  if (error === "offline") return "인터넷 연결을 확인하고 다시 눌러 주세요.";
  if (error === "missing") return "이 이름의 기록을 찾지 못했어요.";
  return `지금은 자료를 받아 오지 못했어요. ${when} 다시 눌러 주세요.`;
}
