import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TARGET_DIRS = [path.join(ROOT, 'src')];
const TARGET_FILES = [path.join(ROOT, 'index.html')];
const PUBLIC_DIR = path.join(ROOT, 'public');
const ALLOWED_EXTS = new Set(['.js', '.jsx', '.css', '.html']);

const ROLE_CHECK_ALLOWED = new Set([
  'src/utils/permissions.js',
  'src/context/AuthContext.jsx',
]);
const ROLE_MODULES = ['citizen', 'volunteer', 'coordinator', 'admin'];

const BANNED_COPY_PATTERNS = [
  /\brevolutioniz(e|ing)\b/i,
  /\bseamless(ly)?\b/i,
  /\bempower(ing)?\b/i,
  /\bcutting-edge\b/i,
  /\bunlock\b/i,
  /\bleverage\b/i,
  /\bgame-changer\b/i,
  /\bpeace of mind\b/i,
  /\bjourney\b/i,
  /\becosystem\b/i,
  /\bwelcome to resqlink\b/i,
];

const PLACEHOLDER_PATTERNS = [
  /\bLorem\b/i,
  /\bJohn Doe\b/i,
  /\bAcme\b/i,
  /example\.com/i,
];

const DEFAULT_PALETTE_REGEX =
  /(bg|text|border|ring|fill|stroke|divide)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}/g;

const PURPLE_PINK_REGEX = /\b(purple|violet|indigo|fuchsia|pink)\b/i;

const GRADIENT_REGEX =
  /\b(bg-gradient-[a-z-]+|linear-gradient|radial-gradient|conic-gradient)\b|(from|via|to)-[a-zA-Z]+-\d{2,3}/g;

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const FONT_BAN_REGEX = /font-family\s*:\s*[^;]*(Inter|Roboto|Arial|Poppins|^\s*system-ui)/i;
const INLINE_ROLE_REGEX = /\brole\s*(===|!==)\s*['"]/;
const SECRET_REGEX = /AKIA[0-9A-Z]{16}|aws_secret_access_key/i;

function collectFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, exts, out);
    } else if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

const files = [...TARGET_FILES.filter((f) => fs.existsSync(f))];
for (const dir of TARGET_DIRS) {
  collectFiles(dir, ALLOWED_EXTS, files);
}

const findings = [];

function addFinding(file, lineNum, rule, detail) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  findings.push(`${rel}:${lineNum} [${rule}] ${detail}`);
}

const PUBLIC_GRADIENT_ALLOWED_PREFIXES = [
  'src/styles/text-gradient.css',
  'src/pages/public/',
  'src/components/media/',
  'src/components/layout/Public',
  'src/pages/Landing.jsx',
];

const SIGNED_IN_OR_AUTH_PREFIXES = [
  'src/pages/citizen/',
  'src/pages/volunteer/',
  'src/pages/coordinator/',
  'src/pages/admin/',
  'src/components/emergency/',
  'src/components/layout/PortalShell.jsx',
  'src/pages/Login.jsx',
  'src/pages/Register.jsx',
  'src/pages/StaffLogin.jsx',
  'src/pages/ForgotPassword.jsx',
];

const ALLOWED_ANIMATED_MEDIA_GIFS = new Set([
  'public/images/Disasters/3.gif',
  'public/images/Disasters/optimised/flood-river-clip.gif',
]);

// Check for unapproved .gif files anywhere in src/ or public/
for (const dir of [path.join(ROOT, 'src'), PUBLIC_DIR]) {
  const allAssets = collectFiles(dir, null, []);
  for (const asset of allAssets) {
    if (path.extname(asset).toLowerCase() === '.gif') {
      const relAsset = path.relative(ROOT, asset).replace(/\\/g, '/');
      if (!ALLOWED_ANIMATED_MEDIA_GIFS.has(relAsset)) {
        addFinding(asset, 1, 'no-gif', 'Unapproved GIF asset; use AnimatedMedia-wrapped media or SVG');
      }
    }
  }
}

