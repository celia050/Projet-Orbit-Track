// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { exportMap } from './exportMap'
afterEach(()=>{vi.restoreAllMocks(); vi.unstubAllGlobals()})
function fixture() {
  const container=document.createElement('div'); container.innerHTML='<div class="orbit-map"><img class="leaflet-tile-loaded"><div class="leaflet-overlay-pane"><svg><path d="M0 0 L1 1" fill="red" stroke="blue"/><path/></svg></div></div>'
  const rect={x:0,y:0,left:0,top:0,right:100,bottom:100,width:100,height:100,toJSON:()=>({})}
  for(const el of container.querySelectorAll('*')) vi.spyOn(el,'getBoundingClientRect').mockReturnValue(rect)
  const tile=container.querySelector('img')!; Object.defineProperty(tile,'decode',{value:vi.fn().mockResolvedValue(undefined)})
  for(const path of container.querySelectorAll('path')) Object.defineProperty(path,'getScreenCTM',{value:()=>({a:1,b:0,c:0,d:1,e:0,f:0})})
  const pixels=new Uint8ClampedArray([255,255,255,255,0,0,0,255])
  const ctx={scale:vi.fn(),fillRect:vi.fn(),fillText:vi.fn(),save:vi.fn(),translate:vi.fn(),beginPath:vi.fn(),rect:vi.fn(),clip:vi.fn(),drawImage:vi.fn(),getImageData:vi.fn(()=>({data:pixels})),putImageData:vi.fn(),transform:vi.fn(),fill:vi.fn(),stroke:vi.fn(),restore:vi.fn(),measureText:vi.fn(()=>({width:90})),arc:vi.fn()}
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype,'toDataURL').mockReturnValue('data:image/png;base64,test')
  vi.stubGlobal('Path2D',class {})
  return {container,ctx,pixels,tile}
}
it('dessine les tuiles, applique le thème et exporte le PNG',async()=>{
  const {container,ctx,pixels,tile}=fixture()
  expect(await exportMap(container)).toBe('data:image/png;base64,test')
  expect(ctx.drawImage).toHaveBeenCalledWith(tile,0,0,100,100)
  expect(Array.from(pixels.slice(0,4))).toEqual([8,14,24,255])
  expect(ctx.transform).toHaveBeenCalledOnce()
  expect(ctx.fillText).toHaveBeenCalledWith('Fond de carte : © OpenStreetMap contributors',24,277)
})
it('refuse une carte absente',async()=>{await expect(exportMap(document.createElement('div'))).rejects.toThrow('Carte introuvable')})
it('refuse un canvas indisponible',async()=>{const {container}=fixture(); vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null); await expect(exportMap(container)).rejects.toThrow('Canvas indisponible')})
it('refuse les tuiles absentes',async()=>{const {container,tile}=fixture(); tile.remove(); await expect(exportMap(container)).rejects.toThrow('Les tuiles ne sont pas chargées')})
