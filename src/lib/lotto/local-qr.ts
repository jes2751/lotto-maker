import jsQR from "jsqr";

export const MAX_QR_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_QR_SIDE = 1280;
export const QR_SCAN_TIMEOUT_MS = 30_000;

export function isSupportedQrPhoto(file: Pick<File,"type"|"size">): boolean {
  return ["image/jpeg","image/png","image/webp"].includes(file.type) &&
    file.size > 0 && file.size <= MAX_QR_IMAGE_BYTES;
}

// The decoder's raw payload is neither returned nor classified. The official
// ticket format is not verified; even a valid QR must not be auto-parsed.
export function detectLocalQr(pixels: Uint8ClampedArray,width: number,height: number): boolean {
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||
    width>MAX_QR_SIDE||height>MAX_QR_SIDE||pixels.length!==width*height*4) return false;
  return Boolean(jsQR(pixels,width,height,{inversionAttempts:"attemptBoth"}));
}
export function stopCameraTracks(stream: {getTracks(): readonly {stop():void}[]}|null):void {
  stream?.getTracks().forEach(track=>track.stop());
}
