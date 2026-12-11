import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Detection = { rawValue: string }
type Detector = { detect: (source: HTMLVideoElement) => Promise<Detection[]> }
type DetectorConstructor = new () => Detector

type BarcodeScannerProps = {
  onDetected: (barcode: string) => void
}

export function BarcodeScanner({ onDetected }: BarcodeScannerProps) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const callbackRef = useRef(onDetected)
  callbackRef.current = onDetected

  useEffect(() => {
    if (!open) return

    let stopped = false
    let stream: MediaStream | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    const DetectorClass = (window as Window & { BarcodeDetector?: DetectorConstructor }).BarcodeDetector
    const previousOverflow = document.body.style.overflow
    const previousRootOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)

    async function start() {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setMessage('Para usar a câmera, abra o sistema em localhost ou em uma conexão HTTPS.')
        return
      }
      if (!DetectorClass) {
        setMessage('Este navegador não oferece leitura de códigos pela câmera. Use um leitor USB ou digite o código.')
        return
      }

      try {
        const detector = new DetectorClass()
        setMessage('Permita o acesso à câmera na solicitação do navegador.')
        const camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
        if (stopped) {
          camera.getTracks().forEach(track => track.stop())
          return
        }
        stream = camera
        const video = videoRef.current
        if (!video) return
        video.srcObject = camera
        await video.play()
        if (stopped) return
        setMessage('Posicione o código de barras dentro da imagem.')

        async function scan() {
          if (stopped || !video) return
          try {
            const results = await detector.detect(video)
            if (stopped) return
            if (results[0]?.rawValue) {
              callbackRef.current(results[0].rawValue)
              setOpen(false)
              return
            }
          } catch {
            // A câmera pode ainda estar preparando o próximo quadro.
          }
          if (!stopped) timer = setTimeout(scan, 250)
        }
        void scan()
      } catch (error) {
        if (!stopped) {
          const denied = error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')
          setMessage(denied
            ? 'A câmera foi bloqueada. Permita o acesso nas configurações do site no navegador e tente novamente.'
            : 'Não foi possível acessar a câmera. Verifique se há uma câmera disponível e tente novamente.')
        }
      }
    }

    setMessage('Iniciando câmera...')
    void start()
    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
      stream?.getTracks().forEach(track => track.stop())
      document.body.style.overflow = previousOverflow
      document.documentElement.style.overflow = previousRootOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="scanner">
      <button type="button" className="scan-button" onClick={() => setOpen(true)}>
        ▣  Usar câmera
      </button>
      {open && createPortal(
        <div className="scanner-backdrop">
          <section className="scanner-panel" role="dialog" aria-modal="true" aria-labelledby="scanner-title">
            <div className="scanner-header">
              <div><h2 id="scanner-title">Ler código de barras</h2><p>Aponte a câmera para o código.</p></div>
              <button type="button" className="scanner-close" onClick={() => setOpen(false)} aria-label="Fechar câmera">×</button>
            </div>
            <div className="scanner-view"><video ref={videoRef} muted playsInline aria-label="Imagem da câmera para leitura do código de barras" /><span className="scanner-frame" aria-hidden="true" /></div>
            <p className="scanner-status" role="status">{message}</p>
            <button type="button" className="secondary scanner-cancel" onClick={() => setOpen(false)}>Fechar câmera</button>
          </section>
        </div>, document.body,
      )}
    </div>
  )
}
