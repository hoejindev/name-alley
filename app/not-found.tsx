import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <header>
        <p className="logo">이름 골목</p>
        <h1>여기에는 골목이 없어요.</h1>
        <p>이름은 한글, 영문, 숫자로 2자에서 10자까지 쓸 수 있어요.</p>
        <p className="note">
          <Link href="/">첫 골목으로 가기</Link>
        </p>
      </header>
    </main>
  );
}
