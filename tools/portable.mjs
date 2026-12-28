import {execFileSync} from 'node:child_process'
import {readdirSync,existsSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const out='Pujiang-Field.zip'
const views=readdirSync('docs/west').filter(n=>n.endsWith('.jpg')).map(n=>'docs/west/'+n)
assert.equal(views.length,25)
const names=['Bund.html','docs/bund.jpg',...views,'Pujiang.html','Compare.html','docs/field-sheet.jpg','docs/comparison-preview.jpg',...readdirSync('docs/comparison').filter(n=>/\.(json|jpg|md)$/.test(n)).map(n=>'docs/comparison/'+n)]
assert.equal(names.filter(n=>n.startsWith('docs/comparison/')&&n.endsWith('.jpg')).length,20)
for(const file of names)assert(existsSync(file)&&statSync(file).size>100,file)
const archive=resolve(out+'.partial')
const env={...process.env,PUJIANG_FILES:JSON.stringify(names),PUJIANG_TMP:archive,PUJIANG_OUT:resolve(out)}
execFileSync('pwsh.exe',['-NoProfile','-NonInteractive','-Command',`
 $ErrorActionPreference='Stop'
 $paths=ConvertFrom-Json -InputObject $env:PUJIANG_FILES
 $zip=[IO.Compression.ZipFile]::Open($env:PUJIANG_TMP,[IO.Compression.ZipArchiveMode]::Create)
 try{
  foreach($name in $paths){
   [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Resolve-Path -LiteralPath $name).Path,$name,[IO.Compression.CompressionLevel]::Fastest)
  }
 }finally{$zip.Dispose()}
 $test=[IO.Compression.ZipFile]::OpenRead($env:PUJIANG_TMP)
 try{
  foreach($p in $paths){
   $f=$test.GetEntry($p)
   if($null -eq $f -or $f.Length -ne (Get-Item -LiteralPath $p).Length){throw $p}
   $v=$f.Open()
   try{$v.CopyTo([IO.Stream]::Null)}finally{$v.Dispose()}
  }
  Write-Output ('Verified '+$test.Entries.Count+' files')
 }finally{$test.Dispose()}
 [IO.File]::Move($env:PUJIANG_TMP,$env:PUJIANG_OUT,$true)
`],{env,stdio:'inherit',windowsHide:true})
console.log(out,statSync(out).size)
