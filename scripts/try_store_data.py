"""공공 상가 데이터를 GitHub Actions에서 받을 수 있는지 시험한다."""
import csv, io, re, subprocess, sys, zipfile

BASE = "https://www.data.go.kr"
PAGE = f"{BASE}/data/15083033/fileData.do"
NAMES = ["온유", "별빛", "산들", "달빛상회"]


def curl(url, out, *extra):
    r = subprocess.run(["curl", "-sSL", "-m", "400", "--retry", "2", "-A", "Mozilla/5.0", "-c", "ck", "-b", "ck", "-e", PAGE,
                        "-o", out, "-w", "%{http_code} %{content_type} %{size_download} %{time_total}s", *extra, url], capture_output=True, text=True)
    print(url[:150], "->", r.stdout, r.stderr[:200], flush=True)


curl(PAGE, "page.html")
html = open("page.html", encoding="utf8", errors="replace").read()
print("다운로드 단서:", sorted(set(re.findall(r"fn_fileDataDown\([^)]*\)|https?://[^\"' ]*[dD]ownload[^\"' ]*|/[\w/]*[dD]ownload[\w]*\.do[^\"' ]*", html)))[:12])
pk = re.search(r"uddi:[0-9a-zA-Z_-]+", html)
if not pk:
    sys.exit("파일 식별자를 찾지 못함")
ids = re.search(r"atchFileId=(FILE_\d+)(?:&amp;|&)fileDetailSn=(\d+)", html)
if not ids:
    curl(f"{BASE}/tcs/dss/selectFileDataDownload.do?publicDataPk=15083033&publicDataDetailPk={pk[0]}&fileDetailSn=1", "info.json")
    info = open("info.json", encoding="utf8", errors="replace").read()
    print("응답:", info[:500])
    a, n = re.search(r'"atchFileId"\s*:\s*"(\w+)"', info), re.search(r'"fileDetailSn"\s*:\s*"?(\d+)', info)
    if not a:
        sys.exit("첨부 파일 번호를 찾지 못함")
    file_id, sn = a[1], n[1] if n else "1"
else:
    file_id, sn = ids[1], ids[2]
curl(f"{BASE}/cmm/cmm/fileDownload.do?atchFileId={file_id}&fileDetailSn={sn}&insertDataPrcus=N", "store.zip")
if not zipfile.is_zipfile("store.zip"):
    sys.exit("압축 파일이 아님: " + repr(open("store.zip", "rb").read(200)))

total, start, inside = 0, dict.fromkeys(NAMES, 0), dict.fromkeys(NAMES, 0)
with zipfile.ZipFile("store.zip") as z:
    for i in z.infolist():
        if not i.filename.lower().endswith(".csv"):
            continue
        head = z.open(i).read(4000)
        enc = "utf-8-sig" if b"\xec\x83\x81\xed\x98\xb8" in head else "cp949"
        rows = csv.DictReader(io.TextIOWrapper(z.open(i), encoding=enc, errors="replace"))
        if total == 0:
            print("열:", rows.fieldnames)
        for row in rows:
            name = (row.get("상호명") or "").replace(" ", "")
            total += 1
            for n in NAMES:
                if n in name:
                    inside[n] += 1
                    start[n] += name.startswith(n)
print("전체 가게:", total)
print("앞부분이 같은 가게:", start)
print("이름에 들어간 가게:", inside)
