export type Progress = {
 m:Record<string,number>; w:Record<string,number>; c:Record<string,number>; spoil:boolean; setup:boolean; pct:number|null; ts:number;
 companion:{version:number;favorites:string[];visited:string[];origin:string;cash:number|null;reserve:number|null;[key:string]:unknown};
 intel:{version:number;manual:Record<string,string>;wishlist:string[];minimum:number;[key:string]:unknown};[key:string]:unknown;
};
export type AtlasRow=[string,string,string,string,number,number,string,string];
export type Category={key:string;name:string;group:string};
export type Snapshot={meta:{revision:string;categories:Category[];coordinateSystem:string;report:Record<string,number>};rows:AtlasRow[]};
export type Chapter={n:number;t:string;where:string;pnr:string|null;m:string[];opt:string[];doo:string[];dont:string[]};
export type LegacyCar={id:string;name:string;cls:string;area:string;spot:string;sell:string;reg:string;acc:string};
export type Watch={id:string;name:string;area:string;spot:string;conf:number};
export type Vehicle={id:string;legacy:string;model:string;class:string;area:string;source:string;note:string;tracker:string;entry:string;[key:string]:unknown};
export type Rule={id:string;chapter:number;title:string;manual?:string;source:string;note:string;status:string};
