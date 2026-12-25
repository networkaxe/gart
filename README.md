# GART — Ghiras Arabic Rendering Test Kit

[![GART Fixture Checks](https://github.com/networkaxe/gart/actions/workflows/gart.yml/badge.svg)](https://github.com/networkaxe/gart/actions/workflows/gart.yml)

An experimental MIT-licensed toolkit for investigating Arabic and mixed-direction text rendering regressions across Chromium, Firefox and WebKit.

## Quick start

Requires Node.js 22 and a supported Playwright host.

```sh
npm ci --ignore-scripts
npx --no-install playwright install chromium firefox webkit
npm test
node --test compare.test.mjs pixel-compare.test.mjs
npm run test:browser
```

Ten synthetic fixtures across four viewport widths and three engines yield 120 case/viewport/engine combinations. Browser checks inspect DOM text, direction and overflow and inject deliberate text, direction and overflow defects. Outputs include JSON evidence, 12 screenshots and a Chromium PDF.

## Compare two runs

```sh
node compare.mjs BASELINE CURRENT
node pixel-compare.mjs BASELINE CURRENT
```

The first compares PNG bytes; the second compares decoded RGBA pixels. Use matching browser, OS, fonts and viewport settings. A difference is not necessarily a rendering defect; identical pixels do not establish correctness. No approved visual baseline is bundled.

## Limitations and status

Version 0.4.0 is an early public prototype, not a certified rendering validator. Glyph shaping, diacritic placement, visual bidi order and PDF fidelity require manual review. No Quran corpus, proprietary fonts or production integration is included. External adoption is not established. See Actions for actual CI results.

## Contributing

Open an issue or pull request with a minimal synthetic example, expected behavior, browser/OS details and reproducible steps. Avoid private text and assets you cannot redistribute.

## العربية

حزمة مفتوحة المصدر تجريبية لاختبار اتساق عرض النص العربي واتجاهه وتجاوز حدوده عبر ثلاثة متصفحات وأربعة أحجام للشاشات. تتطلب سلامة تشكيل الحروف وترتيبها ومخرجات PDF مراجعة بصرية مستقلة. ليست أداة للتحقق من صحة القرآن.

## License

MIT; see LICENSE. This license covers this repository, not the private Ghiras platform or its branding.
