<#
  SHAMEERVERSE — UE5 Pixel Streaming 2 (WebRTC) Launch Template
  Streams the packaged UE5 photorealistic world live to any browser or phone!

  Prerequisites on Cloud RTX GPU VM (RunPod / Paperspace / AWS G4dn):
    - Packaged SHAMEERVERSE.exe
    - UE5 Pixel Streaming 2 Signaling Server (Wilbur)
#>

param(
    [string]$Ue5Exe = "C:\SHAMEERVERSE_Build\Windows\SHAMEERVERSE.exe",
    [string]$SignalingHost = "127.0.0.1",
    [int]$StreamerPort = 8888,
    [int]$ResX = 1280,
    [int]$ResY = 720
)

if (-not (Test-Path $Ue5Exe)) {
    Write-Host "Update -Ue5Exe path to your packaged SHAMEERVERSE.exe first." -ForegroundColor Yellow
    exit 1
}

Write-Host "Launching SHAMEERVERSE UE5 Pixel Streaming 2 -> ws://${SignalingHost}:${StreamerPort}" -ForegroundColor Cyan

Start-Process -FilePath $Ue5Exe -ArgumentList @(
    "-PixelStreamingURL=ws://${SignalingHost}:${StreamerPort}",
    "-RenderOffScreen",
    "-AudioMixer",
    "-ResX=${ResX}",
    "-ResY=${ResY}",
    "-ForceRes",
    "-Unattended",
    "-StdOut",
    "-AllowStdOutLogVerbosity"
)
