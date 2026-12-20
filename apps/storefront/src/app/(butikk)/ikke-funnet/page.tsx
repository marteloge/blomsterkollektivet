import { notFound } from "next/navigation"

// Hit sender middleware.ts alt som ikke er en av våre egne sider. Siden svarer alltid med 404.
export default function IkkeFunnet() {
  notFound()
}
