import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const raw = readFileSync(process.argv[2], 'utf8');
assert.doesNotMatch(raw, /(?:^|\n)ERROR /, raw.match(/ERROR [^\n]*/)?.[0]);
const field = id => {
  const match = raw.match(new RegExp('<mat-form-field\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?</mat-form-field>'));
  assert.ok(match, id);
  return match[0];
};
const inactive=field('inactive');
const active=field('active');
const classic=field('classic');
const updated=field('updated');
assert.match(inactive,/class="[^"]*mat-form-field-empty/);
assert.doesNotMatch(inactive,/mat-form-field-(?:disabled|invalid|autofilled|should-float|required-marker)|mat-focused/);
assert.match(inactive,/aria-describedby="user-hint inactive-hint"/);
assert.doesNotMatch(inactive,/id="inactive-error"/);
for(const className of ['mat-form-field-invalid','mat-form-field-autofilled','mat-form-field-should-float','mat-form-field-required-marker','mat-focused']) {
  assert.match(active,new RegExp('class="[^"]*'+className));
}
assert.doesNotMatch(active,/mat-form-field-(?:disabled|empty)|id="active-hint"/);
assert.match(active,/aria-describedby="user-error active-error"/);
assert.match(updated,/class="[^"]*mat-form-field-invalid/);
assert.match(updated,/aria-describedby="user-error updated-error"/);
assert.doesNotMatch(updated,/id="updated-hint"/);
assert.match(classic,/mat-form-field-required-marker/);
assert.match(classic,/aria-describedby="classic-hint"/);
console.log('Signal and classic control classes, hint/error selection and described-by IDs passed');
