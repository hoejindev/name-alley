// 저장소 파일과 브라우저로 내려가는 파일에 API 키가 섞였는지 검사한다.
// 찾은 키는 출력하지 않고 파일 이름만 알린다.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const KEY_SHAPE = /grk_[A-Za-z0-9_-]{8,}/;
const secret = process.env.GENRANK_API_KEY;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const tracked = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter((path) => path && existsSync(path) && statSync(path).isFile());

// static: 브라우저용 코드, server/app: 미리 만든 HTML과 화면 데이터
const built = [".next/static", ".next/server/app"].flatMap((dir) => (existsSync(dir) ? walk(dir) : []));
if (process.argv.includes("--built") && built.length === 0) {
  console.error("빌드 결과가 없습니다. npm run build를 먼저 실행하세요.");
  process.exit(1);
}

const leaked = [...tracked, ...built].filter((path) => {
  const text = readFileSync(path, "latin1");
  return KEY_SHAPE.test(text) || (secret && text.includes(secret));
});

if (leaked.length > 0) {
  console.error("API 키로 보이는 값이 있습니다:\n" + leaked.join("\n"));
  process.exit(1);
}
console.log(`키 없음: 저장소 ${tracked.length}개, 빌드 결과 ${built.length}개 확인`);
