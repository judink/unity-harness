param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ArgsList
)

function ConvertTo-BashSingleQuoted([string]$Value) {
  $singleQuoteEscape = @'
'"'"'
'@
  return "'" + ($Value -replace "'", $singleQuoteEscape) + "'"
}

$projectPath = (Get-Location).Path
$wslProjectPath = "/mnt/" + $projectPath.Substring(0,1).ToLower() + $projectPath.Substring(2).Replace("\", "/")
$quotedProjectPath = ConvertTo-BashSingleQuoted $wslProjectPath
$quotedArgs = $ArgsList | ForEach-Object { ConvertTo-BashSingleQuoted $_ }
$joinedArgs = [string]::Join(" ", $quotedArgs)
$command = "export PATH=`"`$HOME/.npm-global/bin:`$HOME/.local/bin:`$PATH`"; cd $quotedProjectPath; ouroboros $joinedArgs"

& wsl.exe -e bash -lc $command
