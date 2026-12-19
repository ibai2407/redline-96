import type {Look} from '../types'

export type Detail={
  line:(color:string,...points:number[])=>void
  box:(color:string,x:number,y:number,w?:number,h?:number)=>void
  poly:(color:string,...points:number[])=>void
  disc:(color:string,x:number,y:number,r:number)=>void
  ink:string;trim:string;steel:string;ice:string;mid:string;low:string;wine:string;dark:string;enamel:string;hot:string;sun:string;glint:string;lens:string;amber:string
  f:Look;rear:number;front:number;s:number;roofY:number
}
export type Shape={
  top:number[]
  quarter:number[]
  door:number[]
  screen:number[]
  wheels:number[]
  sill:number
  bottom?:number[]
  head?:number[]
  tail?:number[]
  strip?:number[]
  // Radii in sprite pixels. A radius of 15 includes the centre pixel (31 px Ø).
  tyreRadius?:number
  rimRadius?:number
  paired?:boolean
  wheelFace?:'cover'|'basket'|'turbine'
  spokes?:number
  saloon?:boolean
  cabin?:(brush:Pick<Detail,'line'|'box'|'poly'>,tint?:(color:string)=>string)=>void
  detail?:(ctx:Detail)=>void
}
