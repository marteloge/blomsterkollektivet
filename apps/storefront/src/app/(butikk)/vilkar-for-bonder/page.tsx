import JussSide, { jussMetadata } from "@modules/bk/juss/juss-side"

export const generateMetadata = () => jussMetadata("bonder")

export default function Side() {
  return <JussSide side="bonder" />
}
