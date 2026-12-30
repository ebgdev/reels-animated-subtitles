import Vision
import CoreImage
import Foundation
let ctx = CIContext()
for a in CommandLine.arguments.dropFirst() {
  let u = URL(fileURLWithPath: a), im = CIImage(contentsOf: u)!, h = VNImageRequestHandler(ciImage: im), r = VNGenerateForegroundInstanceMaskRequest()
  try! h.perform([r]); guard let o = r.results?.first else { print("YOK", a); continue }
  let b = try! o.generateMaskedImage(ofInstances: o.allInstances, from: h, croppedToInstancesExtent: true)
  let out = CIImage(cvPixelBuffer: b), p = u.deletingPathExtension().path + "_kesik.png"
  try! ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: p), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!); print("ok", p, out.extent.size)
}
