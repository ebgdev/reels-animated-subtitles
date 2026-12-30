import Vision;import CoreImage;import Foundation
let i=CIImage(contentsOf:URL(fileURLWithPath:CommandLine.arguments[1]))!
let r=VNGeneratePersonSegmentationRequest();r.qualityLevel = .accurate;r.outputPixelFormat=kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage:i).perform([r]);let b=r.results!.first!.pixelBuffer;var m=CIImage(cvPixelBuffer:b)
m=m.transformed(by:CGAffineTransform(scaleX:i.extent.width/m.extent.width,y:i.extent.height/m.extent.height))
let cs=CGColorSpace(name:CGColorSpace.linearGray)!
try CIContext(options:[.workingColorSpace:NSNull()]).writePNGRepresentation(of:m,to:URL(fileURLWithPath:CommandLine.arguments[2]),format:.L8,colorSpace:cs)
