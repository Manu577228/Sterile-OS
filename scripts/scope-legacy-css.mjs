import fs from 'node:fs';
import postcss from 'postcss';

const sourcePath = 'apps/web/src/style.css';
const outputPath = 'apps/web/src/styles/legacy.css';

const root = postcss.parse(fs.readFileSync(sourcePath, 'utf8'));

root.walkRules((rule) => {
  let parent = rule.parent;

  while (parent) {
    if (parent.type === 'atrule' && /keyframes$/i.test(parent.name)) {
      return;
    }

    parent = parent.parent;
  }

  rule.selectors = rule.selectors.map((selector) => {
    const trimmed = selector.trim();

    if (trimmed === ':root' || trimmed === 'body') {
      return '.legacy-workspace';
    }

    return `.legacy-workspace ${trimmed}`;
  });
});

fs.writeFileSync(outputPath, root.toString());

console.log('Legacy dashboard CSS isolated.');
