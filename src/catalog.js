(function(root){
const data={
  "schemaVersion": 1,
  "sources": [
    {
      "id": "gtabase-map",
      "name": "GTABase · mapa em português",
      "url": "https://www.gtabase.com/pt/gta-6/mapa/",
      "note": "Mapa interativo e filtros; acesso textual verificado."
    },
    {
      "id": "atlas",
      "name": "GTA6 Atlas",
      "url": "https://gta6atlas.top/",
      "note": "3.192 pontos declarados; coordenadas X/Y. Dataset de 21/11/2026."
    },
    {
      "id": "ggflex",
      "name": "GGFLEX · Leonida",
      "url": "https://ggflex.com/en/gta-6/map",
      "note": "2.532 pontos declarados, snapshot IGN/MapGenie de 21/11/2026. Não verificados em gameplay pelo GGFLEX."
    },
    {
      "id": "mapgenie",
      "name": "MapGenie",
      "url": "https://mapgenie.io/grand-theft-auto-6/maps/leonida",
      "note": "Referência externa; acesso automatizado indisponível nesta revisão."
    },
    {
      "id": "gtabase-missions",
      "name": "GTABase · missões",
      "url": "https://www.gtabase.com/gta-6/missions/",
      "note": "Lista e guias de missões."
    },
    {
      "id": "powerpyx",
      "name": "PowerPyx · walkthrough",
      "url": "https://www.powerpyx.com/gta-6-full-walkthrough-all-missions/",
      "note": "Passo a passo, tarefas opcionais e conteúdo perdível."
    },
    {
      "id": "collectibles",
      "name": "PowerPyx · colecionáveis",
      "url": "https://www.powerpyx.com/gta-6-collectible-guide-progress-database/",
      "note": "Checklist por categoria, inclusive relógios."
    },
    {
      "id": "completion",
      "name": "PowerPyx · checklist 100%",
      "url": "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/",
      "note": "Critérios de conclusão e atividades."
    },
    {
      "id": "standout",
      "name": "GTABase · veículos icônicos",
      "url": "https://www.gtabase.com/pt/gta-6/mapa/?feature=standout-vehicle",
      "note": "259 pontos declarados na consulta; não equivale ao número de modelos únicos."
    },
    {
      "id": "requests",
      "name": "GTABase · pedidos de veículos",
      "url": "https://www.gtabase.com/pt/gta-6/mapa/?feature=vehicle-request",
      "note": "Mapa filtrado de solicitações."
    }
  ],
  "locations": [
    {
      "name": "Pegassi Gold Rope Infernus",
      "area": "Ambrosia",
      "x": -2738.2,
      "y": 4554.9,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:pegassi-gold-rope-infernus",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Bravado Devil’s Rope Gauntlet",
      "area": "Ambrosia",
      "x": -2771.3,
      "y": 4077.2,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:bravado-devil-s-rope-gauntlet",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Granforma Tsunami Zorrusso",
      "area": "Vice City",
      "x": -1047,
      "y": -2675.3,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:granforma-tsunami-zorrusso",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Pegassi Gold Rush Tempesta",
      "area": "Vice City",
      "x": 1976,
      "y": 564,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:pegassi-gold-rush-tempesta",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Pegassi Valiant Tempesta",
      "area": "Vice City",
      "x": 1834,
      "y": 1481.9,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:pegassi-valiant-tempesta",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "BF Blood Moon Bandito",
      "area": "Grassrivers",
      "x": -3150.4,
      "y": -3515.5,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:bf-blood-moon-bandito",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Western Magma Cliffhanger",
      "area": "Grassrivers",
      "x": -5002.5,
      "y": -2923.6,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:western-magma-cliffhanger",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Walter Ghost Cruiser",
      "area": "Port Gellhorn",
      "x": -6299,
      "y": 3108.2,
      "kind": "car",
      "url": "https://gta6atlas.top/locations/standout-vehicles",
      "id": "car:walter-ghost-cruiser",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Dirt Merchants",
      "area": "Port Gellhorn",
      "x": -6405,
      "y": 2790,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:dirt-merchants",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Wasteland Off-Road",
      "area": "Port Gellhorn",
      "x": -6303,
      "y": 4228,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:wasteland-off-road",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Watkins Auto Parts",
      "area": "Port Gellhorn",
      "x": -6445,
      "y": 3278,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:watkins-auto-parts",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Whisler Motorsport",
      "area": "Port Gellhorn",
      "x": -6436.3,
      "y": 2595.6,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:whisler-motorsport",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Rideout Customs",
      "area": "Vice City",
      "x": -867.4,
      "y": 962.7,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:rideout-customs",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Two Wheel Fury Motorsport",
      "area": "Vice City",
      "x": -2064.1,
      "y": -2109.7,
      "kind": "shop",
      "url": "https://gta6atlas.top/locations/mod-shops",
      "id": "shop:two-wheel-fury-motorsport",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": null
    },
    {
      "name": "Starlet Motel",
      "area": "Port Gellhorn",
      "x": -5354.7,
      "y": 3461.9,
      "kind": "home",
      "chapter": 2,
      "url": "https://gta6atlas.top/locations/safehouses",
      "id": "home:starlet-motel",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": 2
    },
    {
      "name": "Jason's Safehouse",
      "area": "Leonida Keys",
      "x": -2353.5,
      "y": -5532.3,
      "kind": "home",
      "chapter": 1,
      "url": "https://gta6atlas.top/locations/safehouses",
      "id": "home:jason-s-safehouse",
      "sourceId": "atlas",
      "snapshot": "2026-11-21",
      "coordinateSystem": "gtamap-community-xy",
      "confidence": "published",
      "availability": "unknown",
      "spoilerFloor": 1
    }
  ]
};
if(typeof module==='object'&&module.exports)module.exports=data;else root.GTAData=data;
})(globalThis);
