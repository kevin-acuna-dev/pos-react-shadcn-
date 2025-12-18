"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Camera, X, RefreshCw } from "lucide-react"
import { BrowserMultiFormatReader } from "@zxing/library"

interface BarcodeCameraScannerProps {
  onScan: (barcode: string) => void
  onClose: () => void
  open: boolean
}

export function BarcodeCameraScanner({ onScan, onClose, open }: BarcodeCameraScannerProps) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null)
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (open) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => {
      stopCamera()
    }
  }, [open])

  const startCamera = async () => {
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.play()
      }
      
      const codeReader = new BrowserMultiFormatReader()
      codeReaderRef.current = codeReader
      
      if (videoRef.current) {
        videoRef.current.addEventListener("loadedmetadata", () => {
          setScanning(true)
          startScanning()
        })
      }
    } catch (err) {
      setError("No se pudo acceder a la cámara. Verifica los permisos.")
      console.error("Error accessing camera:", err)
    }
  }

  const startScanning = () => {
    if (!videoRef.current || !codeReaderRef.current) return

    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
    }

    scanIntervalRef.current = setInterval(() => {
      if (!scanning) {
        captureAndDecode()
      }
    }, 500)
  }

  const captureAndDecode = async () => {
    if (!videoRef.current || !canvasRef.current || !codeReaderRef.current) return
    if (scanning) return

    try {
      const video = videoRef.current
      if (video.readyState !== video.HAVE_ENOUGH_DATA || video.videoWidth === 0) return

      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      if (!context) return

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      try {
        const image = new Image()
        image.src = canvas.toDataURL()
        await new Promise((resolve) => {
          image.onload = resolve
        })
        const result = await codeReaderRef.current.decodeFromImage(image)
        
        if (result) {
          const barcode = result.getText()
          if (barcode && barcode.trim() !== "") {
            setScanning(true)
            stopCamera()
            onScan(barcode.trim())
          }
        }
      } catch (decodeError: any) {
        if (decodeError.name !== "NotFoundException" && decodeError.name !== "NoQRCodeFoundException") {
          console.error("Decode error:", decodeError)
        }
      }
    } catch (err) {
      console.error("Capture error:", err)
    }
  }

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
      scanIntervalRef.current = null
    }
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    if (codeReaderRef.current) {
      codeReaderRef.current.reset()
      codeReaderRef.current = null
    }
    setScanning(false)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md mx-4 sm:mx-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Escanear Código de Barras</DialogTitle>
          <DialogDescription className="text-sm">
            Apunta la cámara al código de barras para escanearlo automáticamente
          </DialogDescription>
        </DialogHeader>
        <div className="relative bg-black rounded-lg overflow-hidden aspect-video w-full">
          {error ? (
            <div className="flex flex-col items-center justify-center h-full text-white p-4">
              <Camera className="h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm text-center">{error}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              <canvas ref={canvasRef} className="hidden" />
              {scanning && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-2 border-white rounded-lg w-64 h-32" />
                </div>
              )}
            </>
          )}
        </div>
        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={captureAndDecode} disabled={!stream || scanning} className="w-full sm:w-auto text-sm sm:text-base">
            <Camera className="h-4 w-4 mr-2" />
            Capturar Foto
          </Button>
          <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto text-sm sm:text-base">
            <X className="h-4 w-4 mr-2" />
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

