<#
  IPDL 홈페이지 논문 목록 자동 갱신 스크립트

  하는 일
    1) OpenAlex(공개 학술 DB)와 ORCID에서 방수식 교수님 논문을 모두 가져옵니다.
    2) DOI/제목으로 중복을 없애고, 저널/학회 · 국제/국내로 분류합니다.
    3) data/publications-manual.json 의 보충 정보(심사 중 원고, KCI 논문, 대표 그림,
       숨김 처리 등)를 합칩니다.
    4) data/publications.js 를 새로 씁니다. (홈페이지는 이 파일을 읽어 표시)

  실행
    powershell -ExecutionPolicy Bypass -File scripts/update-publications.ps1
  (GitHub Actions에서도 같은 스크립트가 매주 자동 실행됩니다.)
#>
param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

# ---------------- 설정 ----------------
$ORCID       = '0000-0001-9041-6437'
$OPENALEX_ID = @('A5004655851', 'A5064255951')   # OpenAlex 저자 ID (동명이인 분리 시 추가)
$MAILTO      = 'ipdl-homepage@example.org'        # OpenAlex polite pool 용 (아무 주소나 가능)
# 국내 학술지·학회로 볼 저널명 / DOI 접두어 (영문 제목이어도 국내로 분류)
$DOMESTIC_VENUE = 'Korea|KIEE|Institute of Electronics and Information Engineers|Computational Structural Engineering Institute|KICS|KIICE|KSME|대한|한국'
$DOMESTIC_DOI   = '^10\.(5370|5573|7734|7840|5207|6109|9708|3795)/'
$PREPRINT_VENUE = 'SSRN|arXiv|Research Square|TechRxiv|bioRxiv|Preprints'
# --------------------------------------

$utf8 = New-Object System.Text.UTF8Encoding($false)

function Get-Json([string]$url, [hashtable]$headers = @{}) {
  for ($i = 1; $i -le 3; $i++) {
    try {
      $resp = Invoke-WebRequest -UseBasicParsing -Uri $url -Headers $headers -TimeoutSec 60
      $bytes = $resp.RawContentStream.ToArray()
      return ([Text.Encoding]::UTF8.GetString($bytes) | ConvertFrom-Json)
    } catch {
      if ($i -eq 3) { throw }
      Start-Sleep -Seconds (2 * $i)
    }
  }
}

function Normalize-Title([string]$t) {
  if (-not $t) { return '' }
  $t = [regex]::Replace($t, '<[^>]+>', '')
  return ([regex]::Replace($t.ToLowerInvariant(), '[^\p{L}\p{N}]', ''))
}

function Clean-Doi([string]$d) {
  if (-not $d) { return '' }
  return ($d.ToLowerInvariant() -replace '^https?://(dx\.)?doi\.org/', '').Trim()
}

function Has-Hangul([string]$s) { return ($s -match '[\uAC00-\uD7A3]') }

