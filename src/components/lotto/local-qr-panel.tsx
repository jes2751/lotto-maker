"use client";

import { useEffect, useRef, useState } from "react";
import { detectLocalQr, isSupportedQrPhoto, MAX_QR_SIDE, QR_SCAN_TIMEOUT_MS, stopCameraTracks } from "@/lib/lotto/local-qr";

export function LocalQrPanel() {
  const [status,setStatus]=useState("QR 판독은 기기 안에서만 처리합니다.");
  const [cameraActive,setCameraActive]=useState(false);
  const videoRef=useRef<HTMLVideoElement>(null);
  const fileRef=useRef<HTMLInputElement>(null);
  const streamRef=useRef<MediaStream|null>(null);
  const timerRef=useRef<ReturnType<typeof setTimeout>|null>(null);
  const operationRef=useRef(0);
  const mountedRef=useRef(true);

  function stopCamera() {
    operationRef.current++;
    if(timerRef.current!==null) clearTimeout(timerRef.current);
    timerRef.current=null;
    stopCameraTracks(streamRef.current);
    streamRef.current=null;
    if(videoRef.current){videoRef.current.pause();videoRef.current.srcObject=null;}
    if(mountedRef.current) setCameraActive(false);
  }

  useEffect(()=>{
    mountedRef.current=true;
    const onVisibility=()=>{if(document.hidden){stopCamera();setStatus("판독을 중단했습니다. 필요하면 다시 시작하세요.");}};
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{mountedRef.current=false;stopCamera();document.removeEventListener("visibilitychange",onVisibility);};
  },[]);

  function detectFromSource(source: CanvasImageSource,width:number,height:number):boolean {
    if(width<=0||height<=0) return false;
    const scale=Math.min(1,MAX_QR_SIDE/Math.max(width,height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.floor(width*scale));canvas.height=Math.max(1,Math.floor(height*scale));
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    if(!ctx) return false;
    let pixels:Uint8ClampedArray|undefined;
    try {
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
      pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      return detectLocalQr(pixels,canvas.width,canvas.height);
    } finally {
      pixels?.fill(0);ctx.clearRect(0,0,canvas.width,canvas.height);canvas.width=0;canvas.height=0;
    }
  }

  function reportFound() {
    setStatus("QR 기호를 감지했습니다. 공식 티켓 형식이 확인되지 않아 자동 입력은 지원하지 않습니다. 아래에서 직접 회차와 번호를 입력하거나 공식 안내를 이용해 주세요.");
  }

  async function readPhoto(file:File|undefined) {
    stopCamera();
    if(fileRef.current) fileRef.current.value="";
    if(!file)return;
    if(!isSupportedQrPhoto(file)){setStatus("JPEG, PNG, WebP 10MB 이하 사진만 판독할 수 있습니다. 수동 입력도 가능합니다.");return;}
    const op=operationRef.current;
    let bitmap:ImageBitmap|undefined;
    try {
      setStatus("기기에서 사진을 판독하고 있습니다.");
      if(typeof createImageBitmap!=="function"){setStatus("사진 판독을 지원하지 않는 브라우저입니다. 수동 입력을 이용하세요.");return;}
      bitmap=await createImageBitmap(file);
      if(op!==operationRef.current||!mountedRef.current)return;
      if(detectFromSource(bitmap,bitmap.width,bitmap.height)) reportFound();
      else setStatus("QR을 읽을 수 없습니다. 선명한 사진 또는 수동 입력을 이용하세요.");
    } catch {
      if(op===operationRef.current&&mountedRef.current)setStatus("사진 판독을 지원하지 않거나 실패했습니다. 수동 입력을 이용하세요.");
    } finally {bitmap?.close();}
  }

  async function startCamera() {
    stopCamera();
    if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){setStatus("카메라 판독을 지원하지 않는 브라우저입니다. 사진 또는 수동 입력을 이용하세요.");return;}
    const op=operationRef.current;
    setStatus("카메라 권한을 확인하고 있습니다.");
    setCameraActive(true);
    try {
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
      if(op!==operationRef.current||!mountedRef.current||document.hidden){stopCameraTracks(stream);return;}
      streamRef.current=stream;
      timerRef.current=setTimeout(()=>{if(op===operationRef.current&&mountedRef.current){stopCamera();setStatus("판독 시간을 초과했습니다. 다시 시작하거나 수동 입력을 이용하세요.");}},QR_SCAN_TIMEOUT_MS);
      const video=videoRef.current;
      if(!video)throw new Error("unavailable");
      video.srcObject=stream;await video.play();
      if(op!==operationRef.current||!mountedRef.current)return;
      if(timerRef.current!==null)clearTimeout(timerRef.current);
      const started=Date.now();
      setStatus("QR을 카메라 안에 위치시켜 주세요. 최대 30초 동안 판독합니다.");
      const tick=()=>{
        if(op!==operationRef.current||!mountedRef.current)return;
        if(Date.now()-started>=QR_SCAN_TIMEOUT_MS){stopCamera();setStatus("판독 시간을 초과했습니다. 다시 시작하거나 수동 입력을 이용하세요.");return;}
        try {
          if(detectFromSource(video,video.videoWidth,video.videoHeight)){stopCamera();reportFound();return;}
          timerRef.current=setTimeout(tick,350);
        } catch {stopCamera();setStatus("카메라 판독에 실패했습니다. 수동 입력을 이용하세요.");}
      };
      tick();
    } catch {
      if(op===operationRef.current&&mountedRef.current){stopCamera();setStatus("카메라 권한이 없거나 사용할 수 없습니다. 사진 또는 수동 입력을 이용하세요.");}
    }
  }

  return (
    <section className="research-panel info-reading">
      <h2 className="text-xl font-semibold text-white">QR 판독 검토용</h2>
      <p className="research-caption mt-2">자동 번호 입력 및 QR 단독 당첨 확인은 지원하지 않습니다. 사진 선택 또는 카메라로 QR 기호의 판독 여부만 확인할 수 있습니다.</p>
      <div className="research-actions mt-3">
        <button type="button" className="secondary-button" onClick={()=>fileRef.current?.click()}>QR 사진 선택</button>
        <button type="button" className="secondary-button" onClick={()=>void startCamera()}>카메라 판독</button>
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event=>void readPhoto(event.target.files?.[0])} aria-label="QR 사진 선택" />
      <video ref={videoRef} className={cameraActive?"mt-3 w-full rounded-xl":"hidden"} muted playsInline aria-label="카메라 미리보기" />
      {cameraActive&&<button type="button" className="secondary-button mt-3" onClick={()=>{stopCamera();setStatus("카메라 판독을 취소했습니다.");}}>판독 취소</button>}
      <p className="research-caption mt-3" role="status" aria-live="polite">{status}</p>
      <div className="research-note mt-4">
        <h3 className="font-semibold text-white">유의사항</h3>
        <ul className="mt-2 space-y-2 text-sm">
          <li>티켓 QR 사진·코드와 검증번호를 다른 사람과 공유하지 마세요.</li>
          <li>사진 및 QR 판독 내용은 기기 안에서만 휘발 처리하며 저장·전송·로그 기록하지 않습니다.</li>
          <li>카메라 권한이 없거나 형식을 확인할 수 없다면 아래의 수동 입력을 이용하세요.</li>
          <li>실물 티켓과 공식 추첨 결과를 대조하세요. 이 기능은 티켓 진위, 구매 또는 당첨금 지급 증명이 아닙니다.</li>
        </ul>
        <a href="https://m.dhlottery.co.kr/guide/wnrGuide" className="research-text-link mt-2" rel="noreferrer">동행복권 공식 당첨금 안내 →</a>
      </div>
    </section>
  );
}
