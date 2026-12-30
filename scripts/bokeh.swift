import Foundation
import Vision
import CoreImage
// rgba64le kare akisi: stdin -> stdout. arguman: genislik yukseklik yaricap [maske klasoru yok]
let A=CommandLine.arguments, W=Int(A[1])!, H=Int(A[2])!, R=Double(A[3])!
let sp=CGColorSpace(name:CGColorSpace.sRGB)!, lin=CGColorSpace(name:CGColorSpace.extendedLinearSRGB)!
let ctx=CIContext(options:[.workingColorSpace:lin,.workingFormat:CIFormat.RGBAf,.cacheIntermediates:false,.priorityRequestLow:true])
let ex=CGRect(x:0,y:0,width:W,height:H), nb=W*H*8
func K(_ s:String)->CIColorKernel { CIColorKernel(source:s)! }
let kInv=K("kernel vec4 f(__sample s,__sample m){ float w=1.0-clamp(m.r*1.15,0.0,1.0); return vec4(s.rgb*w,w); }")
let kOp=K("kernel vec4 f(__sample s){ return vec4(s.rgb/max(s.a,0.0005),1.0); }")
let kA=K("kernel vec4 f(__sample a,__sample c){ float x=clamp((a.r-0.08)/0.84,0.0,1.0); x=mix(x,1.0,smoothstep(0.93,0.99,c.r)); x=x*smoothstep(0.02,0.08,c.r); return vec4(x,x,x,1.0); }")
let kD=K("kernel vec4 f(__sample a,__sample c,__sample s){ float v=dot(pow(max(s.rgb,vec3(0.0)),vec3(0.4545)),vec3(0.3333)); float x=max(a.r,(1.0-smoothstep(0.16,0.24,v))*smoothstep(0.10,0.30,c.r)); return vec4(x,x,x,1.0); }")
// yaprak (yesil, dokulu) yaninda kenar: dokudan etkilenmeyen duz maske
let kL=K("kernel vec4 f(__sample y1,__sample m){ float w=1.0-clamp(m.r*1.3,0.0,1.0); float y=y1.r*w; return vec4(y,w,0.0,1.0); }")
let kP=K("kernel vec4 f(__sample a,__sample s1,__sample l){ float t=smoothstep(0.04,0.14,l.r/max(l.g,0.02))*smoothstep(0.004,0.015,l.r); float d=smoothstep(0.50,0.95,s1.r); float x=mix(a.r,d,t); return vec4(x,x,x,1.0); }")
// yaprak rengi (kisi maskesinden bagimsiz) ve yapragi kisi maskesinden cikarma
let kY=K("kernel vec4 f(__sample s){ vec3 q=pow(max(s.rgb,vec3(0.0)),vec3(0.4545)); float y=smoothstep(0.22,0.28,(q.g-q.b)/max(q.g,0.02))*smoothstep(0.78,0.83,q.g/max(q.r,0.02))*smoothstep(0.31,0.36,destCoord().y/1920.0); return vec4(y,y,y,1.0); }")
let kE=K("kernel vec4 f(__sample y){ float x=smoothstep(0.35,0.60,y.r); return vec4(x,x,x,1.0); }")
let kC=K("kernel vec4 f(__sample m,__sample y){ float x=m.r*(1.0-y.r); return vec4(x,x,x,1.0); }")
let kM=K("kernel vec4 f(__sample p,__sample b,__sample a){ return vec4(mix(b.rgb,p.rgb,a.r),1.0); }")
let gm="float v=dot(pow(max(s.rgb,vec3(0.0)),vec3(0.4545)),vec3(0.3333));"
let kG0=K("kernel vec4 f(__sample s,__sample m){ "+gm+" return vec4(v,m.r,v*m.r,1.0); }")
let kG1=K("kernel vec4 f(__sample s){ "+gm+" return vec4(v*v,0.0,0.0,1.0); }")
let kG2=K("kernel vec4 f(__sample x,__sample y){ float a=(x.b-x.r*x.g)/(y.r-x.r*x.r+0.0004); return vec4(a,x.g-a*x.r,0.0,1.0); }")
let kG3=K("kernel vec4 f(__sample q,__sample s){ "+gm+" float a=clamp(q.r*v+q.g,0.0,1.0); return vec4(a,a,a,1.0); }")
func rd()->Data? { var d=Data(capacity:nb); while d.count<nb { let q=FileHandle.standardInput.readData(ofLength:nb-d.count); if q.isEmpty {return nil}; d.append(q) }; return d }
let noCS:[CIImageOption:Any]=[.colorSpace:NSNull()]
let mola=Int(ProcessInfo.processInfo.environment["MOLA_MS"] ?? "0") ?? 0 // her kareden sonra ekran karti molasi
var n=0; let seg=VNGeneratePersonSegmentationRequest(); seg.qualityLevel = .accurate; seg.outputPixelFormat=kCVPixelFormatType_OneComponent8
var out=Data(count:nb)
while let d=rd() { autoreleasepool {
  let im=CIImage(bitmapData:d,bytesPerRow:W*8,size:CGSize(width:W,height:H),format:.RGBA16,colorSpace:sp)
  try! VNImageRequestHandler(ciImage:im).perform([seg])
  var m=CIImage(cvPixelBuffer:seg.results!.first!.pixelBuffer,options:noCS); m=m.transformed(by:CGAffineTransform(scaleX:CGFloat(W)/m.extent.width,y:CGFloat(H)/m.extent.height)).cropped(to:ex)
  let y0=kE.apply(extent:ex,arguments:[kY.apply(extent:ex,arguments:[im])!.clampedToExtent().applyingGaussianBlur(sigma:2).cropped(to:ex)])!
  let y1=y0.clampedToExtent().applyingFilter("CIMorphologyMaximum",parameters:["inputRadius":8]).applyingFilter("CIMorphologyMinimum",parameters:["inputRadius":8]).applyingGaussianBlur(sigma:0.8).cropped(to:ex)
  let ham=m; m=kC.apply(extent:ex,arguments:[m,y1])!
  let mc=m.clampedToExtent(), ic=im.clampedToExtent()
  func bl(_ x:CIImage)->CIImage { x.clampedToExtent().applyingGaussianBlur(sigma:5.5).cropped(to:ex) }
  let ab=kG2.apply(extent:ex,arguments:[bl(kG0.apply(extent:ex,arguments:[im,m])!),bl(kG1.apply(extent:ex,arguments:[im])!)])!
  let g=kG3.apply(extent:ex,arguments:[bl(ab),im])!
  let core=mc.applyingFilter("CIGaussianBlur",parameters:["inputRadius":5]).cropped(to:ex)
  let a0=kA.apply(extent:ex,arguments:[g,core])!
  let wide=mc.applyingFilter("CIGaussianBlur",parameters:["inputRadius":14]).cropped(to:ex)
  let a1=kD.apply(extent:ex,arguments:[a0,wide,im])!
  let yy=kL.apply(extent:ex,arguments:[y1,m])!.clampedToExtent().applyingGaussianBlur(sigma:18).cropped(to:ex)
  let duz=mc.applyingGaussianBlur(sigma:1.6).cropped(to:ex)
  let a=kP.apply(extent:ex,arguments:[a1,duz,yy])!
  let mx=a.clampedToExtent().applyingFilter("CIMorphologyMaximum",parameters:["inputRadius":1.5]).cropped(to:ex)
  let p=kInv.apply(extent:ex,arguments:[im,mx])!.clampedToExtent()
  let f3=kOp.apply(extent:ex,arguments:[p.applyingGaussianBlur(sigma:60).cropped(to:ex)])!
  let f2=p.applyingGaussianBlur(sigma:14).cropped(to:ex).composited(over:f3)
  let bg=p.applyingFilter("CIDiscBlur",parameters:["inputRadius":R]).cropped(to:ex).composited(over:f2)
  let o=kM.apply(extent:ex,arguments:[im,bg,a])!
  out.withUnsafeMutableBytes{ ctx.render(A.count>4 ? (A[4]=="ham" ? ham : A[4]=="yap" ? y1 : A[4]=="g" ? g : a) : o,toBitmap:$0.baseAddress!,rowBytes:W*8,bounds:ex,format:.RGBA16,colorSpace:A.count>4 ? nil : sp) }
  FileHandle.standardOutput.write(out); n+=1; if mola>0 { usleep(UInt32(mola*1000)) } } }
FileHandle.standardError.write("kare \(n)\n".data(using:.utf8)!)
