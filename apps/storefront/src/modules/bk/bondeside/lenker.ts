// Lenker bonden har skrevet inn selv (påmelding, Facebook, nettside), brukes bare når de er vanlige nettadresser.
// En adresse som «javascript:» skal aldri bli en lenke på siden.
export const trygg = (adresse: string | null | undefined) => {
  if (!adresse) {
    return null
  }
  try {
    const url = new URL(adresse)
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null
  } catch {
    return null
  }
}

// Fokus i prosent ([x, y]) som object-position.
export const fokus = (punkt: [number, number] | null | undefined) => (punkt ? `${punkt[0]}% ${punkt[1]}%` : undefined)
