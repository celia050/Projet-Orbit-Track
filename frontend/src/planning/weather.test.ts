import {describe,it,expect} from 'vitest'
import {observationScore} from './weather'
describe('observationScore',()=>{
 it('excludes daylight and rain',()=>{expect(observationScore(0,0,0,0,1)).toBe(0);expect(observationScore(0,0,1,0,0)).toBe(0)})
 it('rewards clear skies',()=>{expect(observationScore(0,0,0,0,0)).toBe(100);expect(observationScore(100,100,0,50,0)).toBe(0)})
})
