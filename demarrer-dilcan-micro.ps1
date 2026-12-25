# Start the project emulator with microphone passthrough enabled.
$ErrorActionPreference = 'Stop'
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$adb = "$sdk\platform-tools\adb.exe"
$name = 'DILCAN_API_35'
function Find-DilcanDevice {
    foreach ($line in (& $adb devices)) {
        if ($line -match '^(emulator-\d+)\s+device$') {
            $serial = $Matches[1]
            $info = @(& $adb -s $serial emu avd name)
            if ($info.Count -and $info[0].Trim() -eq $name) { return $serial }
        }
    }
}
$device = Find-DilcanDevice
if (!$device) {
    Start-Process -FilePath "$sdk\emulator\emulator.exe" -ArgumentList '-avd',$name,'-allow-host-audio','-no-window','-no-boot-anim','-gpu','swiftshader_indirect' -WindowStyle Hidden
}
for ($i=0; $i -lt 90; $i++) {
    $device = Find-DilcanDevice
    if ($device -and ((& $adb -s $device shell getprop sys.boot_completed) -eq '1')) { break }
    Start-Sleep -Seconds 2
}
if ($i -eq 90) { throw 'DILCAN_API_35 indisponible' }
& $adb -s $device emu avd hostmicon
& $adb -s $device shell am start -W -n com.dilcan.musicai/.MainActivity
