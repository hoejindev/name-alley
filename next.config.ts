import type { NextConfig } from "next";

const config: NextConfig = {
  // 그림을 만들 때 읽는 글꼴 파일을 서버 배포에 포함한다.
  outputFileTracingIncludes: {
    "/api/picture": ["./node_modules/@fontsource/{black-han-sans,do-hyeon,jua,song-myung}/files/*-{korean,latin}-400-normal.woff"],
  },
};

export default config;
