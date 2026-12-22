import "server-only"
import QRCode from "qrcode"

// QR-koden til bondens side, som SVG i en data-adresse: den vises på siden og kan lastes ned som fil
// (til bordet på markedet). Lages på serveren, så nettleseren ikke trenger biblioteket.
export const qrkode = async (adresse: string) => {
  const svg = await QRCode.toString(adresse, { type: "svg", margin: 1, errorCorrectionLevel: "M" })
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
