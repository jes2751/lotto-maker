import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { LocalQrPanel } from "../src/components/lotto/local-qr-panel";
import { detectLocalQr,isSupportedQrPhoto,MAX_QR_IMAGE_BYTES,stopCameraTracks } from "../src/lib/lotto/local-qr";

// Synthetic QR matrix created with python-qrcode 8.2, generic test text only.
const matrix=[
"00000000000000000000000000000","00000000000000000000000000000","00000000000000000000000000000",
"00000000000000000000000000000","00001111111010001011111110000","00001000001011010010000010000",
"00001011101011111010111010000","00001011101010101010111010000","00001011101001111010111010000",
"00001000001010101010000010000","00001111111010101011111110000","00000000000000000000000000000",
"00001100111000001001011110000","00001010100100001010100100000","00001110001101101001010110000",
"00000111000011011111100000000","00001011111100110000011110000","00000000000011111010001010000",
"00001111111001110000110100000","00001000001011000001001110000","00001011101010001100101010000",
"00001011101000101011001110000","00001011101001001000111000000","00001000001010111000101010000",
"00001111111010110110100110000","00000000000000000000000000000","00000000000000000000000000000",
"00000000000000000000000000000","00000000000000000000000000000"];

test("local decoder detects synthetic QR without returning payload or extracting unverified ticket format",()=>{
  const factor=5,width=matrix.length*factor,pixels=new Uint8ClampedArray(width*width*4);
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const c=matrix[Math.floor(y/factor)][Math.floor(x/factor)]==="1"?0:255;
    pixels.set([c,c,c,255],(y*width+x)*4);
  }
  assert.equal(detectLocalQr(pixels,width,width),true);
  assert.equal(detectLocalQr(new Uint8ClampedArray(width*width*4).fill(255),width,width),false);
  assert.equal(detectLocalQr(pixels,5,5),false);
  assert.equal(detectLocalQr(new Uint8ClampedArray(0),0,0),false);
});

test("QR photos are MIME and size restricted, and every camera track is stopped",()=>{
  assert.equal(isSupportedQrPhoto({type:"image/png",size:1}),true);
  assert.equal(isSupportedQrPhoto({type:"image/jpeg",size:MAX_QR_IMAGE_BYTES+1}),false);
  assert.equal(isSupportedQrPhoto({type:"image/svg+xml",size:1}),false);
  let stops=0;
  stopCameraTracks({getTracks:()=>[{stop:()=>{stops++;}},{stop:()=>{stops++;}}]});
  stopCameraTracks(null);
  assert.equal(stops,2);
});

test("review screen explicitly fails closed and keeps QR handling separate from history network",()=>{
  const html=renderToStaticMarkup(createElement(LocalQrPanel));
  assert.match(html,/QR 판독 검토용/);
  assert.match(html,/자동 번호 입력 및 QR 단독 당첨 확인은 지원하지 않습니다/);
  assert.match(html,/QR 사진 선택/);
  assert.match(html,/카메라 판독/);
  assert.match(html,/공유하지 마세요/);
  assert.match(html,/저장·전송·로그 기록하지 않습니다/);
  assert.match(html,/https:\/\/m\.dhlottery\.co\.kr\/guide\/wnrGuide/);
  assert.doesNotMatch(html,/<form/);
  for(const path of ["src/components/lotto/local-qr-panel.tsx","src/lib/lotto/local-qr.ts"]) {
    const src=readFileSync(path,"utf8");
    assert.doesNotMatch(src,/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|console\.|check-history|window\.open|location\./);
  }
});

test("public check page leaves review-only QR scanning unavailable", async () => {
  const { default: CheckPage } = await import("../src/app/check/page");
  const html = renderToStaticMarkup(await CheckPage());
  assert.match(html, /티켓 QR·검증번호는 공유하지 마세요/);
  assert.doesNotMatch(html, /QR 판독 준비 중|QR 사진 및 카메라 판독은 제공하지 않습니다/);
  assert.match(html, /https:\/\/m\.dhlottery\.co\.kr\/guide\/wnrGuide/);
  assert.doesNotMatch(html, /QR 사진 선택|카메라 판독을 취소|카메라 미리보기/);
});
