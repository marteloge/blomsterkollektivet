// Frilegger motivet i et bilde (fjerner bakgrunnen) og lagrer som PNG med gjennomsiktig bakgrunn.
// Bruker Vision i macOS 14+, samme funksjon som «løft motiv» i Bilder-appen. Ingen installasjon.
//
// Bygg én gang:   swiftc -O tools/frilegg.swift -o tools/frilegg
// Bruk:           tools/frilegg inn.jpg ut.png [maks sidelengde i px, standard 1000]
// Til nett:       cwebp -q 84 -alpha_q 95 ut.png -o ut.webp

import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else {
  fputs("bruk: frilegg inn.jpg ut.png [maks sidelengde]\n", stderr)
  exit(2)
}
let maxSide = args.count > 3 ? CGFloat(Double(args[3]) ?? 1000) : 1000

guard let input = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else {
  fputs("kan ikke lese \(args[1])\n", stderr)
  exit(1)
}

let handler = VNImageRequestHandler(ciImage: input)
let request = VNGenerateForegroundInstanceMaskRequest()
do {
  try handler.perform([request])
  guard let result = request.results?.first else {
    fputs("fant ikke noe motiv i \(args[1])\n", stderr)
    exit(3)
  }
  let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
  var output = CIImage(cvPixelBuffer: buffer)
  let scale = min(1, maxSide / max(output.extent.width, output.extent.height))
  output = output.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
  try CIContext().writePNGRepresentation(of: output, to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  print("\(args[2]): \(Int(output.extent.width))x\(Int(output.extent.height))")
} catch {
  fputs("feilet: \(error)\n", stderr)
  exit(1)
}
