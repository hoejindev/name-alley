import { entityLink } from "@/lib/links.ts";
import { signText } from "@/lib/text.ts";
import type { Shop } from "@/lib/words.ts";

/** 근거가 되는 가게 이름. 누르면 GenRank.com의 그 이름 페이지가 열린다. */
export function ShopNames({ shops, word, limit = 6 }: { shops: Shop[]; word: string; limit?: number }) {
  return (
    <ul className="boards">
      {shops.slice(0, limit).map(([name, slug]) => {
        const text = signText(name);
        const at = text.toLowerCase().indexOf(word.toLowerCase());
        return (
          <li key={slug}>
            <a href={entityLink(slug)} title={name}>
              {at < 0 ? (
                text
              ) : (
                <>
                  {text.slice(0, at)}
                  <b>{text.slice(at, at + word.length)}</b>
                  {text.slice(at + word.length)}
                </>
              )}
            </a>
          </li>
        );
      })}
      {shops.length > limit && <li>외 {shops.length - limit}곳</li>}
    </ul>
  );
}