// Check reduced-motion guard in src/index.css
const indexCssPath = path.join(ROOT, 'src', 'index.css');
if (fs.existsSync(indexCssPath)) {
  const cssText = fs.readFileSync(indexCssPath, 'utf8');
  if (
    !cssText.includes('prefers-reduced-motion: reduce') ||
    !cssText.includes('html.reduce-motion')
  ) {
    addFinding(
      indexCssPath,
      1,
      'reduced-motion-guard',
      'Global CSS must include both prefers-reduced-motion: reduce and html.reduce-motion guards'
    );
  }
}

// Check i18n text budgets in src/i18n/en.js if present
const enI18nPath = path.join(ROOT, 'src', 'i18n', 'en.js');
if (fs.existsSync(enI18nPath)) {
  const i18nText = fs.readFileSync(enI18nPath, 'utf8');
  const countWords = (val) => val.trim().split(/\s+/).filter(Boolean).length;

  const entryRegex = /'([^']+)':\s*'([^']*)'/g;
  let m;
  while ((m = entryRegex.exec(i18nText)) !== null) {
    const [, key, value] = m;
    const words = countWords(value);
    const lineNum = i18nText.slice(0, m.index).split(/\r?\n/).length;

    if (key === 'landing.heroTitle' && words > 8) {
      addFinding(enI18nPath, lineNum, 'text-budget-hero', `Hero headline has ${words} words (max 8)`);
    }
    if (key === 'landing.heroIntro' && words > 14) {
      addFinding(enI18nPath, lineNum, 'text-budget-support', `Hero support line has ${words} words (max 14)`);
    }
    if (key.startsWith('budget.sectionHeading.') && words > 6) {
      addFinding(enI18nPath, lineNum, 'text-budget-heading', `Section heading "${key}" has ${words} words (max 6)`);
    }
    if (key.startsWith('budget.card.') && words > 12) {
      addFinding(enI18nPath, lineNum, 'text-budget-card', `Card text "${key}" has ${words} words (max 12)`);
    }
  }
}

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const basename = path.basename(file);
  const lines = content.split(/\r?\n/);
  const isTestFile = rel.startsWith('src/tests/');
  const moduleOwner = ROLE_MODULES.find((mod) => rel.startsWith(`src/pages/${mod}/`));

  let infiniteAnimCount = 0;

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;

    // 1. Gradients (allow .text-gradient-* ONLY on public pages and defined ONLY in src/styles/text-gradient.css)
    const isGradientDefFile = rel === 'src/styles/text-gradient.css';
    const gradMatches = line.match(GRADIENT_REGEX);
    if (gradMatches && !isGradientDefFile) {
      addFinding(file, lineNum, 'no-gradient', `Found disallowed gradient "${gradMatches[0]}"`);
    }
    if (!isGradientDefFile && /<(linearGradient|radialGradient)\b/i.test(line)) {
      addFinding(file, lineNum, 'no-svg-gradient', 'SVG gradient element is banned');
    }
    if (/\btext-gradient-/.test(line) && !isTestFile) {
      const isSignedInOrAuth = SIGNED_IN_OR_AUTH_PREFIXES.some((p) => rel.startsWith(p));
      const isAllowedPublic = PUBLIC_GRADIENT_ALLOWED_PREFIXES.some((p) => rel.startsWith(p));
      if (isSignedInOrAuth || !isAllowedPublic) {
        addFinding(
          file,
          lineNum,
          'text-gradient-public-only',
          '.text-gradient-* is allowed only on public headings and never in signed-in/auth screens'
        );
      }
    }

    // 2. Backdrop blur
    if (/\bbackdrop-blur/.test(line)) {
      addFinding(file, lineNum, 'no-backdrop-blur', 'backdrop-blur is banned');
    }

    // 3. Purple / violet / indigo / pink
    if (!isTestFile && PURPLE_PINK_REGEX.test(line)) {
      addFinding(file, lineNum, 'no-purple-pink', 'Purple/violet/indigo/pink token or reference detected');
    }

    // 4. Default Tailwind palette colour classes
    const paletteMatches = line.match(DEFAULT_PALETTE_REGEX);
    if (paletteMatches) {
      addFinding(file, lineNum, 'custom-tokens-only', `Found default palette class "${paletteMatches[0]}"`);
    }

    // 5. Emoji
    if (EMOJI_REGEX.test(line)) {
      addFinding(file, lineNum, 'no-emoji', 'Emoji character detected');
    }

    // 6. Em dash in UI copy
    if (line.includes('\u2014')) {
      addFinding(file, lineNum, 'no-em-dash', 'Em dash character detected');
    }

    // 7. Banned marketing copy
    for (const pattern of BANNED_COPY_PATTERNS) {
      if (pattern.test(line)) {
        addFinding(file, lineNum, 'banned-copy', `Matched banned copy pattern ${pattern}`);
      }
    }

    // 8. Placeholder names
    for (const pattern of PLACEHOLDER_PATTERNS) {
      if (pattern.test(line)) {
        addFinding(file, lineNum, 'no-placeholder-cliche', `Matched placeholder pattern ${pattern}`);
      }
    }

    // 9. Forbidden primary fonts
    if (FONT_BAN_REGEX.test(line)) {
      addFinding(file, lineNum, 'banned-font', 'Forbidden primary font declaration');
    }

    // 10. Hotlinked remote images
    if (/<img\b[^>]*src\s*=\s*["']https?:\/\//i.test(line)) {
      addFinding(file, lineNum, 'no-hotlinked-img', 'Remote hotlinked <img> src is banned');
    }

    // 11. Secrets
    if (!isTestFile && basename !== 'design-audit.mjs' && SECRET_REGEX.test(line)) {
      addFinding(file, lineNum, 'no-secrets', 'Potential AWS key or secret literal detected');
    }

    // 12. Infinite loop count per component file (max 1 infinite animation per component)
    if (
      rel.endsWith('.jsx') &&
      (/\banimate-spin\b/.test(line) || /\banim-route-dash\b|\banim-pin-pulse\b|\banim-soft-breathe\b/.test(line))
    ) {
      infiniteAnimCount += 1;
    }

    // 13. Role-separation checks
    if (/mock test accounts/i.test(line)) {
      addFinding(file, lineNum, 'no-mock-accounts-copy', 'Found "mock test accounts" string in source');
    }

    if (basename !== 'DevMockAccountDrawer.jsx' && line.includes('DevMockAccountDrawer')) {
      const windowText = lines.slice(Math.max(0, idx - 3), idx + 2).join(' ');
      if (!windowText.includes('import.meta.env.DEV')) {
        addFinding(
          file,
          lineNum,
          'dev-drawer-must-be-guarded',
          'DevMockAccountDrawer referenced without import.meta.env.DEV guard'
        );
      }
    }

    if (!ROLE_CHECK_ALLOWED.has(rel) && !isTestFile && INLINE_ROLE_REGEX.test(line)) {
      addFinding(
        file,
        lineNum,
        'no-inline-role-check',
        'Inline role === comparison found outside utils/permissions.js and AuthContext'
      );
    }

    if (moduleOwner && /^\s*import\b/.test(line)) {
      for (const otherMod of ROLE_MODULES) {
        if (otherMod !== moduleOwner && line.includes(`pages/${otherMod}`)) {
          addFinding(
            file,
            lineNum,
            'no-cross-module-import',
            `Module pages/${moduleOwner} must not import from pages/${otherMod}`
          );
        }
      }
    }
  });

  // Allow up to 1 continuous looping attention animation per component (index.css holds @keyframes definitions)
  if (rel.endsWith('.jsx') && infiniteAnimCount > 1) {
    addFinding(
      file,
      1,
      'max-one-infinite-animation',
      `Component has ${infiniteAnimCount} continuous animations (max 1 per screen/component)`
    );
  }

  // 14. <img> without alt attribute
  const imgTagRegex = /<img\b[^>]*>/gi;
  let imgMatch;
  while ((imgMatch = imgTagRegex.exec(content)) !== null) {
    const tag = imgMatch[0];
    if (!/\balt\s*=/.test(tag)) {
      const upToMatch = content.slice(0, imgMatch.index);
      const lineNum = upToMatch.split(/\r?\n/).length;
      addFinding(file, lineNum, 'img-alt-required', '<img> element missing alt attribute');
    }
  }
}

if (findings.length > 0) {
  console.error(`Design audit FAILED with ${findings.length} finding(s):`);
  for (const item of findings) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
} else {
  console.log(`Design audit PASSED (${files.length} files scanned, 0 findings).`);
}
