import JussSide, { jussMetadata } from "@modules/bk/juss/juss-side"

export const generateMetadata = () => jussMetadata("vilkar")

export default function Side() {
  return <JussSide side="vilkar" />
}
