import test from 'node:test';
import assert from 'node:assert/strict';
import { voiceGender, voiceLabelG } from '../www/js/speech.js';

test('Ses: kadın/erkek tahmini ve listede gösterilen ad', () => {
  assert.equal(voiceGender({ name: 'ar-xa-x-arc-local' }), 'f');
  assert.equal(voiceGender({ name: 'ar-xa-x-ard-network' }), 'm');
  assert.equal(voiceGender({ name: 'Microsoft Hamed - Arabic (Saudi)' }), 'm');
  assert.equal(voiceGender({ name: 'Microsoft Zariyah - Arabic' }), 'f');
  assert.equal(voiceGender({ name: 'ar-language' }), '');
  assert.equal(voiceLabelG({ name: 'ar-xa-x-arc-local', lang: 'ar' }), 'Kadın · Arapça ses ARC (cihazda)');
  assert.equal(voiceLabelG({ name: 'ar-xa-x-ard-local', lang: 'ar' }), 'Erkek · Arapça ses ARD (cihazda)');
  assert.equal(voiceLabelG({ name: 'ar-language', lang: 'ar' }), 'Arapça (varsayılan)');
});
