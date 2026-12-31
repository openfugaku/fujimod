// Run with node --test tests/issue-forms.test.ts from the repository root.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const forms = {
  'camera-bug': ['feedback', 'firmware', 'mod-build', 'camera-report'],
  'device-crash': ['feedback', 'firmware', 'mod-build', 'device-report'],
  'simulator-crash': ['feedback', 'firmware', 'mod-build', 'crash', 'simulator-build', 'simulator-report'],
  'simulator-feedback': ['feedback', 'firmware', 'mod-build', 'simulator-build', 'simulator-report'],
};

for (const [name, fields] of Object.entries(forms)) {
  test(`${name} requires the fields used by the reporting client`, () => {
    const form = readFileSync(`.github/ISSUE_TEMPLATE/${name}.yml`, 'utf8').replaceAll('\r\n', '\n');
    const inputs = form.split(/^  - type: /m).slice(1);
    const ids = inputs.map((input) => /^    id: (.+)$/m.exec(input)?.[1]);
    assert.deepEqual(ids.sort(), [...fields].sort());
    for (const input of inputs) {
      assert.match(input, /^    validations:\n      required: true$/m);
    }
    assert.match(form, /label: Firmware ID\n/);
    assert.match(form, /label: Version\n/);
    const simulator = name.startsWith('simulator-');
    assert.equal(form.includes('label: Simulator version'), simulator);
    if (simulator) {
      const upload = inputs.find((input) => input.startsWith('upload\n    id: simulator-report\n'));
      assert.ok(upload);
      assert.match(upload, /accept: ['"]\.zip['"]/);
      assert.match(upload, /Drag and drop the downloaded simulator report ZIP/);
    }
  });
}