$MONTHS = @('', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.')

# ---------- 1. OpenAlex ----------
$works = @{}   # key -> item
$order = New-Object System.Collections.ArrayList

function Add-Item($item) {
  $key = if ($item.doi) { 'doi:' + $item.doi } else { 't:' + (Normalize-Title $item.title) }
  $tkey = 't:' + (Normalize-Title $item.title)
  # 제목으로 이미 들어온 항목과도 비교 (preprint ↔ 출판본 중복 방지)
  foreach ($k in @($key, $tkey)) {
    if ($works.ContainsKey($k)) {
      $old = $works[$k]
      foreach ($p in $item.PSObject.Properties) {
        if (-not $old.($p.Name) -and $p.Value) { $old | Add-Member -Force NoteProperty $p.Name $p.Value }
      }
      return
    }
  }
  $works[$key] = $item
  if ($tkey -ne $key) { $works[$tkey] = $item }
  [void]$order.Add($item)
}

$openalexCount = 0
foreach ($aid in $OPENALEX_ID) {
  $cursor = '*'
  while ($cursor) {
    $url = "https://api.openalex.org/works?filter=author.id:$aid&per-page=200&cursor=$cursor&mailto=$MAILTO&select=id,doi,title,publication_year,publication_date,type,primary_location,authorships,biblio,cited_by_count"
    $r = Get-Json $url
    foreach ($w in $r.results) {
      if (-not $w.title) { continue }
      $src = $w.primary_location.source
      $authors = @($w.authorships | ForEach-Object { $_.author.display_name })
      # OpenAlex의 교신저자 표시는 부정확한 경우가 많아 사용하지 않음 (필요하면 manual 파일의 corr 로 지정)
      $corr = @()
      $b = $w.biblio
      $pages = ''
      if ($b.first_page) { $pages = $b.first_page; if ($b.last_page -and $b.last_page -ne $b.first_page) { $pages += '-' + $b.last_page } }
      $month = 0
      if ($w.publication_date) { $month = [int]($w.publication_date.Substring(5, 2)) }
      $type = switch ($w.type) {
        'article'      { if ($src.type -eq 'conference') { 'conference' } else { 'journal' } }
        'proceedings-article' { 'conference' }
        'preprint'     { 'preprint' }
        'review'       { 'journal' }
        'letter'       { 'journal' }
        default        { if ($src.type -eq 'conference') { 'conference' } elseif ($src.type -eq 'journal') { 'journal' } else { 'other' } }
      }
      Add-Item ([pscustomobject]@{
        title   = ([regex]::Replace($w.title, '<[^>]+>', '')).Trim()
        authors = $authors
        venue   = if ($src) { $src.display_name } else { '' }
        year    = $w.publication_year
        month   = $month
        volume  = $b.volume
        issue   = $b.issue
        pages   = $pages
        doi     = Clean-Doi $w.doi
        type    = $type
        cited   = $w.cited_by_count
        corr    = $corr
        source  = 'openalex'
      })
      $openalexCount++
    }
    $cursor = $r.meta.next_cursor
    if (-not $r.results -or $r.results.Count -eq 0) { $cursor = $null }
  }
}

# ---------- 2. ORCID (교수님이 직접 관리하는 목록) ----------
$orcidCount = 0
try {
  $o = Get-Json "https://pub.orcid.org/v3.0/$ORCID/works" @{ Accept = 'application/json' }
  foreach ($g in $o.group) {
    $s = $g.'work-summary'[0]
    $title = $s.title.title.value
    if (-not $title) { continue }
    $doi = ''
    foreach ($e in $s.'external-ids'.'external-id') { if ($e.'external-id-type' -eq 'doi') { $doi = Clean-Doi $e.'external-id-value' } }
    $year = 0; $month = 0
    if ($s.'publication-date'.year) { $year = [int]$s.'publication-date'.year.value }
    if ($s.'publication-date'.month) { $month = [int]$s.'publication-date'.month.value }
    $type = switch ($s.type) {
      'journal-article'  { 'journal' }
      'conference-paper' { 'conference' }
      'preprint'         { 'preprint' }
      default            { 'other' }
    }
    $exists = ($doi -and $works.ContainsKey('doi:' + $doi)) -or $works.ContainsKey('t:' + (Normalize-Title $title))
    if ($exists) { continue }
    # OpenAlex에 없는 논문 → DOI가 있으면 Crossref로 저자 정보 보강
    $authors = @(); $venue = $s.'journal-title'.value; $vol = ''; $iss = ''; $pg = ''
    if ($doi) {
      try {
        $c = (Get-Json "https://api.crossref.org/works/$([uri]::EscapeDataString($doi))?mailto=$MAILTO").message
        $authors = @($c.author | ForEach-Object { (($_.given, $_.family) -join ' ').Trim() })
        if (-not $venue -and $c.'container-title') { $venue = $c.'container-title'[0] }
        $vol = $c.volume; $iss = $c.issue; $pg = $c.page
      } catch { }
    }
    Add-Item ([pscustomobject]@{
      title = $title; authors = $authors; venue = $venue; year = $year; month = $month
      volume = $vol; issue = $iss; pages = $pg; doi = $doi; type = $type; cited = $null; source = 'orcid'
    })
    $orcidCount++
  }
} catch {
  Write-Warning "ORCID 조회 실패: $($_.Exception.Message)"
}

if ($order.Count -lt 5) { throw "가져온 논문이 너무 적습니다($($order.Count)건). 기존 파일을 유지합니다." }

# ---------- 2-1. Crossref: 실제 인쇄(오프라인) 출판일·권·호·쪽 ----------
# OpenAlex 날짜는 대부분 온라인 선공개일이므로, Crossref의 published-print 날짜를 우선 사용.
# 아직 권·호가 배정되지 않은 논문은 온라인 게재일을 그대로 둠.
foreach ($it in $order) {
  if (-not $it.doi -or $it.doi -match '^10\.2139/') { continue }
  try {
    $c = (Get-Json "https://api.crossref.org/works/$([uri]::EscapeDataString($it.doi))?mailto=$MAILTO").message
  } catch { continue }
  $pp = $c.'published-print'.'date-parts'
  if (-not $pp) { $pp = $c.'journal-issue'.'published-print'.'date-parts' }
  if ($pp -and $pp[0] -and $pp[0][0]) {
    $it.year = [int]$pp[0][0]
    $it.month = if ($pp[0].Count -ge 2) { [int]$pp[0][1] } else { 0 }
    $it | Add-Member -Force NoteProperty printed $true
  } else {
    $it | Add-Member -Force NoteProperty printed $false
  }
  if ($c.volume) { $it.volume = $c.volume }
  if ($c.issue)  { $it.issue = $c.issue }
  # IEEE 등은 '1-5' 같은 쪽수 대신 논문 번호(Art. no.)가 실제 서지 정보
  if ($c.'article-number') { $it.pages = 'Art. no. ' + $c.'article-number' }
  elseif ($c.page) { $it.pages = $c.page }
}

# ---------- 3. 수동 보충 파일 ----------
$manualPath = Join-Path $Root 'data\publications-manual.json'
$manual = [pscustomobject]@{ overrides = @(); extra = @() }
if (Test-Path $manualPath) {
  $manual = [Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($manualPath)) | ConvertFrom-Json
}

function Find-Item($match) {
  if ($match.doi) { $k = 'doi:' + (Clean-Doi $match.doi); if ($works.ContainsKey($k)) { return $works[$k] } }
  if ($match.title) { $k = 't:' + (Normalize-Title $match.title); if ($works.ContainsKey($k)) { return $works[$k] } }
  return $null
}

foreach ($ov in @($manual.overrides)) {
  if (-not $ov) { continue }
  $it = Find-Item $ov
  if (-not $it) { Write-Warning "보충 정보와 일치하는 논문 없음: $($ov.title)$($ov.doi)"; continue }
  foreach ($p in $ov.PSObject.Properties) {
    if ($p.Name -in @('doi', 'title')) { continue }   # doi/title 은 '찾는 기준'으로만 사용
    if ($p.Name -eq 'newTitle') { $it | Add-Member -Force NoteProperty title $p.Value; continue }
    $it | Add-Member -Force NoteProperty $p.Name $p.Value
  }
}
foreach ($ex in @($manual.extra)) {
  if (-not $ex) { continue }
  $it = Find-Item $ex
  if ($it) {
    # 자동 수집에 이미 들어온 논문이면 수동 파일에 적은 값이 우선
    foreach ($p in $ex.PSObject.Properties) { $it | Add-Member -Force NoteProperty $p.Name $p.Value }
    continue
  }
  $ex | Add-Member -Force NoteProperty source 'manual'
  Add-Item $ex
}

# ---------- 4. 분류 & 정리 ----------
$out = New-Object System.Collections.ArrayList
foreach ($it in $order) {
  if ($it.hide) { continue }
  if (-not $it.category) {
    $domestic = (Has-Hangul $it.title) -or (Has-Hangul $it.venue) -or ($it.venue -match $DOMESTIC_VENUE) -or ($it.doi -match $DOMESTIC_DOI)
    $type = $it.type
    if ($it.venue -match $PREPRINT_VENUE) { $type = 'preprint' }
    $cat = switch ($type) {
      'journal'    { if ($domestic) { 'dj' } else { 'ij' } }
      'conference' { if ($domestic) { 'dc' } else { 'ic' } }
      'preprint'   { 'ms' }
      default      { 'etc' }
    }
    $it | Add-Member -Force NoteProperty category $cat
  }
  # 프리프린트(SSRN·arXiv 등)는 '심사 중'으로 직접 표시한 것만 남김
  if ($it.category -eq 'ms' -and -not $it.status) { continue }
  if ($it.dropLink) { $it | Add-Member -Force NoteProperty doi ''; $it | Add-Member -Force NoteProperty url '' }
  if ($it.authors -is [string]) { $it.authors = @($it.authors -split '\s*,\s*|\s+and\s+' | Where-Object { $_ }) }
  [void]$out.Add([ordered]@{
    title    = $it.title
    authors  = @($it.authors)
    venue    = $it.venue
    year     = $it.year
    month    = $it.month
    volume   = $it.volume
    issue    = $it.issue
    pages    = $it.pages
    doi      = $it.doi
    url      = $it.url
    category = $it.category
    status   = $it.status
    index    = $it.index
    printed  = $it.printed
    note     = $it.note
    cited    = $it.cited
    corr     = @($it.corr)
    source   = $it.source
  })
}

$sorted = $out | Sort-Object @{ Expression = { if ($_.category -eq 'ms') { 9999 } else { [int]$_.year } }; Descending = $true }, @{ Expression = { [int]$_.month }; Descending = $true }

$payload = [ordered]@{
  updated = (Get-Date).ToString('yyyy-MM-dd')
  sources = [ordered]@{ openalex = $openalexCount; orcid_only = $orcidCount; manual = @($manual.extra).Count }
  items   = @($sorted)
}
$json = $payload | ConvertTo-Json -Depth 6
$js = "/* 자동 생성 파일: scripts/update-publications.ps1 이 만듭니다. 직접 고치지 말고 publications-manual.json 을 고치세요. */`nwindow.IPDL_PUBLICATIONS = $json;`n"
[IO.File]::WriteAllText((Join-Path $Root 'data\publications.js'), $js, $utf8)

$byCat = $sorted | Group-Object { $_.category } | ForEach-Object { "$($_.Name)=$($_.Count)" }
Write-Host "완료: 총 $($sorted.Count)건 ($($byCat -join ', ')) / OpenAlex $openalexCount, ORCID 추가 $orcidCount"
