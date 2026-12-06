export type Car = { id: string; slug: string; name: string; tagline: string; priceRub: number; status: 'IN_STOCK' | 'PREORDER' | 'RESERVED' | 'UNAVAILABLE'; image: string; gallery: string[]; videoUrls: string[]; specs: Record<string,string>; description: string };
export const cars: Car[] = [
  {id:'car-01',slug:'gt-cup-r',name:'GT CUP R',tagline:'Гоночный спорткар · GT',priceRub:4500000,status:'IN_STOCK',image:'/cars/car-01.svg',gallery:['/cars/car-01.svg'],videoUrls:[],specs:{'Класс':'GT','Двигатель':'Уточняется','Мощность':'Уточняется'},description:'Демонстрационная карточка. Замените данные характеристиками заказчика.'},
  {id:'car-02',slug:'track-s',name:'TRACK S',tagline:'Трековый спорткар',priceRub:6200000,status:'PREORDER',image:'/cars/car-02.svg',gallery:['/cars/car-02.svg'],videoUrls:[],specs:{'Класс':'Track','Двигатель':'Уточняется','Мощность':'Уточняется'},description:'Демонстрационная карточка. Замените данные характеристиками заказчика.'},
  {id:'car-03',slug:'prototype-x',name:'PROTOTYPE X',tagline:'Гоночный прототип',priceRub:7300000,status:'IN_STOCK',image:'/cars/car-03.svg',gallery:['/cars/car-03.svg'],videoUrls:[],specs:{'Класс':'Prototype','Двигатель':'Уточняется','Мощность':'Уточняется'},description:'Демонстрационная карточка. Замените данные характеристиками заказчика.'},
  {id:'car-04',slug:'sprint-r',name:'SPRINT R',tagline:'Спортивный автомобиль',priceRub:5100000,status:'PREORDER',image:'/cars/car-04.svg',gallery:['/cars/car-04.svg'],videoUrls:[],specs:{'Класс':'Sprint','Двигатель':'Уточняется','Мощность':'Уточняется'},description:'Демонстрационная карточка. Замените данные характеристиками заказчика.'}
];
export const formatRub=(value:number)=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(value);

export const availabilityLabels: Record<Car['status'], string> = {
  IN_STOCK: 'В наличии',
  PREORDER: 'Под заказ',
  RESERVED: 'Зарезервирован',
  UNAVAILABLE: 'Недоступен',
};

export function canOrder(car: Pick<Car, 'status' | 'priceRub'>) {
  return (car.status === 'IN_STOCK' || car.status === 'PREORDER') && car.priceRub > 0;
}
