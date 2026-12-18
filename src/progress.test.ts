import {beforeEach,it,expect,vi,afterEach} from 'vitest';
import {fresh,loadProgress,saveProgress,storageKey} from './progress';
beforeEach(()=>localStorage.clear());afterEach(()=>vi.restoreAllMocks());
it('round trips a resumed challenge',()=>{const p={...fresh(),stage:'explore' as const,hints:1};saveProgress(p);expect(loadProgress().progress).toEqual(p);});
it.each(['not json',JSON.stringify({schema:99}),JSON.stringify({...fresh(),attempts:[{}]}),JSON.stringify({...fresh(),hints:-3})])('ignores corrupt or incompatible progress %s',raw=>{localStorage.setItem(storageKey,raw);expect(loadProgress().progress).toEqual(fresh());});
it('keeps a usable session when storage is denied',()=>{vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('Denied');});vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('Denied');});expect(loadProgress()).toEqual({progress:fresh(),unavailable:true});expect(saveProgress(fresh())).toBe(false);});
