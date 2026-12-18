<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-astro-static-content-sites.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-astro-static-content-sites'
)

$ErrorActionPreference = 'Stop'
$SkillId = '021'
$SkillSlug = 'web-astro-static-content-sites'
$RepoUrl = 'https://github.com/vbc-official/web-astro-static-content-sites.git'

$RequiredInputs = @(
    @{ Field = 'Site Structure & Content Types'; Detail = 'Pages, blog/docs collections, i18n routes, and static vs. SSR/hybrid adapter needs.' },
    @{ Field = 'Interactive Islands'; Detail = 'Widgets requiring client JS (search modal, pricing toggle, carousel, newsletter form) and UI framework (React/Vue/Svelte).' },
    @{ Field = 'SEO & Performance Targets'; Detail = 'Canonical URLs, OpenGraph tags, RSS/sitemap generation, and target Lighthouse scores.' },
    @{ Field = 'Deployment Target'; Detail = 'Static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages) or edge/Node SSR adapter.' }
)
$Checklist = @(
    'Typed Content Collections config with Zod frontmatter validation.',
    'Zero-JS `.astro` layouts, SEO head partial, and `astro:assets` image usage.',
    'Selectively hydrated interactive islands (`client:visible` / `client:idle`).',
    'Clean `astro build` output with sitemap/RSS and verified Lighthouse 95+ scores.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'High-Performance Content Sites with Astro Islands Architecture'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
