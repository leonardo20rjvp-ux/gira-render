param([string]$keys)
Set-Location C:\claude-teste\social\remotion
$ks = $keys -split ','
python C:\claude-teste\social\leva3\words.py @ks
python C:\claude-teste\social\leva3\prep.py @ks
foreach ($k in $ks) {
  $o = "out\$k.mp4"
  cmd /c "npx remotion render src/index.js Reel out/tmp_$k.mp4 --props=props/$k.json --codec=h264 --video-bitrate=1350K --log=error 2>&1"
  if ($LASTEXITCODE -eq 0) { Move-Item -Force "out\tmp_$k.mp4" $o; Write-Output ("DONE " + $k + " " + (Get-Item $o).Length) } else { Write-Output "FAIL $k" }
}
Write-Output "ALLDONE"
