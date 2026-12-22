import JussSide, { jussMetadata } from "@modules/bk/juss/juss-side"

export const generateMetadata = () => jussMetadata("personvern")

export default function Side() {
  return <JussSide side="personvern" />
}
