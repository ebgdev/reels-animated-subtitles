import Foundation
import Vision
import CoreImage
let a=CommandLine.arguments, inD=a[1], outD=a[2], n=Int(a[3])!
let ctx=CIContext()
var res=[Int:[Double]](); let lock=NSLock()
DispatchQueue.concurrentPerform(iterations:4){ w in
  var i=w+1
  while i<=n { autoreleasepool{
    let name=String(format:"%04d",i)
    let img=CIImage(contentsOf:URL(fileURLWithPath:"\(inD)/\(name).jpg"))!
    let seg=VNGeneratePersonSegmentationRequest(); seg.qualityLevel = .accurate; seg.outputPixelFormat=kCVPixelFormatType_OneComponent8
    let face=VNDetectFaceRectanglesRequest()
    try! VNImageRequestHandler(ciImage:img).perform([seg,face])
    var m=CIImage(cvPixelBuffer:seg.results!.first!.pixelBuffer)
    m=m.transformed(by:CGAffineTransform(scaleX:img.extent.width/m.extent.width,y:img.extent.height/m.extent.height))
    let out=img.applyingFilter("CIBlendWithMask",parameters:["inputBackgroundImage":CIImage.empty(),"inputMaskImage":m]).cropped(to:img.extent)
    try! ctx.writePNGRepresentation(of:out,to:URL(fileURLWithPath:"\(outD)/\(name).png"),format:.RGBA8,colorSpace:CGColorSpace(name:CGColorSpace.sRGB)!)
    if let f=face.results?.max(by:{$0.boundingBox.width<$1.boundingBox.width}){ let b=f.boundingBox
      lock.lock(); res[i]=[b.midX,1-b.midY,b.width,b.height]; lock.unlock() }
  }; i+=4 }
}
let o=(1...n).map{res[$0] ?? []}
try! JSONSerialization.data(withJSONObject:o).write(to:URL(fileURLWithPath:a[4]))
print("yuz bulunan",res.count,"/",n)
