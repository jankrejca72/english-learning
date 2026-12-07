import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
for(const id of ['vocabulary','phrases','listening'])assert.ok(html.includes('data-learning="'+id+'"'));
for(const id of ['vocabulary','phrases','grammar','listening','speaking'])assert.ok(js.includes('./modules/'+id+'.js'));
assert.ok(js.includes('closeModule();openModule=null'));
