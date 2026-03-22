/// <reference types="vite/client" />

/** JSON imports are unknown so we assert at the boundary (avoids implicit `any`). */
declare module "*.json" {
  const value: unknown;
  export default value;
}
