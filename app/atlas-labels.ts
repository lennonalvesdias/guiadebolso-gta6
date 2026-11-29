import {norm} from './domain';
import type {AtlasRow} from './types';

const categories: Record<string, string> = {
 flamingo:'Flamingos de cocaína', card:'Cartas colecionáveis', waink:'Escaneamentos WAiNK',
 magazine:'Revistas, livros e quadrinhos', meditation:'Locais de meditação', underwater:'Descobertas subaquáticas',
 kenton:'Tesouros do Kenton', playlist:'Playlists exclusivas', hoop:'Cestas de basquete',
 bret:'Alvos do Bret', stunt:'Saltos acrobáticos', race:'Corridas', drone:'Contrarrelógios de drone',
 range:'Estandes de tiro', arcade:'Fliperama, sinuca e minigolfe', gang:'Operações de gangue',
 bank:'Bancos e cofres', smash:'Furtos em vitrines', store:'Lojas para assaltar',
 fence:"Receptadores e Pay 'n' Spray", other:'Outros pontos', package:'Pacotes ocultos',
 meteorite:'Meteoritos', treasure:'Tesouros', bottle:'Mensagens em garrafas', bookswap:'Trocas de livros',
 mural:'Murais 1010', streetart:'Arte de rua Ahol', vehicle:'Veículos especiais',
 bridge:'Voos sob pontes', knife:'Voos de faca', basejump:'Saltos BASE e paraquedismo',
 fishing:'Locais de pesca', hunting:'Locais de caça', event:'Eventos aleatórios',
 safe:'Cofres', towatm:'Caixas eletrônicos rebocáveis', payday:'Lojas de empréstimo',
 weapon:'Armas para coletar', safehouse:'Esconderijos', shop:'Lojas e serviços',
 food:'Restaurantes, bares e clubes', hotel:'Hotéis', transport:'Transporte',
 civic:'Polícia, hospitais e governo', leisure:'Lazer e esportes', nature:'Áreas naturais',
 building:'Edifícios e pontos de referência',
};

const types: Record<string, string> = {
 'Yellow Loot Box':'Caixa de saque amarela', 'Random event':'Evento aleatório',
 'Standout vehicle':'Veículo especial', 'Bus stop':'Ponto de ônibus', 'Under the bridge':'Voo sob a ponte',
 'Hidden package':'Pacote oculto', ATM:'Caixa eletrônico', 'Street food':'Comida de rua',
 'Stunt jump':'Salto acrobático', Safe:'Cofre', Meteorite:'Meteorito', 'Scoop Container':'Contêiner SCOOP',
 Magazine:'Revista', 'Weapon pickup':'Arma para coletar', 'Café and takeout':'Café e comida para viagem',
 'Basketball hoop':'Cesta de basquete', 'Unique Weapon':'Arma única',
 'Towable ATM':'Caixa eletrônico rebocável', 'EV charger':'Carregador de veículo elétrico',
 'Ahol Street Art':'Arte de rua Ahol', 'Clothes shop':'Loja de roupas', 'Convenience store':'Loja de conveniência',
 'WAiNK curiosity':'Curiosidade WAiNK', 'Gas station':'Posto de combustível', Race:'Corrida',
 Landmark:'Ponto de referência', Helipad:'Heliponto', Treasure:'Tesouro', 'Drone race':'Corrida de drone',
 'Gang operation':'Operação de gangue', 'Gang compound':'Base de gangue', 'Knife flight':'Voo de faca',
 'Food and drink':'Comida e bebida', 'Fishing spot':'Local de pesca', 'Luxury Watch':'Relógio de luxo',
 "Smash 'n' Grab":'Furto em vitrine', 'Cocaine Flamingo':'Flamingo de cocaína',
 'WAiNK landmark':'Ponto de referência WAiNK', Arcade:'Fliperama', Station:'Estação',
 'BASE jump':'Salto BASE', Bank:'Banco', 'WAiNK sculpture':'Escultura WAiNK', Airport:'Aeroporto',
 'Hair salon':'Salão de beleza', Garage:'Garagem', 'Vehicle request':'Pedido de veículo',
 'Shoe shop':'Loja de calçados', Electronics:'Eletrônicos', 'Police station':'Delegacia',
 'Collectible card':'Carta colecionável', 'Fire station':'Quartel de bombeiros', Pool:'Piscina',
 Fence:'Receptador', Hunting:'Caça', 'Liquor store':'Loja de bebidas', 'Shooting range':'Estande de tiro',
 'Mod shop':'Oficina de personalização', 'City / Town':'Cidade ou vila', 'Meditation spot':'Local de meditação',
 Parachuting:'Paraquedismo', 'Tattoo parlour':'Estúdio de tatuagem', Gym:'Academia',
 'Vehicle spawn':'Ponto de aparecimento de veículo', Safehouse:'Esconderijo', 'Train station':'Estação de trem',
 'Book swap':'Troca de livros', Supermarket:'Supermercado', 'Cafe Takeout':'Café e comida para viagem',
 Comic:'Quadrinho', Comics:'Quadrinhos', 'Payday loan':'Loja de empréstimo',
 'Unique playlist':'Playlist exclusiva', 'Style Magazine':'Revista de estilo', 'Car wash':'Lava-rápido',
 'Message in a bottle':'Mensagem em garrafa', '1010 mural':'Mural 1010',
};

export const atlasCategory = (key: string, fallback: string) => categories[key] ?? fallback;

export function atlasPointType(row: AtlasRow) {
 const type = row[7];
 if (type.endsWith(' card')) return 'Carta colecionável · ' + type.slice(0, -5);
 return type ? types[type] ?? type : atlasCategory(row[1], row[1]);
}

// These are generic point descriptors. Names and qualifiers remain as supplied by the Atlas.
const prefixes: Record<string, {pattern: RegExp; label: string}> = {
 flamingo:{pattern:/^Cocaine Flamingo\b/i,label:'Flamingo de cocaína'},
 bottle:{pattern:/^Message in a Bottle\b/i,label:'Mensagem em garrafa'},
 bookswap:{pattern:/^Book Swap\b/i,label:'Troca de livros'},
 bridge:{pattern:/^Under the Bridge\b/i,label:'Voo sob a ponte'},
 streetart:{pattern:/^Ahol Street Art\b/i,label:'Arte de rua Ahol'},
};

export function atlasPointTitle(row: AtlasRow) {
 const title = row[2];
 if (row[1] === 'meteorite' && title === 'Meteorite Fragment') return 'Fragmento de meteorito';
 if (title === row[7]) return atlasPointType(row);
 const prefix = prefixes[row[1]];
 return prefix ? title.replace(prefix.pattern, prefix.label) : title;
}

export const atlasSearchText = (row: AtlasRow) =>
 norm([row[2], row[3], row[7], row[1], atlasPointTitle(row), atlasPointType(row), atlasCategory(row[1], '')].join(' '));
