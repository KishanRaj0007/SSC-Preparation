' Runs scripts\db.ps1 with no window at all (used by the "SSC Prep daily backup" task), so it cannot be closed by accident.
' Arguments are passed on, and db.ps1's exit code is returned so that Windows and Settings show the real result.
Dim cmd, a
cmd = "powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File """ & Replace(WScript.ScriptFullName, WScript.ScriptName, "db.ps1") & """"
For Each a In WScript.Arguments
  cmd = cmd & " """ & a & """"
Next
WScript.Quit CreateObject("WScript.Shell").Run(cmd, 0, True)
